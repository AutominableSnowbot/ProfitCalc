import { calculateGrowth, formatMoney, formatPercent } from './src/profit.js';

const form = document.querySelector('#calculator-form');
const amountInput = document.querySelector('#amount');
const rateInput = document.querySelector('#rate');
const periodsInput = document.querySelector('#periods');
const currencyInput = document.querySelector('#currency');
const modeInput = document.querySelector('#mode');
const summaryEl = document.querySelector('#summary');
const tableBody = document.querySelector('#results-body');
const chartEl = document.querySelector('#chart');
const errorEl = document.querySelector('#error');
const exampleButtons = document.querySelectorAll('[data-example]');

const defaults = {
  principal: 1000,
  ratePercent: 10,
  periods: 12,
  currency: 'USD',
  mode: 'compound',
};

function readInputs() {
  return {
    principal: Number(amountInput.value),
    ratePercent: Number(rateInput.value),
    periods: Number(periodsInput.value),
    currency: currencyInput.value,
    mode: modeInput.value,
  };
}

function setInputs(values) {
  amountInput.value = values.principal;
  rateInput.value = values.ratePercent;
  periodsInput.value = values.periods;
  currencyInput.value = values.currency;
  modeInput.value = values.mode;
}

function saveInputs(values) {
  localStorage.setItem('profitcalc-settings', JSON.stringify(values));
}

function loadInputs() {
  try {
    return { ...defaults, ...JSON.parse(localStorage.getItem('profitcalc-settings') || '{}') };
  } catch {
    return defaults;
  }
}

function renderSummary(rows, settings) {
  const final = rows.at(-1);
  const totalProfit = final.profit;
  const verb = settings.mode === 'compound' ? 'compounded' : 'simple';

  summaryEl.innerHTML = `
    <div class="summary-card primary">
      <span>Final amount</span>
      <strong>${formatMoney(final.amount, settings.currency)}</strong>
    </div>
    <div class="summary-card">
      <span>Total profit</span>
      <strong>${formatMoney(totalProfit, settings.currency)}</strong>
    </div>
    <div class="summary-card">
      <span>Growth</span>
      <strong>${final.multiplier.toFixed(2)}×</strong>
    </div>
    <p>${formatMoney(settings.principal, settings.currency)} at ${formatPercent(settings.ratePercent)} ${verb} profit for ${settings.periods} periods.</p>
  `;
}

function renderTable(rows, currency) {
  tableBody.innerHTML = rows.map((row) => `
    <tr>
      <td>${row.period}</td>
      <td>${formatMoney(row.amount, currency)}</td>
      <td>${formatMoney(row.periodProfit, currency)}</td>
      <td>${formatMoney(row.profit, currency)}</td>
    </tr>
  `).join('');
}

function renderChart(rows, currency) {
  const visibleRows = rows.length > 28
    ? rows.filter((_, index) => index === 0 || index === rows.length - 1 || index % Math.ceil(rows.length / 24) === 0)
    : rows;
  const maxAmount = Math.max(...rows.map((row) => row.amount), 1);

  chartEl.innerHTML = visibleRows.map((row) => {
    const height = Math.max(3, (row.amount / maxAmount) * 100);
    return `
      <div class="bar-wrap" title="Period ${row.period}: ${formatMoney(row.amount, currency)}">
        <div class="bar" style="height:${height}%"></div>
        <span>${row.period}</span>
      </div>
    `;
  }).join('');
}

function render() {
  const settings = readInputs();

  try {
    const rows = calculateGrowth(settings);
    errorEl.hidden = true;
    renderSummary(rows, settings);
    renderTable(rows, settings.currency);
    renderChart(rows, settings.currency);
    saveInputs(settings);
  } catch (error) {
    errorEl.textContent = error.message;
    errorEl.hidden = false;
  }
}

form.addEventListener('input', render);
form.addEventListener('submit', (event) => {
  event.preventDefault();
  render();
});

exampleButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const [principal, ratePercent, periods, mode] = button.dataset.example.split(',');
    setInputs({ ...readInputs(), principal, ratePercent, periods, mode });
    render();
  });
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

setInputs(loadInputs());
render();
