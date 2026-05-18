"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Navbar from "@/components/Navbar";

const samplePrices = [
  { date: "2024-01-01", close: 100 },
  { date: "2024-02-01", close: 104 },
  { date: "2024-03-01", close: 109 },
  { date: "2024-04-01", close: 106 },
  { date: "2024-05-01", close: 112 },
  { date: "2024-06-01", close: 118 },
  { date: "2024-07-01", close: 115 },
  { date: "2024-08-01", close: 121 },
  { date: "2024-09-01", close: 119 },
  { date: "2024-10-01", close: 126 },
  { date: "2024-11-01", close: 123 },
  { date: "2024-12-01", close: 132 },
];

const sampleMarketCaps = [
  { date: "2024-01-01", marketCapB: 82 },
  { date: "2024-02-01", marketCapB: 88 },
  { date: "2024-03-01", marketCapB: 94 },
  { date: "2024-04-01", marketCapB: 99 },
  { date: "2024-05-01", marketCapB: 101 },
  { date: "2024-06-01", marketCapB: 108 },
  { date: "2024-07-01", marketCapB: 104 },
  { date: "2024-08-01", marketCapB: 112 },
  { date: "2024-09-01", marketCapB: 115 },
  { date: "2024-10-01", marketCapB: 121 },
  { date: "2024-11-01", marketCapB: 118 },
  { date: "2024-12-01", marketCapB: 128 },
];

type BacktestMode = "buy-hold" | "moving-average" | "rsi" | "market-cap-breakout";

type TradeAction = "Buy" | "Sell";

type TradeRecord = {
  date: string;
  action: TradeAction;
  price: string;
  reason: string;
  value: number;
};

type EquityPoint = {
  date: string;
  equity: number;
  height: number;
};

type DemoResult = {
  totalReturn: number;
  maxDrawdown: number;
  winRate: number;
  totalTrades: number;
  tradeRecords: TradeRecord[];
  equityCurve: EquityPoint[];
};

type PricePoint = {
  date: string;
  close: number;
};

export default function BacktestPage() {
  return (
    <Suspense fallback={null}>
      <BacktestPageContent />
    </Suspense>
  );
}

