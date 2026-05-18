# QuantLab

## QuantLab Frontend MVP v1.3

QuantLab is a no-code stock strategy backtesting prototype for retail traders.
It helps users explore stocks, build strategy rules, run frontend demo
backtests, and review sample results without writing code.

## Tech Stack

- Next.js
- React
- TypeScript
- Tailwind CSS
- App Router

## Current Pages

- Homepage: `/`
- Screener: `/screener`
- Builder: `/builder`
- Backtest: `/backtest`
- Strategies: `/strategies`
- Results: `/results`
- About: `/about`

## Current LocalStorage Keys

- `quantlab_strategy_drafts`
- `quantlab_backtest_history`

## Completed Features

- Dark Tailwind UI
- Shared Navbar and Footer
- Stock Screener sample flow
- URL-based strategy flow simulation
- No-code Strategy Builder
- Save Strategy Draft to localStorage
- Strategy Library reads saved drafts
- Edit, Run, Delete, and Clear saved strategy drafts
- Backtest demo modes
- Start Date, End Date, and Initial Capital inputs
- Initial Capital affects displayed equity values
- Backtest history saved to localStorage
- Results page displays report and history
- Individual history delete
- Clear backtest history
- CSV report export
- Homepage local workspace overview
- Load Demo Workspace
- Clear Local Workspace

## Demo Strategy Modes

- Buy and Hold Demo
- Moving Average Demo
- RSI Demo
- Market Cap Breakout Demo

## Core User Flow

Screener -> Builder -> Backtest -> Results

## Local Development

```bash
npm run dev
```

Then open:

```bash
http://localhost:3000
```

## Validation Commands

```bash
npm.cmd run lint
npx.cmd tsc --noEmit
```

## Current Limitations

- No real stock API yet
- No real historical market data yet
- No real market-cap API yet
- No backend
- No database
- No login
- No cloud sync
- CSV export only, no PDF export yet
- All calculations use local sample data

## Suggested Next Roadmap

- Real stock data API integration
- Real historical backtesting engine
- Market-cap breakout detection with real data
- Saved strategy database
- User accounts
- Backtest history dashboard
- PDF export
- Vercel deployment

## Disclaimer

This project is for educational and research purposes only. It is not financial
advice.
