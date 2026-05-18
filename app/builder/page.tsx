"use client";

import {
  Suspense,
  useState,
  type Dispatch,
  type ReactElement,
  type SetStateAction,
} from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Navbar from "@/components/Navbar";

const buyRules = [
  "Price crosses above moving average",
  "RSI below 30",
  "Market cap breaks key milestone",
  "Volume increases above average",
];

const sellRules = [
  "Price crosses below moving average",
  "RSI above 70",
  "Take profit at 10%",
  "Stop loss at 5%",
];

export default function BuilderPage() {
  return (
    <Suspense fallback={null}>
      <BuilderPageContent />
    </Suspense>
  );
}

function BuilderPageContent() {
  const searchParams = useSearchParams();
  const selectedSymbol = searchParams.get("symbol");
  const initialStrategyMode = searchParams.get("mode");
  const selectedMilestone = normalizeMilestone(searchParams.get("milestone"));
  const [strategyName, setStrategyName] = useState("My Momentum Strategy");
  const [selectedStock, setSelectedStock] = useState(selectedSymbol ?? "");
  const [selectedMarket, setSelectedMarket] = useState("US Stocks");
  const [draftSaveMessage, setDraftSaveMessage] = useState<string | null>(null);
  const [draftSaveIsError, setDraftSaveIsError] = useState(false);
  const [selectedBuyRules, setSelectedBuyRules] = useState<string[]>(() =>
    getInitialBuyRules(initialStrategyMode)
  );
  const [selectedSellRules, setSelectedSellRules] = useState<string[]>([]);
  const [selectedMarketCapMilestone, setSelectedMarketCapMilestone] = useState(
    selectedMilestone
  );
  const [selectedBreakoutRule, setSelectedBreakoutRule] = useState(
    "First close above milestone"
  );
  const selectedBacktestMode = getBacktestModeFromBuyRules(selectedBuyRules);
  const selectedBacktestModeLabel = getBacktestModeLabel(selectedBacktestMode);
  const resolvedSymbol = selectedStock.trim() || selectedSymbol || "";
  const backtestHref =
    selectedBacktestMode === "market-cap-breakout"
      ? resolvedSymbol
        ? `/backtest?symbol=${encodeURIComponent(resolvedSymbol)}&mode=${selectedBacktestMode}&milestone=${encodeURIComponent(selectedMarketCapMilestone)}`
        : `/backtest?mode=${selectedBacktestMode}&milestone=${encodeURIComponent(selectedMarketCapMilestone)}`
      : resolvedSymbol
        ? `/backtest?symbol=${encodeURIComponent(resolvedSymbol)}&mode=${selectedBacktestMode}`
        : `/backtest?mode=${selectedBacktestMode}`;

  const handleSaveDraft = () => {
    try {
      const storedDrafts = window.localStorage.getItem("quantlab_strategy_drafts");
      const existingDrafts: StrategyDraft[] = storedDrafts
        ? JSON.parse(storedDrafts)
        : [];

      const nextDraft: StrategyDraft = {
        id:
          typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
            ? crypto.randomUUID()
            : `draft-${Date.now()}-${Math.random().toString(16).slice(2)}`,
        strategyName,
        selectedStock: resolvedSymbol,
        symbol: resolvedSymbol,
        selectedMarket,
        selectedBuyConditions: selectedBuyRules,
        selectedSellConditions: selectedSellRules,
        selectedMarketCapMilestone,
        selectedBreakoutRule,
        selectedBacktestMode,
        createdAt: new Date().toISOString(),
      };

      window.localStorage.setItem(
        "quantlab_strategy_drafts",
        JSON.stringify([...existingDrafts, nextDraft])
      );

      setDraftSaveIsError(false);
      setDraftSaveMessage(
        "Strategy draft saved locally. You can connect this to the Strategy Library later."
      );
    } catch {
      setDraftSaveIsError(true);
      setDraftSaveMessage("Unable to save strategy draft locally.");
    }
  };

  const toggleRule = (
  rule: string,
  selectedRules: string[],
  setSelectedRules: Dispatch<SetStateAction<string[]>>
  ) => {
    setSelectedRules(
      selectedRules.includes(rule)
        ? selectedRules.filter((item) => item !== rule)
        : [...selectedRules, rule]
    );
  };

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      <section className="mx-auto max-w-6xl px-6 py-12">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-400">
            No-Code Strategy Builder
          </p>
          <h1 className="mt-4 text-4xl font-bold">No-Code Strategy Builder</h1>
          <p className="mt-4 text-lg text-slate-400">
            Build a trading strategy using simple visual rules before running a backtest.
          </p>
        </div>

        <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-400">
            Selected Stock
          </p>
          <p className="mt-3 text-sm text-slate-300">
            {selectedStock.trim() || selectedSymbol
              ? selectedStock.trim() || selectedSymbol
              : "No stock selected yet."}
          </p>
          <p className="mt-2 text-xs leading-5 text-slate-500">
            Strategy transfer is simulated through URL parameters. Drafts are stored
            locally for now.
          </p>
          <Link
            href="/screener"
            className="mt-4 inline-flex text-sm font-semibold text-blue-400 transition hover:text-blue-300"
          >
            Open Screener
          </Link>
          <Link
            href="/screener"
            className="mt-4 ml-3 inline-flex rounded-xl border border-slate-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Back to Screener
          </Link>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="text-2xl font-semibold">Strategy Builder Form</h2>

            <div className="mt-6 space-y-8">
              <section>
                <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-400">
                  Strategy Name
                </h3>
                <input
                  value={strategyName}
                  onChange={(event) => setStrategyName(event.target.value)}
                  className="mt-3 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-blue-500"
                  placeholder="My Momentum Strategy"
                />
              </section>

              <section className="space-y-4">
                <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-400">
                  Market Selection
                </h3>
                <div className="grid gap-4 md:grid-cols-2">
                  <input
                    value={selectedStock}
                    onChange={(event) => setSelectedStock(event.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-blue-500"
                    placeholder="AAPL"
                  />
                  <select
                    value={selectedMarket}
                    onChange={(event) => setSelectedMarket(event.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-blue-500"
                  >
                    <option>US Stocks</option>
                    <option>Hong Kong Stocks</option>
                    <option>China A-Shares</option>
                  </select>
                </div>
              </section>

              <RuleSection
                title="Buy Conditions"
                rules={buyRules}
                selectedRules={selectedBuyRules}
                onToggle={(rule) =>
                  toggleRule(rule, selectedBuyRules, setSelectedBuyRules)
                }
              />

              <RuleSection
                title="Sell Conditions"
                rules={sellRules}
                selectedRules={selectedSellRules}
                onToggle={(rule) =>
                  toggleRule(rule, selectedSellRules, setSelectedSellRules)
                }
              />

              <section className="rounded-2xl border border-slate-800 bg-slate-950 p-5">
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-400">
                  Market Cap Breakout Settings
                </p>
                <p className="mt-3 text-sm leading-6 text-slate-400">
                  Build strategies around stocks breaking major market-cap milestones.
                </p>

                <div className="mt-5 space-y-4">
                  <div>
                    <label className="mb-2 block text-sm text-slate-300">
                      Market Cap Milestone
                    </label>
                    <select
                      value={selectedMarketCapMilestone}
                      onChange={(event) => setSelectedMarketCapMilestone(event.target.value)}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-blue-500"
                    >
                      <option value="100B">100B</option>
                      <option value="500B">500B</option>
                      <option value="1T">1T</option>
                      <option value="2T">2T</option>
                      <option>Custom Coming Soon</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm text-slate-300">
                      Breakout Rule
                    </label>
                    <select
                      value={selectedBreakoutRule}
                      onChange={(event) => setSelectedBreakoutRule(event.target.value)}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-blue-500"
                    >
                      <option value="First close above milestone">
                        First close above milestone
                      </option>
                      <option>Confirmed close above milestone for 3 days Coming Soon</option>
                      <option>Retest after breakout Coming Soon</option>
                    </select>
                  </div>

                  <p className="text-xs leading-5 text-slate-500">
                    Selected milestone: {selectedMarketCapMilestone}
                  </p>

                  <p className="text-xs leading-5 text-slate-500">
                    Real market-cap screening is not connected yet.
                  </p>
                </div>
              </section>

              <section className="space-y-4">
                <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-400">
                  Risk Settings
                </h3>

                <div className="grid gap-4 md:grid-cols-3">
                  <input
                    type="number"
                    min="0"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-blue-500"
                    placeholder="10000"
                  />
                  <select className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-blue-500">
                    <option>25% of capital</option>
                    <option>50% of capital</option>
                    <option>100% of capital</option>
                  </select>
                  <input
                    type="text"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-blue-500"
                    placeholder="30 days"
                  />
                </div>
              </section>

              <button
                type="button"
                onClick={handleSaveDraft}
                className="rounded-xl bg-blue-500 px-6 py-3 font-semibold text-white hover:bg-blue-600"
              >
                Save Strategy Draft
              </button>

              {draftSaveMessage ? (
                <p
                  className={`text-sm leading-6 ${
                    draftSaveIsError ? "text-rose-300" : "text-emerald-300"
                  }`}
                >
                  {draftSaveMessage}
                </p>
              ) : null}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="text-2xl font-semibold">Strategy Preview</h2>

            <div className="mt-6 space-y-4 rounded-2xl border border-slate-800 bg-slate-950 p-5">
              <PreviewRow label="Strategy Type" value="Rule-Based Strategy" />
              <PreviewRuleList
                label="Buy Logic"
                emptyState="No buy conditions selected yet."
                rules={selectedBuyRules}
              />
              <PreviewRuleList
                label="Sell Logic"
                emptyState="No sell conditions selected yet."
                rules={selectedSellRules}
              />
              <PreviewRow
                label="Risk Control"
                value="Position size and holding period settings"
              />
              <PreviewRow
                label="Market Cap Module"
                value={`${selectedMarketCapMilestone} / ${selectedBreakoutRule}`}
              />
              <PreviewRow
                label="Backtest Mode"
                value={selectedBacktestModeLabel}
              />
              <PreviewRow
                label="Status"
                value="Draft only, not connected to real backtesting yet"
              />

              <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
                <Link
                  href={backtestHref}
                  className="inline-flex rounded-xl bg-blue-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-600"
                >
                  Run Backtest
                </Link>
                <p className="mt-3 text-xs leading-5 text-slate-500">
                  This will open the backtest page. Strategy transfer is not connected
                  yet.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

function RuleSection({
  title,
  rules,
  selectedRules,
  onToggle,
}: {
  title: string;
  rules: string[];
  selectedRules: string[];
  onToggle: (rule: string) => void;
}) {
  return (
    <section className="space-y-4">
      <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-400">
        {title}
      </h3>

      <div className="grid gap-3">
        {rules.map((rule) => {
          const selected = selectedRules.includes(rule);

          return (
            <button
              key={rule}
              type="button"
              onClick={() => onToggle(rule)}
              className={`rounded-xl border px-4 py-3 text-left text-sm transition ${
                selected
                  ? "border-blue-500 bg-blue-500/10 text-white"
                  : "border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-600 hover:text-white"
              }`}
            >
              {rule}
            </button>
          );
        })}
      </div>
    </section>
  );
}

function PreviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
      <p className="text-xs uppercase tracking-[0.18em] text-blue-400">{label}</p>
      <p className="mt-2 text-sm leading-6 text-slate-200">{value}</p>
    </div>
  );
}

function PreviewRuleList({
  label,
  rules,
  emptyState,
}: {
  label: string;
  rules: string[];
  emptyState: string;
}): ReactElement {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
      <p className="text-xs uppercase tracking-[0.18em] text-blue-400">{label}</p>

      {rules.length > 0 ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {rules.map((rule) => (
            <span
              key={rule}
              className="rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-300"
            >
              {rule}
            </span>
          ))}
        </div>
      ) : (
        <p className="mt-2 text-sm leading-6 text-slate-400">{emptyState}</p>
      )}
    </div>
  );
}

function getBacktestModeFromBuyRules(rules: string[]) {
  if (rules.includes("Market cap breaks key milestone")) {
    return "market-cap-breakout";
  }

  if (rules.includes("RSI below 30")) {
    return "rsi";
  }

  if (rules.includes("Price crosses above moving average")) {
    return "moving-average";
  }

  return "buy-hold";
}

function getBacktestModeLabel(mode: string) {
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

function getInitialBuyRules(mode: string | null) {
  if (mode === "market-cap-breakout") {
    return ["Market cap breaks key milestone"];
  }

  if (mode === "rsi") {
    return ["RSI below 30"];
  }

  if (mode === "moving-average") {
    return ["Price crosses above moving average"];
  }

  return [];
}

function normalizeMilestone(value: string | null) {
  if (value === "500B" || value === "1T" || value === "2T") {
    return value;
  }

  return "100B";
}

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
