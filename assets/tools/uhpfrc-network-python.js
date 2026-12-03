/* Generate the downloadable Python reference/what-if calculation. */
(function(root){
  'use strict';
  const Network=typeof module==='object'&&module.exports?require('./uhpfrc-network-core.js'):root.UHPFRCNetwork;
  function generatePython(PAPER,assumptions,ny,cRA=null){
    const {gwpU,gwpRM,gwpRB,costU,costR,dr,appR,avgA,budgetRPY,totalBridges}=assumptions,currency=Network.DEF.currency;
    const swiss=Network.swissScenarios(PAPER,assumptions,ny);
    return `#!/usr/bin/env python3
"""
UHPFRC Bridge Network Assessment – Carbon & Cost Savings Calculator
===================================================================
Based on: Bertola, Kupfer & Bruhwiler (2026), Nature Communications
"Environmental and economic benefits of UHPFRC intervention
 in bridge management for the Swiss Network"

Generated with current parameters from the web tool.

Usage:
    python uhpfrc_savings.py
    python uhpfrc_savings.py --repl-file custom_replacements.txt
    python uhpfrc_savings.py --help

Requirements:
    pip install numpy matplotlib
"""

import argparse
import math
import re
import numpy as np
import matplotlib.pyplot as plt


# ================================================================
# PARAMETERS (from web tool)
# ================================================================

# Environmental (kgCO2eq/m2)
GWP_UHPFRC = ${gwpU}              # GWP of UHPFRC intervention
GWP_REPLACEMENT_MEAN = ${gwpRM}   # GWP of new bridge (mean)
GWP_REPLACEMENT_BEST = ${gwpRB}   # GWP of new bridge (best practice)

# Economic
COST_UHPFRC = ${costU}            # Cost of UHPFRC intervention (${currency}/m2)
COST_REPLACEMENT = ${costR}       # Cost of demolition-reconstruction (${currency}/m2)
DISCOUNT_RATE = ${dr}             # Annual discount rate (%)
CURRENCY = "${currency}"

# Network
TOTAL_BRIDGES = ${totalBridges}
AVG_DECK_AREA = ${avgA}           # Average bridge deck area (m2)
APPLICABILITY_RATIO = ${appR}     # Fraction suitable for UHPFRC
BUDGET_REPL_PER_YEAR = ${budgetRPY}  # Current budget-based replacements/year

# Time horizon
START_YEAR = 2026
N_YEARS = ${ny}


# ================================================================
# REPLACEMENT SCHEDULES (from paper, scaled to network size)
# ================================================================

# Scenario 1: Design-based (all bridges at 80yr service life)
S1_REPL = [${swiss.scenarios[0].replacements.join(',')}]

# Scenario 2: Degradation-based (Markov-chain prediction)
S2_REPL = [${swiss.scenarios[1].replacements.join(',')}]

# Scenario 3: Budget-based (constant rate)
S3_REPL = [${swiss.scenarios[2].replacements.join(',')}]


# Current custom schedule, if enabled in the applet.
CUSTOM_REPL = [${cRA?.join(',')??''}]

# Exact published series used only when the relevant assumptions and
# the replacement schedule match the published reference.
PUBLISHED = ${JSON.stringify(Object.fromEntries(['s1','s2','s3'].map((key,i)=>[
  ['S1 - Design','S2 - Degradation','S3 - Budget'][i],
  {repl:PAPER[key+'_repl'],carbon_mean:PAPER[key+'_carbon_mean'],carbon_best:PAPER[key+'_carbon_best'],cost:PAPER[key+'_cost_mean']}
])))}
PUBLISHED_GAP = ${JSON.stringify({demolition:PAPER.cbmg_demolition,uhpfrc:PAPER.cbmg_uhpfrc})}

# ================================================================
# CARBON SAVINGS CALCULATION
# ================================================================

def calculate_carbon_savings(n_repl, gwp_replacement,
                              gwp_uhpfrc=GWP_UHPFRC,
                              app_ratio=APPLICABILITY_RATIO,
                              avg_area=AVG_DECK_AREA):
    """
    Calculate cumulative carbon savings (MtCO2eq).

    For each year i:
        savings[i] = (GWP_repl - GWP_uhpfrc) * app_ratio * n_repl[i] * avg_area / 1e9
    """
    n_repl = np.array(n_repl, dtype=float)
    annual = (gwp_replacement - gwp_uhpfrc) * app_ratio * n_repl * avg_area / 1e9
    cumulative = np.cumsum(annual)
    return annual, cumulative


# ================================================================
# COST SAVINGS CALCULATION
# ================================================================

def calculate_cost_savings(n_repl, discount_rate=DISCOUNT_RATE,
                            cost_repl=COST_REPLACEMENT,
                            cost_uhpfrc=COST_UHPFRC,
                            app_ratio=APPLICABILITY_RATIO,
                            avg_area=AVG_DECK_AREA):
    """
    Calculate cumulative cost savings with discounting (Billion ${currency}).

    For each year i:
        df = 1 / (1 + rate)^i
        savings[i] = (cost_repl - cost_uhpfrc) * app_ratio * n_repl[i] * avg_area * df / 1e9
    """
    n_repl = np.array(n_repl, dtype=float)
    rate = discount_rate / 100.0
    years_idx = np.arange(len(n_repl))
    df = 1.0 / (1.0 + rate) ** years_idx
    annual = (cost_repl - cost_uhpfrc) * app_ratio * n_repl * avg_area * df / 1e9
    cumulative = np.cumsum(annual)
    return annual, cumulative


# ================================================================
# BRIDGE MANAGEMENT GAP
# ================================================================

def calculate_bmg(n_repl, budget_per_year=BUDGET_REPL_PER_YEAR,
                  cost_ratio=COST_REPLACEMENT/COST_UHPFRC):
    """
    Cumulative Bridge Management Gap.
    Demolition: budget_per_year interventions/yr
    UHPFRC: budget_per_year * cost_ratio interventions/yr
    """
    n_repl = np.array(n_repl, dtype=float)
    uhpfrc_cap = math.floor(budget_per_year * cost_ratio + 0.5)
    cum_dem = np.cumsum(budget_per_year - n_repl)
    cum_uhp = np.cumsum(uhpfrc_cap - n_repl)
    return cum_dem, cum_uhp


# ================================================================
# LOAD CUSTOM REPLACEMENT FILE
# ================================================================

def load_replacements(filepath):
    """Read a count or year,count per row; reject omitted years and invalid rows."""
    values, columns = [], None
    with open(filepath, encoding='utf-8-sig') as f:
        for row, line in enumerate(f, 1):
            line = line.strip()
            if not line or line.startswith(('#', '//')):
                continue
            cells = [v.strip() for v in re.split(r'[,;\\t]', line)] if re.search(r'[,;\\t]', line) else line.split()
            if not values and columns is None:
                names = [re.sub(r'[-_ ]+', '', v.lower()) for v in cells]
                count_names = {'count', 'replacements', 'replacementcount', 'bridges'}
                if ((len(names) == 1 and names[0] in count_names) or
                    (len(names) == 2 and names[0] == 'year' and names[1] in count_names)):
                    columns = len(names)
                    continue
            if len(cells) not in (1, 2) or not all(re.fullmatch(r'[0-9]+', v) for v in cells):
                raise ValueError(f"Invalid replacement count in row {row}")
            if columns is None:
                columns = len(cells)
            if len(cells) != columns:
                raise ValueError(f"Different column format in row {row}")
            if columns == 2 and int(cells[0]) != START_YEAR + len(values):
                raise ValueError(f"Row {row}: expected year {START_YEAR + len(values)}")
            if len(values) >= 80:
                raise ValueError("Use at most 80 consecutive years")
            values.append(int(cells[-1]))
            if sum(values) > 2**53 - 1:
                raise ValueError("Schedule count exceeds supported range")
    if not values:
        raise ValueError("The schedule has no replacement counts")
    return values


# ================================================================
# MAIN
# ================================================================

def main():
    parser = argparse.ArgumentParser(
        description="UHPFRC Carbon & Cost Savings Calculator")
    parser.add_argument('--repl-file', type=str,
                        help='Custom replacement schedule (.txt file)')
    parser.add_argument('--no-plots', action='store_true',
                        help='Skip plot generation')
    args = parser.parse_args()

    years = np.arange(START_YEAR, START_YEAR + N_YEARS)
    scenarios = {'S1 - Design': S1_REPL, 'S2 - Degradation': S2_REPL, 'S3 - Budget': S3_REPL}

    custom = load_replacements(args.repl_file) if args.repl_file else CUSTOM_REPL
    if custom:
        scenarios['Custom'] = (custom + [0] * N_YEARS)[:N_YEARS]

    print("=" * 65)
    print("UHPFRC Bridge Network Assessment - Results")
    print("=" * 65)
    print(f"  Network: {TOTAL_BRIDGES} bridges, {AVG_DECK_AREA} m2/bridge")
    print(f"  GWP: UHPFRC={GWP_UHPFRC}, Replacement={GWP_REPLACEMENT_MEAN} (mean) / {GWP_REPLACEMENT_BEST} (best)")
    print(f"  Cost: UHPFRC={COST_UHPFRC}, Replacement={COST_REPLACEMENT} {CURRENCY}/m2")
    print(f"  Discount rate: {DISCOUNT_RATE}%, Applicability: {APPLICABILITY_RATIO}")
    print(f"  Horizon: {START_YEAR}-{START_YEAR + N_YEARS - 1} ({N_YEARS} years)")
    print()

    colors = {'S1 - Design': '#2563eb', 'S2 - Degradation': '#d97706',
              'S3 - Budget': '#dc2626', 'Custom': '#7c3aed'}
    results = {}

    for name, repl in scenarios.items():
        repl = np.array(repl[:N_YEARS])
        _, cum_mean = calculate_carbon_savings(repl, GWP_REPLACEMENT_MEAN)
        _, cum_best = calculate_carbon_savings(repl, GWP_REPLACEMENT_BEST)
        _, cum_cost = calculate_cost_savings(repl, DISCOUNT_RATE)
        _, cum_cost0 = calculate_cost_savings(repl, 0.0)
        cum_dem, cum_uhp = calculate_bmg(repl)
        reference = PUBLISHED.get(name)
        if reference and np.array_equal(repl, reference['repl'][:N_YEARS]):
            common = TOTAL_BRIDGES == 3903 and AVG_DECK_AREA == 1005 and APPLICABILITY_RATIO == 0.9975
            if common and GWP_UHPFRC == 165 and GWP_REPLACEMENT_MEAN == 2250:
                cum_mean = np.array(reference['carbon_mean'][:N_YEARS])
            if common and GWP_UHPFRC == 165 and GWP_REPLACEMENT_BEST == 1000:
                cum_best = np.array(reference['carbon_best'][:N_YEARS])
            if common and COST_UHPFRC == 2500 and COST_REPLACEMENT == 10000 and DISCOUNT_RATE == 2:
                cum_cost = np.array(reference['cost'][:N_YEARS])
            if (name == 'S2 - Degradation' and TOTAL_BRIDGES == 3903 and
                BUDGET_REPL_PER_YEAR == 10 and COST_UHPFRC == 2500 and COST_REPLACEMENT == 10000):
                cum_dem = np.array(PUBLISHED_GAP['demolition'][:N_YEARS])
                cum_uhp = np.array(PUBLISHED_GAP['uhpfrc'][:N_YEARS])
        results[name] = {
            'repl': repl, 'carbon_mean': cum_mean, 'carbon_best': cum_best,
            'cost': cum_cost, 'cost0': cum_cost0, 'bmg_dem': cum_dem, 'bmg_uhp': cum_uhp
        }
        total = int(repl.sum())
        print(f"  {name}:")
        print(f"    Replacements:    {total:>6,} bridges ({total/TOTAL_BRIDGES*100:.1f}%)")
        print(f"    CO2 saved mean:  {cum_mean[-1]:>8.2f} MtCO2eq")
        print(f"    CO2 saved best:  {cum_best[-1]:>8.2f} MtCO2eq")
        print(f"    Cost saved:      {cum_cost[-1]:>8.2f} B{CURRENCY} ({DISCOUNT_RATE}% disc.)")
        print(f"    Cost saved:      {cum_cost0[-1]:>8.2f} B{CURRENCY} (undiscounted)")
        print(f"    BMG demolition:  {int(cum_dem[-1]):>+6,} bridges")
        print(f"    BMG UHPFRC:      {int(cum_uhp[-1]):>+6,} bridges")
        print()

    if not args.no_plots:
        fig, axes = plt.subplots(2, 3, figsize=(18, 10))

        for name, r in results.items():
            c = colors.get(name, '#333')
            lw = 2.5 if name == 'Custom' else 1.8
            axes[0,0].bar(years[:len(r['repl'])], r['repl'], alpha=0.5, color=c, label=name)
            axes[0,1].plot(years[:len(r['carbon_mean'])], r['carbon_mean'], color=c, lw=lw, label=name+' (mean)')
            axes[0,1].plot(years[:len(r['carbon_best'])], r['carbon_best'], color=c, lw=lw, ls='--', label=name+' (best)')
            axes[0,2].plot(years[:len(r['cost'])], r['cost'], color=c, lw=lw, label=name)
            axes[1,0].plot(years[:len(r['cost0'])], r['cost0'], color=c, lw=lw, label=name)
            axes[1,1].plot(years[:len(r['bmg_dem'])], r['bmg_dem'], color=c, lw=lw, ls='--', label=name+' (dem.)')
            axes[1,1].plot(years[:len(r['bmg_uhp'])], r['bmg_uhp'], color=c, lw=lw, label=name+' (UHPFRC)')

        axes[0,0].set_title('Replacements/year'); axes[0,0].set_ylabel('# bridges')
        axes[0,1].set_title('Cumulative Carbon Savings'); axes[0,1].set_ylabel('MtCO2eq')
        axes[0,2].set_title(f'Cost Savings ({DISCOUNT_RATE}% disc.)'); axes[0,2].set_ylabel(f'B{CURRENCY}')
        axes[1,0].set_title('Cost Savings (undiscounted)'); axes[1,0].set_ylabel(f'B{CURRENCY}')
        axes[1,1].set_title('Bridge Management Gap'); axes[1,1].set_ylabel('# bridges')
        axes[1,1].axhline(0, color='k', lw=0.5)
        axes[1,2].axis('off')

        for ax in axes.flat:
            if ax.get_visible() and ax.has_data():
                ax.legend(fontsize=8); ax.grid(True, alpha=0.3); ax.set_xlabel('Year')

        plt.tight_layout()
        plt.savefig('uhpfrc_results.png', dpi=150, bbox_inches='tight')
        print("Saved: uhpfrc_results.png")
        plt.show()

    print("Analysis complete.")


if __name__ == "__main__":
    main()
`;
  }
  const api={generatePython};
  if(typeof module==='object'&&module.exports)module.exports=api;else root.UHPFRCNetworkPython=api;
})(globalThis);
