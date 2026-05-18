"use client";

import { useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";

type StrategyDraft = {
  id: string;
  strategyName: string;
  selectedStock: string;
  symbol: string;
  selectedMarket: string;
  selectedBuyConditions: string[];
  selectedSellConditions: string[];
  selectedMarketCapMilestone: string;
  selectedBreakoutRule: string;
  selectedBacktestMode: string;
  createdAt: string;
};

type BacktestHistoryEntry = {
  id: string;
  symbol: string;
  mode: string;
  milestone: string | null;
  strategyType: string;
  totalReturn: number;
  winRate: number;
  maxDrawdown: number;
  totalTrades: number;
  tradeRecords: Array<{
    date: string;
    action: string;
    price: string;
    reason: string;
    value: number;
  }>;
  startDate?: string;
  endDate?: string;
  initialCapital?: number;
  startingEquity?: number;
  finalEquity?: number;
  createdAt: string;
};

type WorkspaceOverview = {
  savedStrategiesCount: number;
  backtestRunsCount: number;
  latestBacktest: BacktestHistoryEntry | null;
};

const workspaceOverview = loadWorkspaceOverview();

export default function Home() {
  const [overview, setOverview] = useState<WorkspaceOverview>(workspaceOverview);
  const [workspaceMessage, setWorkspaceMessage] = useState<string | null>(null);
  const [workspaceIsError, setWorkspaceIsError] = useState(false);

  const handleLoadDemoWorkspace = () => {
    try {
      const demoStrategies = getDemoStrategyDrafts();
      const demoBacktests = getDemoBacktestHistory();

      window.localStorage.setItem(
        "quantlab_strategy_drafts",
        JSON.stringify(demoStrategies)
      );
      window.localStorage.setItem(
        "quantlab_backtest_history",
        JSON.stringify(demoBacktests)
      );

      setOverview({
        savedStrategiesCount: demoStrategies.length,
        backtestRunsCount: demoBacktests.length,
        latestBacktest: getLatestBacktest(demoBacktests),
      });
      setWorkspaceIsError(false);
      setWorkspaceMessage("Demo workspace loaded successfully.");
    } catch {
      setWorkspaceIsError(true);
      setWorkspaceMessage("Unable to load demo workspace.");
    }
  };

  const handleClearLocalWorkspace = () => {
    try {
      window.localStorage.removeItem("quantlab_strategy_drafts");
      window.localStorage.removeItem("quantlab_backtest_history");

      setOverview({
        savedStrategiesCount: 0,
        backtestRunsCount: 0,
        latestBacktest: null,
      });
      setWorkspaceIsError(false);
      setWorkspaceMessage("Local workspace cleared.");
    } catch {
      setWorkspaceIsError(true);
      setWorkspaceMessage("Unable to load demo workspace.");
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      <section className="mx-auto max-w-6xl px-6 py-20">
        <p className="mb-4 text-sm font-semibold text-blue-400">
          AI-Powered No-Code Backtesting Platform
        </p>

        <h1 className="max-w-4xl text-5xl font-bold leading-tight">
          Test your stock trading strategy without writing code.
        </h1>

        <p className="mt-6 max-w-2xl text-lg text-slate-300">
          Build trading rules visually, run historical backtests, and understand
          your strategy performance with clear charts and results.
        </p>

        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:flex-wrap">
          <Link
            href="/builder"
            className="rounded-xl bg-blue-500 px-6 py-3 text-center font-semibold text-white hover:bg-blue-600"
          >
            Build Strategy
          </Link>

          <Link
            href="/backtest"
            className="rounded-xl border border-slate-700 px-6 py-3 text-center font-semibold text-white hover:bg-slate-900"
          >
            Start Backtest
          </Link>

          <Link
            href="/strategies"
            className="rounded-xl border border-slate-700 px-6 py-3 text-center font-semibold text-white hover:bg-slate-900"
          >
            View Strategies
          </Link>

          <Link
            href="/results"
            className="rounded-xl border border-slate-700 px-6 py-3 text-center font-semibold text-white hover:bg-slate-900"
          >
            View Results
          </Link>
        </div>

        <Link
          href="/screener"
          className="mt-4 inline-flex text-sm font-semibold text-blue-400 transition hover:text-blue-300"
        >
          Explore Stock Screener
        </Link>

        <div className="mt-12 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-400">
            Local Workspace Overview
          </p>

          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <div className="rounded-2xl border border-slate-800 bg-slate-950 p-5">
              <p className="text-xs uppercase tracking-[0.18em] text-blue-400">
                Saved Strategies
              </p>
              <p className="mt-2 text-3xl font-bold text-white">
                {overview.savedStrategiesCount}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-950 p-5">
              <p className="text-xs uppercase tracking-[0.18em] text-blue-400">
                Backtest Runs
              </p>
              <p className="mt-2 text-3xl font-bold text-white">
                {overview.backtestRunsCount}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-950 p-5 md:col-span-2 xl:col-span-1">
              <p className="text-xs uppercase tracking-[0.18em] text-blue-400">
                Latest Backtest
              </p>

              {overview.latestBacktest ? (
                <div className="mt-3 space-y-2 text-sm leading-6 text-slate-300">
                  <p>
                    Symbol:{" "}
                    <span className="text-white">
                      {overview.latestBacktest.symbol || "No symbol"}
                    </span>
                  </p>
                  <p>
                    Strategy:{" "}
                    <span className="text-white">
                      {formatBacktestMode(overview.latestBacktest.mode)}
                    </span>
                  </p>
                  <p>
                    Total Return:{" "}
                    <span className="text-white">
                      {formatPercent(overview.latestBacktest.totalReturn)}
                    </span>
                  </p>
                  <p>
                    Created:{" "}
                    <span className="text-white">
                      {formatWorkspaceDate(overview.latestBacktest.createdAt)}
                    </span>
                  </p>
                </div>
              ) : (
                <p className="mt-3 text-sm text-slate-400">
                  No backtests saved yet.
                </p>
              )}
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:flex-wrap">
            <Link
              href="/strategies"
              className="inline-flex rounded-xl border border-slate-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              View Strategies
            </Link>
            <Link
              href="/results"
              className="inline-flex rounded-xl bg-blue-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-600"
            >
              View Results
            </Link>
            <button
              type="button"
              onClick={handleLoadDemoWorkspace}
              className="inline-flex rounded-xl border border-slate-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              Load Demo Workspace
            </button>
            <button
              type="button"
              onClick={handleClearLocalWorkspace}
              className="inline-flex rounded-xl border border-rose-500/40 px-5 py-3 text-sm font-semibold text-rose-300 transition hover:bg-rose-500/10"
            >
              Clear Local Workspace
            </button>
          </div>

          {workspaceMessage ? (
            <p
              className={`mt-4 text-sm leading-6 ${
                workspaceIsError ? "text-rose-300" : "text-emerald-300"
              }`}
            >
              {workspaceMessage}
            </p>
          ) : null}
        </div>

        <div className="mt-16 grid gap-6 md:grid-cols-2 xl:grid-cols-5">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="text-xl font-semibold">No-Code Builder</h2>
            <p className="mt-3 text-slate-400">
              Create buy and sell rules using simple visual conditions.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="text-xl font-semibold">Historical Backtesting</h2>
            <p className="mt-3 text-slate-400">
              Test strategies across historical market data and compare results.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="text-xl font-semibold">Clear Analytics</h2>
            <p className="mt-3 text-slate-400">
              View returns, win rate, drawdown, trade records, and charts.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="text-xl font-semibold">Stock Screener</h2>
            <p className="mt-3 text-slate-400">
              Find stocks that match simple quantitative filters before building a
              strategy.
            </p>
            <Link
              href="/screener"
              className="mt-5 inline-flex text-sm font-semibold text-blue-400 transition hover:text-blue-300"
            >
              Open Screener
            </Link>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="text-xl font-semibold">Results Dashboard</h2>
            <p className="mt-3 text-slate-400">
              Review generated reports, equity curves, metrics, and trade records.
            </p>
            <Link
              href="/results"
              className="mt-5 inline-flex text-sm font-semibold text-blue-400 transition hover:text-blue-300"
            >
              Open Results
            </Link>
          </div>
        </div>

        <section className="mt-20">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-400">
              How It Works
            </p>
            <h2 className="mt-3 text-3xl font-bold text-white">
              Find stocks, build a strategy, backtest it, and review the results.
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <p className="text-sm font-semibold text-blue-400">Step 1</p>
              <h3 className="mt-3 text-xl font-semibold text-white">
                Find Stocks
              </h3>
              <p className="mt-3 text-slate-400">
                Use the Stock Screener to discover sample stocks and signals.
              </p>
              <Link
                href="/screener"
                className="mt-5 inline-flex text-sm font-semibold text-blue-400 transition hover:text-blue-300"
              >
                Open Screener
              </Link>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <p className="text-sm font-semibold text-blue-400">Step 2</p>
              <h3 className="mt-3 text-xl font-semibold text-white">
                Build Strategy
              </h3>
              <p className="mt-3 text-slate-400">
                Select buy rules, sell rules, and market-cap breakout settings visually.
              </p>
              <Link
                href="/builder"
                className="mt-5 inline-flex text-sm font-semibold text-blue-400 transition hover:text-blue-300"
              >
                Open Builder
              </Link>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <p className="text-sm font-semibold text-blue-400">Step 3</p>
              <h3 className="mt-3 text-xl font-semibold text-white">
                Run Backtest
              </h3>
              <p className="mt-3 text-slate-400">
                Test the selected demo strategy using local sample data.
              </p>
              <Link
                href="/backtest"
                className="mt-5 inline-flex text-sm font-semibold text-blue-400 transition hover:text-blue-300"
              >
                Start Backtest
              </Link>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <p className="text-sm font-semibold text-blue-400">Step 4</p>
              <h3 className="mt-3 text-xl font-semibold text-white">
                Review Results
              </h3>
              <p className="mt-3 text-slate-400">
                Review performance metrics, equity curve, trade records, and report
                placeholders.
              </p>
              <Link
                href="/results"
                className="mt-5 inline-flex text-sm font-semibold text-blue-400 transition hover:text-blue-300"
              >
                View Results
              </Link>
            </div>
          </div>
        </section>
      </section>
    </main>
  );
}

function loadWorkspaceOverview(): WorkspaceOverview {
  if (typeof window === "undefined") {
    return {
      savedStrategiesCount: 0,
      backtestRunsCount: 0,
      latestBacktest: null,
    };
  }

  const savedStrategies = readJsonArray<StrategyDraft>(
    "quantlab_strategy_drafts"
  );
  const backtestHistory = readJsonArray<BacktestHistoryEntry>(
    "quantlab_backtest_history"
  );

  const latestBacktest =
    backtestHistory.length > 0
      ? [...backtestHistory].sort(
          (left, right) =>
            new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime()
        )[0]
      : null;

  return {
    savedStrategiesCount: savedStrategies.length,
    backtestRunsCount: backtestHistory.length,
    latestBacktest,
  };
}

function readJsonArray<T>(key: string) {
  try {
    const rawValue = window.localStorage.getItem(key);
    if (!rawValue) {
      return [] as T[];
    }

    const parsedValue = JSON.parse(rawValue) as T[];
    return Array.isArray(parsedValue) ? parsedValue : ([] as T[]);
  } catch {
    return [] as T[];
  }
}

function getDemoStrategyDrafts(): StrategyDraft[] {
  return [
    {
      id: "demo-draft-nvda",
      strategyName: "NVDA Market Cap Breakout",
      selectedStock: "NVDA",
      symbol: "NVDA",
      selectedMarket: "US Stocks",
      selectedBuyConditions: ["Market cap breaks key milestone"],
      selectedSellConditions: ["Price crosses below moving average"],
      selectedMarketCapMilestone: "500B",
      selectedBreakoutRule: "First close above milestone",
      selectedBacktestMode: "market-cap-breakout",
      createdAt: "2024-04-01T09:00:00.000Z",
    },
    {
      id: "demo-draft-aapl",
      strategyName: "AAPL RSI Oversold",
      selectedStock: "AAPL",
      symbol: "AAPL",
      selectedMarket: "US Stocks",
      selectedBuyConditions: ["RSI below 30"],
      selectedSellConditions: ["RSI above 70"],
      selectedMarketCapMilestone: "100B",
      selectedBreakoutRule: "First close above milestone",
      selectedBacktestMode: "rsi",
      createdAt: "2024-05-01T09:00:00.000Z",
    },
    {
      id: "demo-draft-msft",
      strategyName: "MSFT Moving Average",
      selectedStock: "MSFT",
      symbol: "MSFT",
      selectedMarket: "US Stocks",
      selectedBuyConditions: ["Price crosses above moving average"],
      selectedSellConditions: ["Price crosses below moving average"],
      selectedMarketCapMilestone: "100B",
      selectedBreakoutRule: "First close above milestone",
      selectedBacktestMode: "moving-average",
      createdAt: "2024-06-01T09:00:00.000Z",
    },
  ];
}

function getDemoBacktestHistory(): BacktestHistoryEntry[] {
  return [
    {
      id: "demo-history-nvda",
      symbol: "NVDA",
      mode: "market-cap-breakout",
      milestone: "500B",
      strategyType: "Market Cap Breakout Demo",
      totalReturn: 24,
      winRate: 100,
      maxDrawdown: -8.5,
      totalTrades: 2,
      tradeRecords: [
        {
          date: "2024-04-01",
          action: "Buy",
          price: "$112.00",
          reason: "Market cap first broke above selected milestone: 500B",
          value: 112,
        },
        {
          date: "2024-12-01",
          action: "Sell",
          price: "$124.00",
          reason: "Sample exit at end of sample period",
          value: 124,
        },
      ],
      startDate: "2024-01-01",
      endDate: "2024-12-01",
      initialCapital: 10000,
      startingEquity: 10000,
      finalEquity: 12400,
      createdAt: "2024-12-01T12:00:00.000Z",
    },
    {
      id: "demo-history-aapl",
      symbol: "AAPL",
      mode: "rsi",
      milestone: null,
      strategyType: "RSI Demo",
      totalReturn: 12.5,
      winRate: 66.67,
      maxDrawdown: -6.2,
      totalTrades: 3,
      tradeRecords: [
        {
          date: "2024-03-01",
          action: "Buy",
          price: "$104.00",
          reason: "RSI fell below 30",
          value: 104,
        },
        {
          date: "2024-09-01",
          action: "Sell",
          price: "$118.00",
          reason: "RSI rose above 70",
          value: 118,
        },
      ],
      startDate: "2024-01-01",
      endDate: "2024-12-01",
      initialCapital: 10000,
      startingEquity: 10000,
      finalEquity: 11250,
      createdAt: "2024-11-01T12:00:00.000Z",
    },
    {
      id: "demo-history-msft",
      symbol: "MSFT",
      mode: "moving-average",
      milestone: null,
      strategyType: "Moving Average Demo",
      totalReturn: 18.4,
      winRate: 75,
      maxDrawdown: -7.1,
      totalTrades: 4,
      tradeRecords: [
        {
          date: "2024-02-01",
          action: "Buy",
          price: "$106.00",
          reason: "Close moved above 3-period moving average",
          value: 106,
        },
        {
          date: "2024-08-01",
          action: "Sell",
          price: "$114.00",
          reason: "Close moved below 3-period moving average",
          value: 114,
        },
      ],
      startDate: "2024-01-01",
      endDate: "2024-12-01",
      initialCapital: 10000,
      startingEquity: 10000,
      finalEquity: 11840,
      createdAt: "2024-10-01T12:00:00.000Z",
    },
  ];
}

function getLatestBacktest(history: BacktestHistoryEntry[]) {
  if (history.length === 0) {
    return null;
  }

  return [...history].sort(
    (left, right) =>
      new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime()
  )[0];
}

function formatBacktestMode(mode: string) {
  if (mode === "moving-average") {
    return "Moving Average Demo";
  }

  if (mode === "rsi") {
    return "RSI Demo";
  }

  if (mode === "market-cap-breakout") {
    return "Market Cap Breakout Demo";
  }

  return "Buy and Hold Demo";
}

function formatPercent(value: number) {
  const formatted = value.toFixed(2);
  return `${value > 0 ? "+" : ""}${formatted}%`;
}

function formatWorkspaceDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString();
}
