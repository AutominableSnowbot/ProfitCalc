# ProfitCalc

A simple static web app for calculating how an amount grows over time.

## Features

- Starting amount, profit percentage, period count, and currency inputs
- Compound mode, where profit is reinvested each period
- Simple mode, where the same profit amount is added each period
- Summary cards, growth chart, and period-by-period table
- Offline-friendly static PWA with a service worker

## Development

Run the calculation tests with:

```bash
npm test
```

The app is intentionally no-build: open `index.html` or serve the folder with any static server.
