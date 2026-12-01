"use strict";

// Quantities per yielded m³ from Zingg et al. (2016), Table 3, conventional UHPFRC.
// Production factors in kg CO₂e/kg from DOI 10.3390/jcs10060308, Table 2.
const referenceMix = [
  { name: "Portland cement", quantity: 650, factor: 0.913 },
  { name: "Limestone filler", quantity: 559, factor: 0.019 },
  { name: "Silica fume", quantity: 137, factor: 0.024 },
  { name: "Quartz sand", quantity: 573.5, factor: 0.023 },
  { name: "Water", quantity: 180, factor: 0.0003 },
  { name: "Superplasticizer", quantity: 42.5, factor: 0.72 },
  { name: "Steel fibres", quantity: 314, factor: 1.4965 },
];

const colors = ["#12685b", "#ba793b", "#8161a5", "#437ba1", "#7d8c50", "#a84f60", "#274b65", "#ac6125", "#37847c", "#9b557f"];
const impactFormat = new Intl.NumberFormat("en", { maximumFractionDigits: 2 });
const factorFormat = new Intl.NumberFormat("en", { maximumFractionDigits: 8 });
const intensityFormat = new Intl.NumberFormat("en", { maximumFractionDigits: 4 });
const signedFormat = new Intl.NumberFormat("en", { maximumFractionDigits: 2, signDisplay: "exceptZero" });
const percentFormat = new Intl.NumberFormat("en", { maximumFractionDigits: 1, style: "percent" });
const signedPercent = new Intl.NumberFormat("en", { maximumFractionDigits: 1, style: "percent", signDisplay: "exceptZero" });
const scientificFormat = new Intl.NumberFormat("en", { notation: "scientific", maximumFractionDigits: 2 });

const byId = (id) => document.getElementById(id);
const rows = byId("inventory-rows");
const rowTemplate = byId("material-row");
const addButton = byId("add-material");
let nextColor = 0;

function evaluateMix(materials) {
  let mass = 0;
  let total = 0;
  let positive = 0;
  let credits = 0;
  const contributions = materials.map(({ name, quantity, factor, color }) => {
    const impact = quantity * factor;
    mass += quantity;
    total += impact;
    positive += Math.max(0, impact);
    credits += Math.min(0, impact);
    return { name, quantity, factor, color, impact };
  });
  const valid = [total, positive, credits].every(Number.isFinite);
  return { contributions, mass, massValid: Number.isFinite(mass), total, positive, credits, valid };
}

function displayImpact(value) {
  if (value !== 0 && (Math.abs(value) < 0.005 || Math.abs(value) >= 1e9)) return scientificFormat.format(value);
  return impactFormat.format(value);
}

function renderIntensity(id, mix) {
  const output = byId(id);
  if (!output) return;
  const intensity = mix.valid && mix.massValid && mix.mass > 0 ? mix.total / mix.mass : NaN;
  const formatter = intensity !== 0 && (Math.abs(intensity) < 0.00005 || Math.abs(intensity) >= 1e9) ? scientificFormat : intensityFormat;
  output.textContent = `${Number.isFinite(intensity) ? formatter.format(intensity) : "—"} kg CO₂e/kg`;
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
  row.dataset.color = colors[nextColor++ % colors.length];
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
    color: row.dataset.color,
  };
}

function barScale(container, min, max) {
  // Scale first to avoid overflow when large values occur on opposite sides of zero.
  const scale = Math.max(1, -min, max);
  const range = max / scale - min / scale || 1;
  const position = (value) => ((value / scale - min / scale) / range) * 100;
  const zero = position(0);
  container.style.setProperty("--zero", `${zero}%`);
  return { position, zero };
}

function drawBar(bar, value, { position, zero }) {
  const end = position(value);
  bar.style.left = `${Math.min(zero, end)}%`;
  bar.style.width = `${Math.abs(end - zero)}%`;
}

function renderBars(current, reference) {
  const tiles = byId("comparison-bars");
  tiles.hidden = !Number.isFinite(current);
  if (tiles.hidden) return;

  const min = Math.min(0, current, reference);
  const max = Math.max(0, current, reference);
  const scale = barScale(tiles, min, max);
  drawBar(byId("current-bar"), current, scale);
  drawBar(byId("reference-bar"), reference, scale);
  byId("axis-min").textContent = displayImpact(min);
  byId("axis-max").textContent = `${displayImpact(max)} kg CO₂e/m³`;
  byId("axis-zero").hidden = min === 0 || max === 0;
}

