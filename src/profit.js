export function calculateGrowth({ principal, ratePercent, periods, mode = 'compound' }) {
  const startingAmount = Number(principal);
  const profitRate = Number(ratePercent);
  const periodCount = Number(periods);

  if (!Number.isFinite(startingAmount) || startingAmount < 0) {
    throw new Error('Starting amount must be zero or greater.');
  }

  if (!Number.isFinite(profitRate) || profitRate <= -100) {
    throw new Error('Profit rate must be greater than -100%.');
  }

  if (!Number.isInteger(periodCount) || periodCount < 1 || periodCount > 1000) {
    throw new Error('Periods must be a whole number from 1 to 1000.');
  }

  if (!['compound', 'simple'].includes(mode)) {
    throw new Error('Mode must be either compound or simple.');
  }

  const rate = profitRate / 100;
  const rows = [];

  for (let period = 0; period <= periodCount; period += 1) {
    const previousAmount = rows[period - 1]?.amount ?? startingAmount;
    const amount = mode === 'compound'
      ? startingAmount * ((1 + rate) ** period)
      : startingAmount + (startingAmount * rate * period);
    const profit = amount - startingAmount;
    const periodProfit = period === 0 ? 0 : amount - previousAmount;

    rows.push({
      period,
      amount,
      profit,
      periodProfit,
      multiplier: startingAmount === 0 ? 0 : amount / startingAmount,
    });
  }

  return rows;
}

export function formatMoney(value, currency = 'USD') {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(value));
}

export function formatPercent(value) {
  const numeric = Number(value);
  return `${Number.isInteger(numeric) ? numeric.toFixed(0) : numeric.toString()}%`;
}