function BacktestPageContent() {
  const [showResult, setShowResult] = useState(false);
  const [isBacktestRefreshed, setIsBacktestRefreshed] = useState(false);
  const [backtestSaveMessage, setBacktestSaveMessage] = useState<string | null>(
    null
  );
  const [backtestSaveIsError, setBacktestSaveIsError] = useState(false);
  const [startDate, setStartDate] = useState("2024-01-01");
  const [endDate, setEndDate] = useState("2024-12-01");
  const [initialCapital, setInitialCapital] = useState("10000");
  const searchParams = useSearchParams();
  const rawSymbol = searchParams.get("symbol");
  const rawMode = searchParams.get("mode");
  const rawMilestone = searchParams.get("milestone");
  const selectedSymbol = rawSymbol;
  const [selectedMarketCapMilestone, setSelectedMarketCapMilestone] = useState(
    () => normalizeMarketCapMilestone(rawMilestone)
  );
  const [selectedBreakoutRule, setSelectedBreakoutRule] = useState(
    "First close above milestone"
  );
  const [selectedMode, setSelectedMode] = useState<BacktestMode>(
    normalizeMode(rawMode)
  );
  const resolvedInitialCapital = getValidInitialCapital(initialCapital);

  const demoResult =
    selectedMode === "moving-average"
      ? calculateMovingAverageDemo(samplePrices)
      : selectedMode === "rsi"
        ? calculateRsiDemo(samplePrices)
        : selectedMode === "market-cap-breakout"
          ? calculateMarketCapBreakoutDemo(
              samplePrices,
              sampleMarketCaps,
              selectedMarketCapMilestone,
              selectedBreakoutRule
            )
        : calculateBuyHoldDemo(samplePrices);

  const selectedModeLabel =
    selectedMode === "moving-average"
      ? "Moving Average Demo"
      : selectedMode === "rsi"
        ? "RSI Demo"
        : selectedMode === "market-cap-breakout"
          ? "Market Cap Breakout Demo"
        : "Buy and Hold Demo";
  const selectedStockLabel = selectedSymbol ?? "AAPL";
  const currentHistoryMatch = findMatchingHistoryRecord(
    loadBacktestHistory(),
    selectedStockLabel,
    selectedMode,
    selectedMode === "market-cap-breakout"
      ? selectedMarketCapMilestone
      : null
  );
  const matchedStartDate = currentHistoryMatch?.startDate ?? startDate;
  const matchedEndDate = currentHistoryMatch?.endDate ?? endDate;
  const matchedInitialCapital =
    currentHistoryMatch?.initialCapital ?? resolvedInitialCapital;
  const displayStartingEquity = resolvedInitialCapital;
  const displayFinalEquity =
    displayStartingEquity * (1 + demoResult.totalReturn / 100);
  const displayEquityCurve = demoResult.equityCurve.map((point) => ({
    ...point,
    equity: point.equity * (displayStartingEquity / 10000),
  }));
  const resultsHref =
    selectedMode === "market-cap-breakout"
      ? selectedSymbol
        ? `/results?symbol=${encodeURIComponent(selectedSymbol)}&mode=${selectedMode}&milestone=${encodeURIComponent(selectedMarketCapMilestone)}`
        : `/results?mode=${selectedMode}&milestone=${encodeURIComponent(selectedMarketCapMilestone)}`
      : selectedSymbol
        ? `/results?symbol=${encodeURIComponent(selectedSymbol)}&mode=${selectedMode}`
        : `/results?mode=${selectedMode}`;
  const builderHref =
    rawSymbol && rawMode && rawMilestone
      ? `/builder?symbol=${encodeURIComponent(rawSymbol)}&mode=${rawMode}&milestone=${encodeURIComponent(rawMilestone)}`
      : rawSymbol && rawMode
        ? `/builder?symbol=${encodeURIComponent(rawSymbol)}&mode=${rawMode}`
        : rawMode
          ? `/builder?mode=${rawMode}`
          : "/builder";

  const handleRunBacktest = () => {
    setShowResult(true);
    setIsBacktestRefreshed(true);

    try {
      const savedHistory = window.localStorage.getItem("quantlab_backtest_history");
      const existingHistory = savedHistory ? (JSON.parse(savedHistory) as BacktestHistoryEntry[]) : [];
      const nextHistory: BacktestHistoryEntry[] = [
        ...existingHistory,
        {
          id:
            typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
              ? crypto.randomUUID()
              : `history-${existingHistory.length + 1}-${selectedSymbol ?? "AAPL"}-${selectedMode}`,
          symbol: selectedSymbol ?? "AAPL",
          mode: selectedMode,
          milestone:
            selectedMode === "market-cap-breakout"
              ? selectedMarketCapMilestone
              : null,
          startDate,
          endDate,
          initialCapital: resolvedInitialCapital,
          startingEquity: displayStartingEquity,
          finalEquity: displayFinalEquity,
          strategyType: "Rule-Based Strategy",
          totalReturn: demoResult.totalReturn,
          winRate: demoResult.winRate,
          maxDrawdown: demoResult.maxDrawdown,
          totalTrades: demoResult.totalTrades,
          tradeRecords: demoResult.tradeRecords,
          createdAt: new Date().toISOString(),
        },
      ];

      window.localStorage.setItem(
        "quantlab_backtest_history",
        JSON.stringify(nextHistory)
      );

      setBacktestSaveIsError(false);
      setBacktestSaveMessage(
        "Backtest refreshed using local sample data. Live market data is not connected yet. Backtest result saved to local history."
      );
    } catch {
      setBacktestSaveIsError(true);
      setBacktestSaveMessage("Unable to save backtest result locally.");
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      <section className="mx-auto max-w-6xl px-6 py-12">
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-400">
            Strategy Summary
          </p>

          <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <SummaryItem label="Strategy Type" value="Rule-Based Strategy" />
            <SummaryItem label="Market" value="US Stocks" />
            <SummaryItem label="Stock Symbol" value={selectedStockLabel} />
            <SummaryItem label="Mode" value={selectedModeLabel} />
            <SummaryItem label="Buy Logic" value="User-defined buy condition" />
            <SummaryItem label="Sell Logic" value="User-defined sell condition" />
            <SummaryItem label="Start Date" value={startDate} />
            <SummaryItem label="End Date" value={endDate} />
            <SummaryItem
              label="Initial Capital"
              value={formatCurrency(resolvedInitialCapital)}
            />
            <SummaryItem
              label="Status"
              value="Frontend demo using local sample data. Strategy transfer is simulated through URL parameters."
            />
          </div>

          <Link
            href={builderHref}
            className="mt-6 inline-flex rounded-xl border border-slate-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Edit in Builder
          </Link>
        </div>

        <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-400">
            How This Demo Works
          </p>

          <ul className="mt-4 grid gap-3 text-sm leading-6 text-slate-300">
            <li className="rounded-xl border border-slate-800 bg-slate-950 px-4 py-3">
              This is a frontend demo using local sample data. Live market data is
              not connected yet.
            </li>
            <li className="rounded-xl border border-slate-800 bg-slate-950 px-4 py-3">
              The selected mode uses a simple frontend-only demo strategy.
            </li>
            <li className="rounded-xl border border-slate-800 bg-slate-950 px-4 py-3">
              Total Return, Win Rate, Max Drawdown, Total Trades, Equity Curve, and
              Trade Records are generated from local sample data.
            </li>
            <li className="rounded-xl border border-slate-800 bg-slate-950 px-4 py-3">
              Real market data, saved strategy transfer, and advanced rule-based
              logic are not connected yet.
            </li>
          </ul>
        </div>

        <h1 className="mt-8 text-4xl font-bold">Strategy Backtest</h1>

        <p className="mt-4 text-slate-400">
          Enter your trading strategy settings below.
        </p>

        <div className="mt-10 grid gap-8 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="text-2xl font-semibold">Strategy Settings</h2>

            <div className="mt-6 space-y-5">
              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Stock Symbol
                </label>
                <input
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-blue-500"
                  placeholder="Example: AAPL"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Buy Rule
                </label>
                <select className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-blue-500">
                  <option>Price crosses above moving average</option>
                  <option>RSI below 30</option>
                  <option>Market cap breaks key milestone</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Sell Rule
                </label>
                <select className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-blue-500">
                  <option>Price crosses below moving average</option>
                  <option>RSI above 70</option>
                  <option>Take profit at 10%</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Backtest Mode
                </label>
                  <select
                  value={selectedMode}
                  onChange={(event) => {
                    const nextMode = event.target.value;
                    if (
                      nextMode === "buy-hold" ||
                      nextMode === "moving-average" ||
                      nextMode === "rsi" ||
                      nextMode === "market-cap-breakout"
                    ) {
                      setSelectedMode(nextMode);
                    }
                  }}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-blue-500"
                >
                  <option value="buy-hold">Buy and Hold Demo</option>
                  <option value="moving-average">Moving Average Demo</option>
                  <option value="rule-based-coming-soon">
                    Rule-Based Demo Coming Soon
                  </option>
                  <option value="rsi">RSI Demo</option>
                  <option value="market-cap-breakout">Market Cap Breakout Demo</option>
                </select>
                <p className="mt-2 text-xs text-slate-500">
                  This is a frontend demo using local sample data. Live market data is
                  not connected yet.
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Data Source
                </label>
                <select className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-blue-500">
                  <option>Local Sample Data</option>
                  <option>Yahoo Finance API Coming Soon</option>
                  <option>Alpha Vantage API Coming Soon</option>
                  <option>Polygon.io API Coming Soon</option>
                </select>
                <p className="mt-2 text-xs text-slate-500">
                  This is a frontend demo using local sample data. Live market data is
                  not connected yet.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-950 p-5">
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-400">
                  Market Cap Breakout Module
                </p>

                <p className="mt-3 text-sm leading-6 text-slate-400">
                  Test whether a stock tends to continue rising after breaking a major
                  market-cap milestone.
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
                      <option>100B</option>
                      <option>500B</option>
                      <option>1T</option>
                      <option>2T</option>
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
                      <option>First close above milestone</option>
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
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(event) => setStartDate(event.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(event) => setEndDate(event.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Initial Capital
                </label>
                <input
                  type="number"
                  min="0"
                  value={initialCapital}
                  onChange={(event) => setInitialCapital(event.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-blue-500"
                  placeholder="Example: 10000"
                />
              </div>

              <button
                onClick={handleRunBacktest}
                className="rounded-xl bg-blue-500 px-6 py-3 font-semibold text-white hover:bg-blue-600"
              >
                Run Backtest
              </button>

              {backtestSaveMessage ? (
                <p
                  className={`text-sm leading-6 ${
                    backtestSaveIsError ? "text-rose-300" : "text-emerald-300"
                  }`}
                >
                  {backtestSaveMessage}
                </p>
              ) : isBacktestRefreshed ? (
                <p className="text-sm leading-6 text-emerald-300">
                  Backtest refreshed using local sample data. Live market data is not
                  connected yet.
                </p>
              ) : null}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="text-2xl font-semibold">Backtest Results</h2>

            {!showResult ? (
              <p className="mt-6 text-slate-400">
                Click “Run Backtest” to see sample results.
              </p>
            ) : (
              <>
                <div className="mt-6 grid gap-4 md:grid-cols-2">
                  <ResultCard
                    label="Total Return"
                    value={formatPercent(demoResult.totalReturn)}
                  />
                  <ResultCard label="Win Rate" value={formatRate(demoResult.winRate)} />
                  <ResultCard
                    label="Max Drawdown"
                    value={formatPercent(demoResult.maxDrawdown)}
                  />
                  <ResultCard label="Total Trades" value={String(demoResult.totalTrades)} />
                </div>

                <p className="mt-4 text-sm text-slate-500">
                  This is a frontend demo using local sample data. Live market data is
                  not connected yet.
                </p>

                <div className="mt-8 rounded-xl border border-slate-800 bg-slate-950 p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold">Equity Curve</h3>
                    <p className="text-xs text-slate-500">Local sample data</p>
                  </div>

                  <div className="mt-5 rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-4">
                    <div className="grid h-48 grid-cols-6 items-end gap-2 overflow-x-auto sm:grid-cols-8 md:grid-cols-12">
                      {displayEquityCurve.map((point) => (
                        <div
                          key={point.date}
                          className="flex h-full min-w-[44px] flex-col justify-end"
                        >
                          <div className="mb-2 text-center text-[9px] text-slate-500">
                            ${point.equity.toFixed(0)}
                          </div>
                          <div className="flex h-full items-end">
                            <div
                              className="w-full rounded-t-lg bg-blue-500 shadow-lg shadow-blue-500/20"
                              style={{ height: `${point.height}%` }}
                            />
                          </div>
                          <div className="mt-2 text-center text-[9px] text-slate-500">
                            {point.date.slice(5)}
                          </div>
                        </div>
                      ))}
                    </div>

                    <p className="mt-4 text-sm text-slate-400">
                      Starting Equity: {formatCurrency(displayStartingEquity)}
                    </p>
                    <p className="mt-1 text-sm text-slate-400">
                      Final Equity: {formatCurrency(displayFinalEquity)}
                    </p>
                    <p className="mt-4 text-sm text-slate-500">
                      Sample equity curve generated from local sample data.
                    </p>
                  </div>
                </div>

                <div className="mt-8 rounded-xl border border-slate-800 bg-slate-950 p-5">
                  <h3 className="text-lg font-semibold">Sample Data Used</h3>

                  <p className="mt-2 text-sm text-slate-500">
                    These local sample prices generate the current demo metrics. Live
                    market data is not connected yet.
                  </p>

                  <div className="mt-5 overflow-x-auto">
                    <table className="min-w-full border-separate border-spacing-0 text-left">
                      <thead>
                        <tr className="text-xs uppercase tracking-[0.18em] text-slate-500">
                          <th className="border-b border-slate-800 px-4 py-3 font-medium">
                            Date
                          </th>
                          <th className="border-b border-slate-800 px-4 py-3 font-medium">
                            Close Price
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {samplePrices.map((price) => (
                          <tr key={price.date} className="text-sm text-slate-200">
                            <td className="border-b border-slate-800 px-4 py-4">
                              {price.date}
                            </td>
                            <td className="border-b border-slate-800 px-4 py-4 font-medium text-white">
                              {formatCurrency(price.close)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="mt-8 rounded-xl border border-slate-800 bg-slate-950 p-5">
                  <h3 className="text-lg font-semibold">Trade Records</h3>

                  <div className="mt-5 overflow-x-auto">
                    <table className="min-w-full border-separate border-spacing-0 text-left">
                      <thead>
                        <tr className="text-xs uppercase tracking-[0.18em] text-slate-500">
                          <th className="border-b border-slate-800 px-4 py-3 font-medium">
                            Date
                          </th>
                          <th className="border-b border-slate-800 px-4 py-3 font-medium">
                            Action
                          </th>
                          <th className="border-b border-slate-800 px-4 py-3 font-medium">
                            Price
                          </th>
                          <th className="border-b border-slate-800 px-4 py-3 font-medium">
                            Reason
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {demoResult.tradeRecords.map((record) => (
                          <tr
                            key={`${record.date}-${record.action}-${record.reason}`}
                            className="text-sm text-slate-200"
                          >
                            <td className="border-b border-slate-800 px-4 py-4">
                              {record.date}
                            </td>
                            <td className="border-b border-slate-800 px-4 py-4">
                              <span
                                className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                                  record.action === "Buy"
                                    ? "bg-emerald-500/15 text-emerald-300"
                                    : "bg-rose-500/15 text-rose-300"
                                }`}
                              >
                                {record.action}
                              </span>
                            </td>
                            <td className="border-b border-slate-800 px-4 py-4 font-medium text-white">
                              {record.price}
                            </td>
                            <td className="border-b border-slate-800 px-4 py-4 text-slate-300">
                              {record.reason}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="mt-8 rounded-xl border border-slate-800 bg-slate-950 p-5">
                  <h3 className="text-lg font-semibold">Backtest Report</h3>

                  <p className="mt-2 text-sm text-slate-500">
                    Generate a clean summary report of the selected strategy, metrics,
                    equity curve, and trade records.
                  </p>

                  <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    <ReportItem label="Stock Symbol" value={selectedStockLabel} />
                    <ReportItem label="Backtest Mode" value={selectedModeLabel} />
                    <ReportItem label="Start Date" value={matchedStartDate} />
                    <ReportItem label="End Date" value={matchedEndDate} />
                    <ReportItem
                      label="Initial Capital"
                      value={formatCurrency(matchedInitialCapital)}
                    />
                    <ReportItem
                      label="Total Return"
                      value={formatPercent(demoResult.totalReturn)}
                    />
                    <ReportItem label="Win Rate" value={formatRate(demoResult.winRate)} />
                    <ReportItem
                      label="Max Drawdown"
                      value={formatPercent(demoResult.maxDrawdown)}
                    />
                    <ReportItem
                      label="Total Trades"
                      value={String(demoResult.totalTrades)}
                    />
                  </div>

                  <Link
                    href={resultsHref}
                    className="mt-6 inline-flex rounded-xl bg-blue-500 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-600"
                  >
                    View Full Report
                  </Link>

                  <p className="mt-3 text-xs leading-5 text-slate-500">
                    Report export is a placeholder. PDF/CSV download will be added in
                    a future version.
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}

function ResultCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950 p-5">
      <p className="text-sm text-slate-400">{label}</p>
      <p className="mt-2 text-2xl font-bold">{value}</p>
    </div>
  );
}

function ReportItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
      <p className="text-xs uppercase tracking-[0.18em] text-blue-400">{label}</p>
      <p className="mt-2 text-sm leading-6 text-slate-200">{value}</p>
    </div>
  );
}

function SummaryItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
      <p className="text-xs uppercase tracking-[0.18em] text-blue-400">{label}</p>
      <p className="mt-2 text-sm leading-6 text-slate-200">{value}</p>
    </div>
  );
}

function normalizeMode(value: string | null): BacktestMode {
  if (value === "moving-average") {
    return "moving-average";
  }

  if (value === "rsi") {
    return "rsi";
  }

  if (value === "market-cap-breakout") {
    return "market-cap-breakout";
  }

  return "buy-hold";
}

function normalizeMarketCapMilestone(value: string | null) {
  if (value === "500B" || value === "1T" || value === "2T") {
    return value;
  }

  return "100B";
}

function calculateBuyHoldDemo(prices: PricePoint[]): DemoResult {
  const tradeRecords = generateSampleTradeRecords(prices);
  const equityCurve = calculateEquityCurve(prices, 10000);

  return {
    totalReturn: calculateTotalReturn(prices),
    maxDrawdown: calculateMaxDrawdown(prices),
    winRate: calculateWinRate(tradeRecords),
    totalTrades: tradeRecords.length,
    tradeRecords,
    equityCurve,
  };
}

function calculateMovingAverageDemo(prices: PricePoint[]): DemoResult {
  const startingCapital = 10000;
  const period = 3;
  const tradeRecords: TradeRecord[] = [];
  const equityCurve: { date: string; equity: number }[] = [];
  let cash = startingCapital;
  let shares = 0;

  for (let index = 0; index < prices.length; index += 1) {
    const price = prices[index];
    const movingAverage =
      index >= period - 1 ? calculateSimpleMovingAverage(prices, index, period) : null;

    if (movingAverage !== null) {
      if (shares === 0 && price.close > movingAverage) {
        shares = cash / price.close;
        cash = 0;
        tradeRecords.push({
          date: price.date,
          action: "Buy",
          value: price.close,
          price: formatCurrency(price.close),
          reason: "Close above 3-period moving average",
        });
      } else if (shares > 0 && price.close < movingAverage) {
        cash = shares * price.close;
        shares = 0;
        tradeRecords.push({
          date: price.date,
          action: "Sell",
          value: price.close,
          price: formatCurrency(price.close),
          reason: "Close below 3-period moving average",
        });
      }
    }

    if (index === prices.length - 1 && shares > 0) {
      cash = shares * price.close;
      shares = 0;
      tradeRecords.push({
        date: price.date,
        action: "Sell",
        value: price.close,
        price: formatCurrency(price.close),
        reason: "Final close exit",
      });
    }

    equityCurve.push({
      date: price.date,
      equity: cash + shares * price.close,
    });
  }

  const maxEquity = Math.max(...equityCurve.map((point) => point.equity));
  const scaledEquityCurve = equityCurve.map((point) => ({
    ...point,
    height: maxEquity > 0 ? (point.equity / maxEquity) * 100 : 0,
  }));
  const finalEquity =
    scaledEquityCurve[scaledEquityCurve.length - 1]?.equity ?? startingCapital;

  return {
    totalReturn: ((finalEquity - startingCapital) / startingCapital) * 100,
    maxDrawdown: calculateMaxDrawdownFromEquity(scaledEquityCurve),
    winRate: calculateWinRate(tradeRecords),
    totalTrades: tradeRecords.length,
    tradeRecords,
    equityCurve: scaledEquityCurve,
  };
}

function calculateRsiDemo(prices: PricePoint[]): DemoResult {
  const startingCapital = 10000;
  const period = 3;
  const tradeRecords: TradeRecord[] = [];
  const equityCurve: { date: string; equity: number }[] = [];
  let cash = startingCapital;
  let shares = 0;
  let enteredTrade = false;

  for (let index = 0; index < prices.length; index += 1) {
    const price = prices[index];
    const rsi = index >= period ? calculateSimpleRsi(prices, index, period) : null;

    if (rsi !== null && shares === 0 && rsi < 30) {
      shares = cash / price.close;
      cash = 0;
      enteredTrade = true;
      tradeRecords.push({
        date: price.date,
        action: "Buy",
        value: price.close,
        price: formatCurrency(price.close),
        reason: `RSI ${rsi.toFixed(1)} below 30`,
      });
    } else if (rsi !== null && shares > 0 && rsi > 70) {
      cash = shares * price.close;
      shares = 0;
      tradeRecords.push({
        date: price.date,
        action: "Sell",
        value: price.close,
        price: formatCurrency(price.close),
        reason: `RSI ${rsi.toFixed(1)} above 70`,
      });
    }

    if (index === prices.length - 1 && shares > 0) {
      cash = shares * price.close;
      shares = 0;
      tradeRecords.push({
        date: price.date,
        action: "Sell",
        value: price.close,
        price: formatCurrency(price.close),
        reason: "Final close exit",
      });
    }

    equityCurve.push({
      date: price.date,
      equity: cash + shares * price.close,
    });
  }

  if (!enteredTrade) {
    return calculateBuyHoldDemo(prices);
  }

  const maxEquity = Math.max(...equityCurve.map((point) => point.equity));
  const scaledEquityCurve = equityCurve.map((point) => ({
    ...point,
    height: maxEquity > 0 ? (point.equity / maxEquity) * 100 : 0,
  }));
  const finalEquity =
    scaledEquityCurve[scaledEquityCurve.length - 1]?.equity ?? startingCapital;

  return {
    totalReturn: ((finalEquity - startingCapital) / startingCapital) * 100,
    maxDrawdown: calculateMaxDrawdownFromEquity(scaledEquityCurve),
    winRate: calculateWinRate(tradeRecords),
    totalTrades: tradeRecords.length,
    tradeRecords,
    equityCurve: scaledEquityCurve,
  };
}

function calculateMarketCapBreakoutDemo(
  prices: PricePoint[],
  marketCaps: { date: string; marketCapB: number }[],
  milestoneLabel: string,
  breakoutRule: string
): DemoResult {
  const startingCapital = 10000;
  const milestone = parseMilestoneValue(milestoneLabel);
  const breakoutIndex = findMarketCapBreakoutIndex(marketCaps, milestone, breakoutRule);
  const entryIndex = breakoutIndex ?? 0;
  const tradeRecords: TradeRecord[] = [];
  const equityCurve: { date: string; equity: number }[] = [];
  let cash = startingCapital;
  let shares = 0;
  let enteredTrade = false;

  for (let index = 0; index < prices.length; index += 1) {
    const price = prices[index];

    if (index === entryIndex && shares === 0 && !enteredTrade) {
      shares = cash / price.close;
      cash = 0;
      enteredTrade = true;
      tradeRecords.push({
        date: price.date,
        action: "Buy",
        value: price.close,
        price: formatCurrency(price.close),
        reason:
          breakoutIndex !== null
            ? `Market cap first broke above selected milestone: ${milestoneLabel}`
            : `Fallback entry using selected milestone: ${milestoneLabel}`,
      });
    }

    if (index === prices.length - 1 && shares > 0) {
      cash = shares * price.close;
      shares = 0;
      tradeRecords.push({
        date: price.date,
        action: "Sell",
        value: price.close,
        price: formatCurrency(price.close),
        reason: "Sample exit at end of sample period",
      });
    }

    equityCurve.push({
      date: price.date,
      equity: cash + shares * price.close,
    });
  }

  if (!enteredTrade) {
    return calculateBuyHoldDemo(prices);
  }

  const maxEquity = Math.max(...equityCurve.map((point) => point.equity));
  const scaledEquityCurve = equityCurve.map((point) => ({
    ...point,
    height: maxEquity > 0 ? (point.equity / maxEquity) * 100 : 0,
  }));
  const finalEquity =
    scaledEquityCurve[scaledEquityCurve.length - 1]?.equity ?? startingCapital;

  return {
    totalReturn: ((finalEquity - startingCapital) / startingCapital) * 100,
    maxDrawdown: calculateMaxDrawdownFromEquity(scaledEquityCurve),
    winRate: calculateWinRate(tradeRecords),
    totalTrades: tradeRecords.length,
    tradeRecords,
    equityCurve: scaledEquityCurve,
  };
}

function calculateSimpleMovingAverage(
  prices: PricePoint[],
  endIndex: number,
  period: number
) {
  const startIndex = endIndex - period + 1;

  if (startIndex < 0) {
    return null;
  }

  let sum = 0;
  for (let index = startIndex; index <= endIndex; index += 1) {
    sum += prices[index].close;
  }

  return sum / period;
}

function calculateSimpleRsi(prices: PricePoint[], endIndex: number, period: number) {
  const startIndex = endIndex - period;

  if (startIndex < 0) {
    return null;
  }

  let gains = 0;
  let losses = 0;

  for (let index = startIndex + 1; index <= endIndex; index += 1) {
    const delta = prices[index].close - prices[index - 1].close;
    if (delta > 0) {
      gains += delta;
    } else {
      losses += Math.abs(delta);
    }
  }

  const averageGain = gains / period;
  const averageLoss = losses / period;

  if (averageLoss === 0) {
    return 100;
  }

  const relativeStrength = averageGain / averageLoss;
  return 100 - 100 / (1 + relativeStrength);
}

function findMarketCapBreakoutIndex(
  marketCaps: { date: string; marketCapB: number }[],
  milestone: number,
  breakoutRule: string
) {
  if (breakoutRule === "Confirmed close above milestone for 3 days Coming Soon") {
    for (let index = 2; index < marketCaps.length; index += 1) {
      const first = marketCaps[index - 2]?.marketCapB ?? 0;
      const second = marketCaps[index - 1]?.marketCapB ?? 0;
      const third = marketCaps[index]?.marketCapB ?? 0;

      if (first >= milestone && second >= milestone && third >= milestone) {
        return index;
      }
    }

    return null;
  }

  if (breakoutRule === "Retest after breakout Coming Soon") {
    let breakoutSeen = false;
    let pullbackSeen = false;

    for (let index = 0; index < marketCaps.length; index += 1) {
      const current = marketCaps[index]?.marketCapB ?? 0;

      if (!breakoutSeen && current >= milestone) {
        breakoutSeen = true;
        continue;
      }

      if (breakoutSeen && current < milestone) {
        pullbackSeen = true;
        continue;
      }

      if (breakoutSeen && pullbackSeen && current >= milestone) {
        return index;
      }
    }

    return null;
  }

  for (let index = 0; index < marketCaps.length; index += 1) {
    const current = marketCaps[index]?.marketCapB ?? 0;
    const previous = marketCaps[index - 1]?.marketCapB ?? 0;

    if (current >= milestone && previous < milestone) {
      return index;
    }
  }

  return null;
}

function parseMilestoneValue(value: string) {
  if (value === "500B") {
    return 500;
  }

  if (value === "1T") {
    return 1000;
  }

  if (value === "2T") {
    return 2000;
  }

  return 100;
}

function calculateMaxDrawdownFromEquity(points: EquityPoint[]) {
  let peakEquity = points[0]?.equity ?? 0;
  let worstDrawdown = 0;

  for (const point of points) {
    if (point.equity > peakEquity) {
      peakEquity = point.equity;
    }

    if (peakEquity > 0) {
      const drawdown = ((point.equity - peakEquity) / peakEquity) * 100;
      if (drawdown < worstDrawdown) {
        worstDrawdown = drawdown;
      }
    }
  }

  return worstDrawdown;
}

function calculateTotalReturn(prices: PricePoint[]) {
  const firstClose = prices[0]?.close ?? 0;
  const lastClose = prices[prices.length - 1]?.close ?? 0;

  if (firstClose === 0) {
    return 0;
  }

  return ((lastClose - firstClose) / firstClose) * 100;
}

function calculateMaxDrawdown(prices: PricePoint[]) {
  let peakClose = prices[0]?.close ?? 0;
  let worstDrawdown = 0;

  for (const price of prices) {
    if (price.close > peakClose) {
      peakClose = price.close;
    }

    if (peakClose > 0) {
      const drawdown = ((price.close - peakClose) / peakClose) * 100;
      if (drawdown < worstDrawdown) {
        worstDrawdown = drawdown;
      }
    }
  }

  return worstDrawdown;
}

function calculateEquityCurve(prices: PricePoint[], startingCapital: number) {
  const firstClose = prices[0]?.close ?? 0;

  if (firstClose === 0) {
    return [];
  }

  const points = prices.map((price) => {
    const equity = startingCapital * (price.close / firstClose);

    return {
      date: price.date,
      equity,
    };
  });

  const maxEquity = Math.max(...points.map((point) => point.equity));

  return points.map((point) => ({
    ...point,
    height: maxEquity > 0 ? (point.equity / maxEquity) * 100 : 0,
  }));
}

function generateSampleTradeRecords(prices: PricePoint[]) {
  if (prices.length === 0) {
    return [];
  }

  const first = prices[0];
  const last = prices[prices.length - 1];

  return [
    {
      date: first.date,
      action: "Buy" as const,
      value: first.close,
      price: formatCurrency(first.close),
      reason: "Sample entry based on local price data",
    },
    {
      date: last.date,
      action: "Sell" as const,
      value: last.close,
      price: formatCurrency(last.close),
      reason: "Sample exit at end of sample period",
    },
  ];
}

function calculateWinRate(tradeRecords: TradeRecord[]) {
  let entryTrade: TradeRecord | null = null;
  let completedTrades = 0;
  let winningTrades = 0;

  for (const record of tradeRecords) {
    if (record.action === "Buy") {
      entryTrade = record;
      continue;
    }

    if (record.action === "Sell" && entryTrade) {
      completedTrades += 1;
      if (record.value > entryTrade.value) {
        winningTrades += 1;
      }
      entryTrade = null;
    }
  }

  return completedTrades === 0 ? 0 : (winningTrades / completedTrades) * 100;
}

function formatPercent(value: number) {
  const formatted = value.toFixed(1);
  return `${value > 0 ? "+" : ""}${formatted}%`;
}

function formatRate(value: number) {
  return `${value.toFixed(1)}%`;
}

function formatCurrency(value: number) {
  return `$${value.toFixed(2)}`;
}

function getValidInitialCapital(value: string) {
  const parsedValue = Number(value);

  if (!Number.isFinite(parsedValue) || parsedValue <= 0) {
    return 10000;
  }

  return parsedValue;
}

function loadBacktestHistory() {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const rawHistory = window.localStorage.getItem("quantlab_backtest_history");
    const parsedHistory = rawHistory
      ? (JSON.parse(rawHistory) as BacktestHistoryEntry[])
      : [];

    return Array.isArray(parsedHistory) ? parsedHistory : [];
  } catch {
    return [];
  }
}

function findMatchingHistoryRecord(
  history: BacktestHistoryEntry[],
  symbol: string,
  mode: BacktestMode,
  milestone: string | null
) {
  for (let index = history.length - 1; index >= 0; index -= 1) {
    const record = history[index];
    const sameSymbol = record.symbol === symbol;
    const sameMode = record.mode === mode;
    const sameMilestone = (record.milestone ?? null) === milestone;

    if (sameSymbol && sameMode && sameMilestone) {
      return record;
    }
  }

  return null;
}

type BacktestHistoryEntry = {
  id: string;
  symbol: string;
  mode: BacktestMode;
  milestone: string | null;
  strategyType: string;
  totalReturn: number;
  winRate: number;
  maxDrawdown: number;
  totalTrades: number;
  tradeRecords: TradeRecord[];
  startDate: string;
  endDate: string;
  initialCapital: number;
  startingEquity: number;
  finalEquity: number;
  createdAt: string;
};