function compareMaterials(current, reference) {
  const materials = new Map();
  for (const [mix, key] of [[reference, "reference"], [current, "current"]]) {
    for (const { name, impact } of mix.contributions) {
      const label = name.toLowerCase().replace(/\s+/g, " ");
      if (!materials.has(label)) materials.set(label, { name, current: 0, reference: 0 });
      materials.get(label)[key] += impact;
    }
  }
  return Array.from(materials.values());
}

function renderMaterialBars(current, reference) {
  const chart = byId("material-bars");
  if (!chart) return;
  chart.hidden = !current.valid;
  if (chart.hidden) return;

  const materials = compareMaterials(current, reference);
  let min = 0;
  let max = 0;
  for (const material of materials) {
    min = Math.min(min, material.current, material.reference);
    max = Math.max(max, material.current, material.reference);
  }
  const scale = barScale(chart, min, max);
  const template = byId("material-bar-row");
  const items = materials.map((material) => {
    const item = template.content.firstElementChild.cloneNode(true);
    item.querySelector(".bar-material").textContent = material.name;
    for (const mix of ["current", "reference"]) {
      drawBar(item.querySelector(`.bar-fill.${mix}`), material[mix], scale);
      item.querySelector(`.${mix}-value`).textContent = displayImpact(material[mix]);
    }
    return item;
  });
  byId("material-bar-rows").replaceChildren(...items);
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
    const swatch = document.createElement("span");
    const label = document.createElement("span");
    const shareLabel = document.createElement("span");
    swatch.className = "swatch";
    swatch.style.backgroundColor = color;
    swatch.setAttribute("aria-hidden", "true");
    label.className = "material-label";
    label.textContent = name;
    shareLabel.className = "share";
    const unit = massChart ? " kg" : "";
    shareLabel.textContent = `${displayImpact(value)}${unit} · ${share < 0.001 ? "<0.1%" : percentFormat.format(share)}`;
    item.append(swatch, label, shareLabel);
    legend.append(item);

    return `${color} ${start}% ${end}%`;
  });
  if (stops.length === 1) stops.push(`${positiveRows[0].color} 100%`);
  pie.style.backgroundImage = `conic-gradient(${stops.join(", ")})`;
}

const reference = evaluateMix(referenceMix.map((material, index) => ({ ...material, color: colors[index % colors.length] })));

function update() {
  const current = evaluateMix(Array.from(rows.rows, readRow));
  const error = byId("input-error");
  if (error.hidden !== current.valid) {
    error.hidden = current.valid;
    error.textContent = current.valid ? "" : "Enter finite quantities and impact factors. Quantities must be zero or greater.";
  }
  const difference = current.total - reference.total;
  const relativeDifference = reference.total === 0 ? NaN : difference / Math.abs(reference.total);
  byId("current-total").textContent = current.valid ? displayImpact(current.total) : "—";
  renderIntensity("current-mass-value", current);
  byId("difference-percent").textContent = current.valid && Number.isFinite(relativeDifference) ? signedPercent.format(relativeDifference) : "—";
  byId("difference-absolute").textContent = current.valid && Number.isFinite(difference) ? `${signedFormat.format(difference)} kg CO₂e/m³` : "";
  renderBars(current.valid ? current.total : NaN, reference.total);
  renderMaterialBars(current, reference);
  renderPie("current-pie", current);
  renderPie("current-mass-pie", current, "quantity");
}

function restoreReference() {
  rows.replaceChildren();
  nextColor = 0;
  referenceMix.forEach(addRow);
  update();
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

byId("reference-total").textContent = displayImpact(reference.total);
renderIntensity("reference-mass-value", reference);
const referenceRows = byId("reference-rows");
for (const { name, quantity, factor, impact } of reference.contributions) {
  const row = referenceRows.insertRow();
  for (const value of [name, impactFormat.format(quantity), factorFormat.format(factor), displayImpact(impact)]) {
    row.insertCell().textContent = value;
  }
}
renderPie("reference-pie", reference);
renderPie("reference-mass-pie", reference, "quantity");
restoreReference();
byId("calculator").hidden = false;
