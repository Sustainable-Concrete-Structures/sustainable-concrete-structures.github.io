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
  let total = 0;
  let positive = 0;
  let credits = 0;
  const contributions = materials.map(({ name, quantity, factor, color }) => {
    const impact = quantity * factor;
    total += impact;
    positive += Math.max(0, impact);
    credits += Math.min(0, impact);
    return { name, quantity, factor, color, impact };
  });
  const valid = [total, positive, credits].every(Number.isFinite);
  return { contributions, total, positive, credits, valid };
}

function displayImpact(value) {
  if (value !== 0 && (Math.abs(value) < 0.005 || Math.abs(value) >= 1e9)) return scientificFormat.format(value);
  return impactFormat.format(value);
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
  for (const input of [quantity, factor]) {
    input.setAttribute("aria-invalid", String(!input.validity.valid || !Number.isFinite(input.valueAsNumber)));
  }
  const product = quantity.valueAsNumber * factor.valueAsNumber;
  const valid = quantity.validity.valid && factor.validity.valid && Number.isFinite(product);
  contribution.textContent = valid ? displayImpact(product) : "—";
  return {
    name: materialLabel(row),
    quantity: valid ? quantity.valueAsNumber : NaN,
    factor: factor.valueAsNumber,
    color: row.dataset.color,
  };
}

function renderBars(current, reference) {
  const tiles = byId("comparison-bars");
  tiles.hidden = !Number.isFinite(current);
  if (tiles.hidden) return;

  const min = Math.min(0, current, reference);
  const max = Math.max(0, current, reference);
  // Scale first to avoid overflow when large values occur on opposite sides of zero.
  const scale = Math.max(1, -min, max);
  const range = max / scale - min / scale || 1;
  const position = (value) => ((value / scale - min / scale) / range) * 100;
  const zero = position(0);
  tiles.style.setProperty("--zero", `${zero}%`);
  for (const [id, value] of [["current-bar", current], ["reference-bar", reference]]) {
    const bar = byId(id);
    bar.style.left = `${Math.min(zero, position(value))}%`;
    bar.style.width = `${Math.abs(position(value) - zero)}%`;
  }
  byId("axis-min").textContent = displayImpact(min);
  byId("axis-max").textContent = `${displayImpact(max)} kg CO₂e/m³`;
  byId("axis-zero").hidden = min === 0 || max === 0;
}

function renderPie(id, result) {
  const figure = byId(id);
  const pie = figure.querySelector(".pie");
  const note = figure.querySelector(".pie-note");
  const legend = figure.querySelector(".pie-legend");
  legend.replaceChildren();
  pie.hidden = !result.valid || result.positive === 0;
  legend.hidden = pie.hidden;
  note.hidden = result.valid && result.positive > 0 && result.credits === 0;
  if (!result.valid) {
    note.textContent = "Complete the mix inputs to see the breakdown.";
    return;
  }
  if (result.positive === 0) {
    note.textContent = result.credits < 0 ? "All nonzero contributions are credits. They are included in the net total." : "All contributions are zero.";
    return;
  }
  if (result.credits < 0) {
    note.textContent = `Shares use positive contributions. Credits of ${displayImpact(result.credits)} kg CO₂e/m³ are included in the net total.`;
  }

  const positiveRows = result.contributions.filter(({ impact }) => impact > 0);
  let cumulative = 0;
  const stops = positiveRows.map(({ name, color, impact }, index) => {
    const share = impact / result.positive;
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
    shareLabel.textContent = `${displayImpact(impact)} · ${share < 0.001 ? "<0.1%" : percentFormat.format(share)}`;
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
  byId("difference-percent").textContent = current.valid && Number.isFinite(relativeDifference) ? signedPercent.format(relativeDifference) : "—";
  byId("difference-absolute").textContent = current.valid && Number.isFinite(difference) ? `${signedFormat.format(difference)} kg CO₂e/m³` : "";
  renderBars(current.valid ? current.total : NaN, reference.total);
  renderPie("current-pie", current);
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
const referenceRows = byId("reference-rows");
for (const { name, quantity, factor, impact } of reference.contributions) {
  const row = referenceRows.insertRow();
  for (const value of [name, impactFormat.format(quantity), factorFormat.format(factor), displayImpact(impact)]) {
    row.insertCell().textContent = value;
  }
}
renderPie("reference-pie", reference);
restoreReference();
byId("calculator").hidden = false;
