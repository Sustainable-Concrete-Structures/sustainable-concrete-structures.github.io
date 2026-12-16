"use strict";

// Indicative recipes per m³, with production factors per kg from Numa Bertola's worksheet.
const swissConcreteSource = { label: "Swiss concrete calculator", url: "https://rechner.pawis.ch/betonrechner/frontend" };
const habertSource = { label: "Habert et al. (2013)", url: "https://doi.org/10.1016/j.cemconcomp.2012.11.008" };
const silicaSource = { label: "Silica Fume Association", url: "https://www.silicafume.org/pdf/silicafume-users-manual.pdf#page=175.99" };
const referenceTransportRate = 10;
const targetMass = 2600;
const ubMix = [
  { name: "CEM I cement", quantity: 700, factor: 0.7565, source: swissConcreteSource },
  { name: "Sand", quantity: 1300, factor: 0.003, source: swissConcreteSource },
  { name: "Silica fume", quantity: 100, factor: 0.02, source: silicaSource },
  { name: "Steel fibres", quantity: 300, factor: 2.68, source: habertSource },
  { name: "Water", quantity: 150, factor: 0 },
  { name: "Superplasticizer (HRWRA)", quantity: 50, factor: 0.75, source: habertSource },
];
const uaQuantities = { "Sand": 1400, "Steel fibres": 200 };
const mixes = {
  UB: { label: "UB (SIA 2052)", materials: ubMix },
  UA: { label: "UA (SIA 2052)", materials: ubMix.map((material) => ({ ...material, quantity: uaQuantities[material.name] ?? material.quantity })) },
};

