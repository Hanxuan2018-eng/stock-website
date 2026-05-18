"use client";

import { useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";

const strategies = [
  {
    name: "Moving Average Strategy",
    mode: "moving-average",
    description:
      "Buy when the price crosses above the moving average. Sell when the price falls below it.",
    level: "Beginner",
  },
  {
    name: "RSI Oversold Strategy",
    mode: "rsi",
    description: "Buy when RSI is below 30. Sell when RSI rises above 70.",
    level: "Beginner",
  },
  {
    name: "Market Cap Breakout",
    mode: "market-cap-breakout",
    description:
      "Buy when a stock breaks an important market-cap milestone such as 100B or 500B.",
    level: "Special Strategy",
  },
];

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

export default function StrategiesPage() {
  const [savedDrafts, setSavedDrafts] = useState<StrategyDraft[]>(loadSavedDrafts);

  const handleClearDrafts = () => {
    try {
      window.localStorage.removeItem("quantlab_strategy_drafts");
    } finally {
      setSavedDrafts([]);
    }
  };

  const handleDeleteDraft = (draftId: string) => {
    const shouldDelete = window.confirm(
      "Are you sure you want to delete this saved draft?"
    );

    if (!shouldDelete) {
      return;
    }

    const nextDrafts = savedDrafts.filter((draft) => draft.id !== draftId);

    try {
      window.localStorage.setItem(
        "quantlab_strategy_drafts",
        JSON.stringify(nextDrafts)
      );
    } finally {
      setSavedDrafts(nextDrafts);
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      <section className="mx-auto max-w-6xl px-6 py-12">
        <h1 className="mt-8 text-4xl font-bold">Strategy Library</h1>

        <p className="mt-4 text-slate-400">
          Choose a beginner-friendly strategy template and use it for backtesting.
        </p>

        <p className="mt-4 max-w-3xl rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm leading-6 text-slate-400">
          These strategy templates open demo backtests using local sample data.
          Saved strategy transfer is not connected yet.
        </p>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {strategies.map((strategy) => (
            <div
              key={strategy.name}
              className="rounded-2xl border border-slate-800 bg-slate-900 p-6"
            >
              <p className="mb-4 inline-block rounded-full bg-blue-500/10 px-3 py-1 text-sm text-blue-400">
                {strategy.level}
              </p>

              <h2 className="text-xl font-semibold">{strategy.name}</h2>

              <p className="mt-4 text-slate-400">{strategy.description}</p>

              <p className="mt-4 text-sm text-slate-500">
                Demo Mode: <span className="text-blue-400">{strategy.mode}</span>
              </p>

              <Link
                href={`/backtest?mode=${strategy.mode}`}
                className="mt-6 inline-block rounded-xl bg-blue-500 px-4 py-2 font-semibold text-white hover:bg-blue-600"
              >
                Use Strategy
              </Link>

              <Link
                href={
                  strategy.mode === "market-cap-breakout"
                    ? "/builder?mode=market-cap-breakout&milestone=100B"
                    : `/builder?mode=${strategy.mode}`
                }
                className="mt-4 inline-block text-sm font-semibold text-blue-400 transition hover:text-blue-300"
              >
                Customize in Builder
              </Link>
            </div>
          ))}
        </div>

        <div className="mt-12 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-400">
                Saved Strategy Drafts
              </p>
              <p className="mt-3 text-sm text-slate-400">
                Review and reuse strategy drafts saved locally from the Builder.
              </p>
            </div>

            {savedDrafts.length > 0 ? (
              <button
                type="button"
                onClick={handleClearDrafts}
                className="inline-flex rounded-xl border border-slate-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                Clear Saved Drafts
              </button>
            ) : null}
          </div>

          {savedDrafts.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-slate-800 bg-slate-950 p-6">
              <p className="text-sm text-slate-300">
                No saved strategy drafts yet. Create one in the Strategy Builder.
              </p>
              <Link
                href="/builder"
                className="mt-4 inline-flex rounded-xl bg-blue-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-600"
              >
                Open Builder
              </Link>
            </div>
          ) : (
            <div className="mt-6 grid gap-4">
              {savedDrafts.map((draft) => {
                const symbol = draft.symbol?.trim() || draft.selectedStock?.trim();
                const milestone = draft.selectedMarketCapMilestone?.trim();
                const builderHref = buildStrategyUrl(
                  "/builder",
                  symbol,
                  draft.selectedBacktestMode,
                  milestone
                );
                const backtestHref = buildStrategyUrl(
                  "/backtest",
                  symbol,
                  draft.selectedBacktestMode,
                  milestone
                );

                return (
                  <div
                    key={draft.id}
                    className="rounded-2xl border border-slate-800 bg-slate-950 p-6"
                  >
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                      <div className="space-y-3">
                        <div>
                          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-400">
                            {draft.strategyName}
                          </p>
                          <p className="mt-2 text-sm text-slate-300">
                            {symbol ? `Stock Symbol: ${symbol}` : "No stock selected"}
                          </p>
                        </div>

                        <div className="grid gap-2 text-sm text-slate-400">
                          <p>Selected Market: {draft.selectedMarket || "Not selected"}</p>
                          <p>Backtest Mode: {formatBacktestMode(draft.selectedBacktestMode)}</p>
                          <p>
                            Buy Conditions:{" "}
                            {draft.selectedBuyConditions.length > 0
                              ? draft.selectedBuyConditions.join(", ")
                              : "None selected"}
                          </p>
                          <p>
                            Sell Conditions:{" "}
                            {draft.selectedSellConditions.length > 0
                              ? draft.selectedSellConditions.join(", ")
                              : "None selected"}
                          </p>
                          <p>
                            Market Cap Milestone:{" "}
                            {milestone || "Not selected"}
                          </p>
                          <p>
                            Created: {formatDraftDate(draft.createdAt)}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-col gap-3">
                        <Link
                          href={builderHref}
                          className="inline-flex rounded-xl border border-slate-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
                        >
                          Edit in Builder
                        </Link>
                        <Link
                          href={backtestHref}
                          className="inline-flex rounded-xl bg-blue-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-600"
                        >
                          Run Backtest
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDeleteDraft(draft.id)}
                          className="inline-flex rounded-xl border border-rose-500/40 px-4 py-2 text-sm font-semibold text-rose-300 transition hover:bg-rose-500/10"
                        >
                          Delete Draft
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

function loadSavedDrafts() {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const rawDrafts = window.localStorage.getItem("quantlab_strategy_drafts");
    const parsedDrafts = rawDrafts ? (JSON.parse(rawDrafts) as StrategyDraft[]) : [];
    return Array.isArray(parsedDrafts) ? parsedDrafts : [];
  } catch {
    return [];
  }
}

function buildStrategyUrl(
  basePath: "/builder" | "/backtest",
  symbol: string | undefined,
  mode: string,
  milestone: string | undefined
) {
  const params = new URLSearchParams();

  if (symbol) {
    params.set("symbol", symbol);
  }

  if (mode) {
    params.set("mode", mode);
  }

  if (milestone) {
    params.set("milestone", milestone);
  }

  const query = params.toString();
  return query ? `${basePath}?${query}` : basePath;
}

function formatBacktestMode(mode: string) {
  if (mode === "market-cap-breakout") {
    return "Market Cap Breakout Demo";
  }

  if (mode === "rsi") {
    return "RSI Demo";
  }

  if (mode === "moving-average") {
    return "Moving Average Demo";
  }

  return "Buy and Hold Demo";
}

function formatDraftDate(createdAt: string) {
  const date = new Date(createdAt);

  if (Number.isNaN(date.getTime())) {
    return createdAt;
  }

  return date.toLocaleString();
}