const colors = ["#12685b", "#ba793b", "#8161a5", "#437ba1", "#7d8c50", "#a84f60", "#274b65", "#ac6125", "#37847c", "#9b557f"];
const impactFormat = new Intl.NumberFormat("en", { maximumFractionDigits: 2 });
const factorFormat = new Intl.NumberFormat("en", { maximumFractionDigits: 8 });
const intensityFormat = new Intl.NumberFormat("en", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const signedFormat = new Intl.NumberFormat("en", { maximumFractionDigits: 2, signDisplay: "exceptZero" });
const percentFormat = new Intl.NumberFormat("en", { maximumFractionDigits: 1, style: "percent" });
const signedPercent = new Intl.NumberFormat("en", { maximumFractionDigits: 1, style: "percent", signDisplay: "exceptZero" });
const scientificFormat = new Intl.NumberFormat("en", { notation: "scientific", maximumFractionDigits: 2 });

const byId = (id) => document.getElementById(id);
const rows = byId("inventory-rows");
const rowTemplate = byId("material-row");
const addButton = byId("add-material");
const transportInput = byId("transport-rate");
const referenceChoice = byId("reference-choice");
const materialKey = (name) => name.toLowerCase().replace(/\s+/g, " ");
const referenceColors = new Map(ubMix.map(({ name }, index) => [materialKey(name), colors[index % colors.length]]));

const {evaluateMix,includeTransport,compareMixes}=UHPFRCMixCore;

function displayImpact(value) {
  if (value !== 0 && (Math.abs(value) < 0.005 || Math.abs(value) >= 1e9)) return scientificFormat.format(value);
  // Suppress floating-point noise before rounding values such as 1514.645 to two decimals.
  return impactFormat.format(Number(value.toPrecision(15)));
}

function renderIntensity(id, mix) {
  const output = byId(id);
  if (!output) return;
  const intensity = mix.valid && mix.massValid && mix.mass > 0 ? mix.total / mix.mass : NaN;
  const formatter = intensity !== 0 && (Math.abs(intensity) < 0.005 || Math.abs(intensity) >= 1e9) ? scientificFormat : intensityFormat;
  output.textContent = Number.isFinite(intensity) ? formatter.format(intensity) : "—";
}

function renderDensity(id, mix) {
  byId(id).textContent = mix.massValid ? "Material mass: " + displayImpact(mix.mass) + " kg/m³" : "Material mass: —";
}

function renderMassCheck({ mass, massValid }) {
  const target = impactFormat.format(targetMass) + " kg/m³";
  const delta = mass - targetMass;
  const matches = massValid && Math.abs(delta) < 0.5e-8;
  byId("mix-mass").textContent = massValid ? factorFormat.format(mass) : "—";
  byId("mass-check").classList.toggle("off-target", !matches);
  const status = byId("mass-status");
  if (!massValid) {
    status.textContent = `Check quantities. Target is ${target}.`;
  } else if (matches) {
    status.textContent = "Target met";
  } else {
    const gap = factorFormat.format(Math.abs(delta));
    status.textContent = `${gap} kg/m³ ${delta < 0 ? "below" : "above"} the ${target} target`;
  }
}

function renderBreakdown(id, mix) {
  const output = byId(id);
  if (!output) return;
  output.textContent = mix.valid && mix.mass > 0 ? `Production ${displayImpact(mix.production)} + transport ${displayImpact(mix.transport)} kg\u00a0CO₂e/m³` : "";
}

function materialLabel(row) {
  return row.querySelector('[data-field="name"]').value.trim() || `Material ${row.sectionRowIndex + 1}`;
}

function labelRow(row) {
  const name = materialLabel(row);
  row.querySelector('[data-field="name"]').setAttribute("aria-label", `Name of material ${row.sectionRowIndex + 1}`);
  row.querySelector('[data-field="quantity"]').setAttribute("aria-label", `Quantity of ${name} in kilograms per cubic metre`);
  row.querySelector('[data-field="factor"]').setAttribute("aria-label", `Impact factor for ${name} in kilograms of CO₂e per kilogram`);
  row.querySelector("[data-remove]").setAttribute("aria-label", `Remove ${name}`);
}

function addRow({ name = "", quantity = 0, factor = 0 } = {}) {
  const row = rowTemplate.content.firstElementChild.cloneNode(true);
  row.querySelector('[data-field="name"]').value = name;
  row.querySelector('[data-field="quantity"]').value = quantity;
  row.querySelector('[data-field="factor"]').value = factor;
  rows.append(row);
  labelRow(row);
  return row;
}

function readRow(row) {
  const quantity = row.querySelector('[data-field="quantity"]');
  const factor = row.querySelector('[data-field="factor"]');
  const contribution = row.querySelector("[data-contribution]");
  const validQuantity = quantity.validity.valid && Number.isFinite(quantity.valueAsNumber);
  const validFactor = factor.validity.valid && Number.isFinite(factor.valueAsNumber);
  quantity.setAttribute("aria-invalid", String(!validQuantity));
  factor.setAttribute("aria-invalid", String(!validFactor));
  const mass = validQuantity ? quantity.valueAsNumber : NaN;
  const impactFactor = validFactor ? factor.valueAsNumber : NaN;
  const product = mass * impactFactor;
  contribution.textContent = Number.isFinite(product) ? displayImpact(product) : "—";
  return {
    name: materialLabel(row),
    quantity: mass,
    factor: impactFactor,
  };
}

const wholeImpactFormat = new Intl.NumberFormat("en", { maximumFractionDigits: 0 });
const carbonPerKg = new Intl.NumberFormat("en", { maximumFractionDigits: 4 });
function stackValue(value, perKg) {
  if (!perKg || Math.abs(value) >= 1e9) return displayImpact(value);
  return value !== 0 && Math.abs(value) < 0.00005 ? scientificFormat.format(value) : carbonPerKg.format(value);
}

function renderStack(id, mix, position, perKg) {
  const unit = perKg ? "kg CO₂e/kg" : "kg CO₂e/m³";
  const column = byId(id);
  column.replaceChildren();
  let positive = 0;
  let negative = 0;
  for (const { name, impact, color } of mix.contributions) {
    if (impact === 0) continue;
    const start = impact > 0 ? positive : negative;
    const end = start + impact;
    const segment = document.createElement("span");
    segment.style.bottom = `${position(Math.min(start, end))}%`;
    segment.style.height = `${Math.abs(position(end) - position(start))}%`;
    segment.style.backgroundColor = color;
    segment.title = `${name} · ${stackValue(impact, perKg)} ${unit}`;
    if (impact > 0) positive = end;
    else negative = end;
    column.append(segment);
  }
  const marker = document.createElement("span");
  marker.className = "net-marker";
  marker.style.bottom = `${position(mix.total)}%`;
  marker.title = `Net GWP · ${stackValue(mix.total, perKg)} ${unit}`;
  column.append(marker);
}

function materialSwatch(color) {
  const swatch = document.createElement("span");
  swatch.className = "swatch";
  swatch.style.backgroundColor = color;
  swatch.setAttribute("aria-hidden", "true");
  return swatch;
}

function perKilogram(mix) {
  return {
    total: mix.total / mix.mass,
    credits: mix.credits / mix.mass,
    positive: mix.positive / mix.mass,
    contributions: mix.contributions.map(row => ({ ...row, impact: row.impact / mix.mass })),
  };
}

function renderCarbonChart(current, reference, perKg) {
  const prefix = perKg ? "mass-" : "";
  const netFormat = perKg ? intensityFormat : wholeImpactFormat;
  byId(prefix + "current-net").textContent = netFormat.format(current.total);
  byId(prefix + "reference-net").textContent = netFormat.format(reference.total);
  const min = Math.min(current.credits, reference.credits);
  const max = Math.max(current.positive, reference.positive);
  // Normalize before scaling so the span remains finite for large signed values.
  const magnitude = Math.max(-min, max) || 1;
  const low = min / magnitude;
  const high = max / magnitude || (min === 0 ? 1 : 0);
  const decade = 10 ** Math.floor(Math.log10(magnitude)) / magnitude;
  const step = [0.2, 0.5, 1, 2, 5].map((multiple) => multiple * decade).find((candidate) => candidate >= (high - low) / 4)
    ?? (high - low) / 4;
  const first = Math.floor(low / step);
  const last = Math.ceil(high / step);
  const position = (value) => 100 * (value / magnitude / step - first) / (last - first);
  renderStack(prefix + "current-stack", current, position, perKg);
  renderStack(prefix + "reference-stack", reference, position, perKg);

  const axis = byId(prefix + "stacked-axis");
  const grid = byId(prefix + "stacked-grid");
  axis.replaceChildren();
  grid.replaceChildren();
  for (let tick = first; tick <= last; tick++) {
    const value = tick * step * magnitude;
    if (!Number.isFinite(value)) continue;
    const label = document.createElement("span");
    const line = document.createElement("span");
    label.textContent = stackValue(value, perKg);
    line.classList.toggle("zero", tick === 0);
    label.style.bottom = line.style.bottom = `${100 * (tick - first) / (last - first)}%`;
    axis.append(label);
    grid.append(line);
  }
}

function renderStacks(current, reference) {
  const chart = byId("stacked-comparison");
  if (!chart) return;
  chart.hidden = !current.valid || current.mass === 0;
  if (chart.hidden) return;

  const currentPerKg = perKilogram(current);
  const referencePerKg = perKilogram(reference);
  const massPanel = byId("mass-stacked-axis").closest("figure");
  massPanel.hidden = ![currentPerKg.positive, currentPerKg.credits].every(Number.isFinite);
  renderCarbonChart(current, reference, false);
  if (!massPanel.hidden) renderCarbonChart(currentPerKg, referencePerKg, true);
  for (const label of chart.querySelectorAll("[data-stack-reference]")) {
    label.textContent = referenceChoice.value + " reference";
  }

  const legend = byId("stacked-legend");
  legend.replaceChildren();
  const materials = new Set();
  for (const { name, impact, color } of [...reference.contributions, ...current.contributions]) {
    const key = materialKey(name);
    if (impact === 0 || materials.has(key)) continue;
    materials.add(key);
    const item = document.createElement("li");
    item.append(materialSwatch(color), name);
    legend.append(item);
  }
  const totalKey = document.createElement("li");
  const totalLine = document.createElement("span");
  totalLine.className = "net-key";
  totalLine.setAttribute("aria-hidden", "true");
  totalKey.append(totalLine, "Net GWP");
  legend.append(totalKey);
  byId("stacked-credits").hidden = current.credits === 0 && reference.credits === 0;
}

function renderPie(id, result, measure = "impact") {
  const figure = byId(id);
  if (!figure) return;
  const pie = figure.querySelector(".pie");
  const note = figure.querySelector(".pie-note");
  const legend = figure.querySelector(".pie-legend");
  const massChart = measure === "quantity";
  const valid = massChart ? result.massValid : result.valid;
  const total = massChart ? result.mass : result.positive;
  const credits = massChart ? 0 : result.credits;
  if (massChart) figure.querySelector(".pie-total").textContent = valid ? `${displayImpact(total)} kg/m³` : "—";
  legend.replaceChildren();
  pie.hidden = !valid || total === 0;
  legend.hidden = pie.hidden;
  note.hidden = valid && total > 0 && credits === 0;
  if (!valid) {
    note.textContent = massChart ? "Complete the material quantities to see the mass shares." : "Complete the mix inputs to see the breakdown.";
    return;
  }
  if (total === 0) {
    note.textContent = credits < 0 ? "All nonzero contributions are credits. They are included in the net total." : "All contributions are zero.";
    return;
  }
  if (credits < 0) {
    note.textContent = `Shares use positive contributions. Credits of ${displayImpact(credits)} kg CO₂e/m³ are included in the net total.`;
  }

  const positiveRows = result.contributions.filter((material) => material[measure] > 0);
  let cumulative = 0;
  const stops = positiveRows.map(({ name, color, [measure]: value }, index) => {
    const share = value / total;
    const start = cumulative;
    cumulative = Math.min(100, cumulative + share * 100);
    const end = index === positiveRows.length - 1 ? 100 : cumulative;

    const item = document.createElement("li");
    const label = document.createElement("span");
    const shareLabel = document.createElement("span");
    label.className = "material-label";
    label.textContent = name;
    shareLabel.className = "share";
    const unit = massChart ? " kg" : "";
    shareLabel.textContent = `${displayImpact(value)}${unit} · ${share < 0.001 ? "<0.1%" : percentFormat.format(share)}`;
    item.append(materialSwatch(color), label, shareLabel);
    legend.append(item);

    return `${color} ${start}% ${end}%`;
  });
  if (stops.length === 1) stops.push(`${positiveRows[0].color} 100%`);
  pie.style.backgroundImage = `conic-gradient(${stops.join(", ")})`;
}

function evaluateReference(mix) {
  const production = evaluateMix(mix.materials.map((material) => ({ ...material, color: referenceColors.get(materialKey(material.name)) })));
  return { production, total: includeTransport(production, referenceTransportRate) };
}

const referenceResults = Object.fromEntries(Object.entries(mixes).map(([name, mix]) => [name, evaluateReference(mix)]));

function update() {
  const reference = referenceResults[referenceChoice.value].total;
  const mixColors = new Map(referenceColors);
  const production = evaluateMix(Array.from(rows.rows, (row) => {
    const material = readRow(row);
    const key = materialKey(material.name);
    if (!mixColors.has(key)) mixColors.set(key, colors[mixColors.size % colors.length]);
    return { ...material, color: mixColors.get(key) };
  }));
  const validRate = !transportInput || (transportInput.validity.valid && Number.isFinite(transportInput.valueAsNumber));
  if (transportInput) transportInput.setAttribute("aria-invalid", String(!validRate));
  const rate = validRate ? (transportInput?.valueAsNumber ?? referenceTransportRate) : NaN;
  const current = includeTransport(production, rate);
  const error = byId("input-error");
  error.hidden=current.valid;
  error.textContent=current.valid?"":"Enter finite quantities, impact factors and transport allowance. Quantities and the allowance must be zero or greater.";
  const {comparable:canCompare,difference,relativeDifference}=compareMixes(current,reference);
  const warning = byId("mass-warning");
  warning.hidden = !current.massValid || current.mass > 0;
  warning.textContent = warning.hidden ? "" : "Add a nonzero material quantity to compare complete mixes. A zero-mass inventory does not represent a cubic metre.";
  renderMassCheck(production);
  renderDensity("current-density", current);
  byId("current-total").textContent = canCompare ? displayImpact(current.total) : "—";
  renderIntensity("current-mass-value", current);
  renderBreakdown("current-breakdown", current);
  byId("difference-percent").textContent = canCompare && Number.isFinite(relativeDifference) ? signedPercent.format(relativeDifference) : "—";
  byId("difference-absolute").textContent = canCompare && Number.isFinite(difference) ? `${signedFormat.format(difference)} kg CO₂e/m³` : "";
  renderStacks(current, reference);
  renderPie("current-pie", production);
  renderPie("current-mass-pie", production, "quantity");
}

function loadMix(name) {
  rows.replaceChildren();
  if (transportInput) transportInput.value = referenceTransportRate;
  mixes[name].materials.forEach(addRow);
  update();
}

function restoreReference() {
  loadMix(referenceChoice.value);
}

rows.addEventListener("input", (event) => {
  if (event.target.dataset.field === "name") labelRow(event.target.closest("tr"));
  update();
});

rows.addEventListener("click", (event) => {
  const button = event.target.closest("[data-remove]");
  if (!button) return;
  const row = button.closest("tr");
  const nextRow = row.nextElementSibling || row.previousElementSibling;
  row.remove();
  for (const remaining of rows.rows) labelRow(remaining);
  update();
  (nextRow?.querySelector("[data-remove]") ?? addButton).focus();
});

addButton.addEventListener("click", () => {
  const row = addRow();
  update();
  row.querySelector("input").focus();
});
byId("reset").addEventListener("click", restoreReference);
transportInput?.addEventListener("input", update);
for (const button of document.querySelectorAll("[data-load-mix]")) {
  button.addEventListener("click", () => loadMix(button.dataset.loadMix));
}

function renderReference() {
  const name = referenceChoice.value;
  const mix = mixes[name];
  const { production, total: reference } = referenceResults[name];
  for (const label of document.querySelectorAll("[data-reference-label]")) {
    label.textContent = `${mix.label} reference`;
  }
  byId("reference-table-class").textContent = mix.label;
  byId("reference-total").textContent = displayImpact(reference.total);
  renderIntensity("reference-mass-value", reference);
  renderBreakdown("reference-breakdown", reference);
  renderDensity("reference-density", reference);
  byId("reference-mass").textContent = impactFormat.format(production.mass);
  byId("reference-production").textContent = displayImpact(production.total);
  const referenceRows = byId("reference-rows");
  referenceRows.replaceChildren();
  for (const [index, { name, quantity, factor, impact }] of production.contributions.entries()) {
    const row = referenceRows.insertRow();
    for (const value of [name, impactFormat.format(quantity), factorFormat.format(factor), displayImpact(impact)]) {
      row.insertCell().textContent = value;
    }
    const source = mix.materials[index].source;
    const sourceCell = row.insertCell();
    if (source) {
      const link = document.createElement("a");
      link.href = source.url;
      link.textContent = source.label;
      sourceCell.append(link);
    } else {
      sourceCell.textContent = "Mix worksheet";
    }
  }
  renderPie("reference-pie", production);
  renderPie("reference-mass-pie", production, "quantity");
}

referenceChoice.addEventListener("change", () => {
  renderReference();
  update();
});
renderReference();
restoreReference();
byId("calculator").hidden = false;
