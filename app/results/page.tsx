"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Navbar from "@/components/Navbar";

export default function ResultsPage() {
  return (
    <Suspense fallback={null}>
      <ResultsPageContent />
    </Suspense>
  );
}

function ResultsPageContent() {
  const [isExportPlaceholderShown, setIsExportPlaceholderShown] = useState(false);
  const [exportMessage, setExportMessage] = useState<string | null>(null);
  const [exportIsError, setExportIsError] = useState(false);
  const [backtestHistory, setBacktestHistory] = useState<BacktestHistoryEntry[]>(
    loadBacktestHistory
  );
  const searchParams = useSearchParams();
  const rawSymbol = searchParams.get("symbol");
  const rawMode = searchParams.get("mode");
  const rawMilestone = searchParams.get("milestone");
  const selectedSymbol = rawSymbol ?? "AAPL";
  const selectedModeValue = rawMode;
  const selectedMode = getResultsModeLabel(selectedModeValue);
  const selectedMilestone = rawMilestone ?? "Not selected";
  const tradeRecords = getTradeRecords(selectedModeValue, selectedMilestone);
  const reportTitle = `${selectedSymbol} ${selectedMode} Report`;
  const metrics = getResultsMetrics(selectedModeValue);
  const equityCurve = getResultsEquityCurve(selectedModeValue);
  const csvFilename = buildCsvFilename(selectedSymbol, selectedModeValue);
  const currentHistoryMatch = findMatchingHistoryRecord(
    backtestHistory,
    selectedSymbol,
    selectedModeValue,
    rawMilestone
  );
  const reportEquityValues = resolveEquityValues(
    currentHistoryMatch,
    parsePercentValue(metrics.totalReturn)
  );
  const backtestHref =
    rawSymbol === null &&
    rawMode === null &&
    rawMilestone === null
      ? "/backtest"
      : selectedMilestone !== "Not selected"
        ? rawSymbol
          ? `/backtest?symbol=${encodeURIComponent(rawSymbol)}&mode=${
              rawMode ?? "market-cap-breakout"
            }&milestone=${encodeURIComponent(selectedMilestone)}`
          : `/backtest?mode=${rawMode ?? "market-cap-breakout"}&milestone=${encodeURIComponent(selectedMilestone)}`
        : rawSymbol
          ? `/backtest?symbol=${encodeURIComponent(rawSymbol)}&mode=${
              rawMode ?? "buy-hold"
            }`
        : rawMode
          ? `/backtest?mode=${rawMode}`
          : "/backtest";
  const displayHistory = [...backtestHistory].reverse();

  const handleClearBacktestHistory = () => {
    try {
      window.localStorage.removeItem("quantlab_backtest_history");
    } finally {
      setBacktestHistory([]);
    }
  };

  const handleDeleteHistoryRecord = (recordId: string) => {
    const shouldDelete = window.confirm(
      "Are you sure you want to delete this backtest history record?"
    );

    if (!shouldDelete) {
      return;
    }

    const nextHistory = backtestHistory.filter((record) => record.id !== recordId);

    try {
      window.localStorage.setItem(
        "quantlab_backtest_history",
        JSON.stringify(nextHistory)
      );
    } finally {
      setBacktestHistory(nextHistory);
    }
  };

  const handleDownloadCsv = () => {
    try {
      const csvContent = buildCsvReport({
        reportTitle,
        selectedSymbol,
        selectedMode,
        selectedMilestone,
        startingEquity: reportEquityValues.startingEquity,
        finalEquity: reportEquityValues.finalEquity,
        metrics,
        tradeRecords,
      });

      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const downloadUrl = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = downloadUrl;
      anchor.download = csvFilename;
      anchor.click();
      URL.revokeObjectURL(downloadUrl);

      setExportIsError(false);
      setExportMessage("CSV report downloaded successfully.");
      setIsExportPlaceholderShown(true);
    } catch {
      setExportIsError(true);
      setExportMessage("Unable to export CSV report.");
      setIsExportPlaceholderShown(true);
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      <section className="mx-auto max-w-6xl px-6 py-12">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-400">
            Results Dashboard
          </p>
          <h1 className="mt-4 text-4xl font-bold">Backtest Results Dashboard</h1>
          <p className="mt-4 text-lg text-slate-400">
            Review saved strategy performance, equity curves, trade records, and
            export reports.
          </p>
        </div>

        <div className="mt-10 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-400">
            Latest Sample Backtest
          </p>
          <h2 className="mt-3 text-2xl font-bold text-white">{reportTitle}</h2>
          <Link
            href={backtestHref}
            className="mt-4 inline-flex rounded-xl border border-slate-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Back to Backtest
          </Link>

          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <SummaryCard label="Stock Symbol" value={selectedSymbol} />
            <SummaryCard label="Strategy" value={selectedMode} />
            <SummaryCard label="Market Cap Milestone" value={selectedMilestone} />
            <SummaryCard
              label="Starting Equity"
              value={formatEquityCurrency(reportEquityValues.startingEquity)}
            />
            <SummaryCard
              label="Final Equity"
              value={formatEquityCurrency(reportEquityValues.finalEquity)}
            />
            <SummaryCard label="Total Return" value={metrics.totalReturn} />
            <SummaryCard label="Win Rate" value={metrics.winRate} />
            <SummaryCard label="Max Drawdown" value={metrics.maxDrawdown} />
            <SummaryCard label="Total Trades" value={metrics.totalTrades} />
          </div>
        </div>

        <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-400">
            Equity Curve
          </p>

          <div className="mt-6 rounded-xl border border-slate-800 bg-slate-950 p-5">
            <div className="grid h-48 grid-cols-2 items-end gap-6 sm:grid-cols-3 lg:grid-cols-6">
              {equityCurve.map((point) => (
                <div
                  key={point.label}
                  className="flex h-full flex-col justify-end"
                >
                  <div className="flex h-full items-end">
                    <div
                      className="w-full rounded-t-lg bg-blue-500 shadow-lg shadow-blue-500/20"
                      style={{ height: `${point.height}%` }}
                    />
                  </div>
                  <div className="mt-2 text-center text-xs text-slate-500">
                    {point.label}
                  </div>
                </div>
              ))}
            </div>

            <p className="mt-4 text-sm text-slate-500">
              Sample equity curve generated from placeholder Results data.
            </p>
          </div>
        </div>

        <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-400">
            Trade Records Summary
          </p>

          <div className="mt-6 overflow-x-auto">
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
                {tradeRecords.map((record) => (
                  <tr key={`${record.date}-${record.action}`} className="text-sm text-slate-200">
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

        <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-400">
            Export Report
          </p>
          <p className="mt-4 text-sm leading-6 text-slate-400">
            Download the current demo report as a CSV file.
          </p>
          <p className="mt-3 text-xs leading-5 text-slate-500">
            Prepared report: {reportTitle}
          </p>

          <button
            type="button"
            onClick={handleDownloadCsv}
            className="mt-6 rounded-xl bg-blue-500 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-600"
          >
            Download CSV Report
          </button>

          {exportMessage ? (
            <p
              className={`mt-3 text-sm leading-6 ${
                exportIsError ? "text-rose-300" : "text-emerald-300"
              }`}
            >
              {exportMessage}
            </p>
          ) : isExportPlaceholderShown ? (
            <p className="mt-3 text-sm leading-6 text-emerald-300">
              Report export is a placeholder. PDF/CSV download will be added in a
              future version.
            </p>
          ) : null}
        </div>

        <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-400">
                Backtest History
              </p>
              <p className="mt-3 text-sm text-slate-400">
                Review saved backtest results from local browser storage.
              </p>
            </div>

            {displayHistory.length > 0 ? (
              <button
                type="button"
                onClick={handleClearBacktestHistory}
                className="inline-flex rounded-xl border border-slate-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                Clear Backtest History
              </button>
            ) : null}
          </div>

          {displayHistory.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-slate-800 bg-slate-950 p-6">
              <p className="text-sm text-slate-300">
                No backtest history yet. Run a backtest to save your first result.
              </p>
              <Link
                href="/backtest"
                className="mt-4 inline-flex rounded-xl bg-blue-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-600"
              >
                Run Backtest
              </Link>
            </div>
          ) : (
            <div className="mt-6 grid gap-4">
              {displayHistory.map((record) => {
                const historyResultsHref = buildHistoryUrl(
                  "/results",
                  record.symbol,
                  record.mode,
                  record.milestone
                );
                const historyBacktestHref = buildHistoryUrl(
                  "/backtest",
                  record.symbol,
                  record.mode,
                  record.milestone
                );
                const recordEquityValues = resolveEquityValues(
                  record,
                  record.totalReturn
                );

                return (
                  <div
                    key={record.id}
                    className="rounded-2xl border border-slate-800 bg-slate-950 p-6"
                  >
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                      <div className="space-y-3">
                        <div>
                          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-400">
                            {record.strategyType}
                          </p>
                          <p className="mt-2 text-lg font-semibold text-white">
                            {record.symbol || "No stock selected"}
                          </p>
                        </div>

                        <div className="grid gap-2 text-sm text-slate-400">
                          <p>Strategy Type: {record.strategyType}</p>
                          <p>Mode: {getResultsModeLabel(record.mode)}</p>
                          <p>
                            Market Cap Milestone:{" "}
                            {record.milestone ?? "Not selected"}
                          </p>
                          <p>
                            Starting Equity:{" "}
                            {formatEquityCurrency(recordEquityValues.startingEquity)}
                          </p>
                          <p>
                            Final Equity:{" "}
                            {formatEquityCurrency(recordEquityValues.finalEquity)}
                          </p>
                          <p>Total Return: {formatPercent(record.totalReturn)}</p>
                          <p>Win Rate: {formatRate(record.winRate)}</p>
                          <p>Max Drawdown: {formatPercent(record.maxDrawdown)}</p>
                          <p>Total Trades: {record.totalTrades}</p>
                          <p>Created: {formatHistoryDate(record.createdAt)}</p>
                        </div>
                      </div>

                      <div className="flex flex-col gap-3">
                        <Link
                          href={historyResultsHref}
                          className="inline-flex rounded-xl border border-slate-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
                        >
                          View Report
                        </Link>
                        <Link
                          href={historyBacktestHref}
                          className="inline-flex rounded-xl bg-blue-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-600"
                        >
                          Run Again
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDeleteHistoryRecord(record.id)}
                          className="inline-flex rounded-xl border border-rose-500/40 px-4 py-2 text-sm font-semibold text-rose-300 transition hover:bg-rose-500/10"
                        >
                          Delete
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

function SummaryCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950 p-5">
      <p className="text-xs uppercase tracking-[0.18em] text-blue-400">{label}</p>
      <p className="mt-2 text-sm leading-6 text-slate-200">{value}</p>
    </div>
  );
}

function getResultsModeLabel(mode: string | null) {
  if (mode === "buy-hold") {
    return "Buy and Hold Demo";
  }

  if (mode === "moving-average") {
    return "Moving Average Demo";
  }

  if (mode === "rsi") {
    return "RSI Demo";
  }

  return "Market Cap Breakout Demo";
}

function getTradeRecords(mode: string | null, milestone: string) {
  if (mode === "market-cap-breakout") {
    const milestoneLabel = milestone === "Not selected" ? "selected milestone" : milestone;

    return [
      {
        date: "2024-04-01",
        action: "Buy",
        price: "$112.00",
        reason: `Market cap first broke above selected milestone: ${milestoneLabel}`,
      },
      {
        date: "2024-12-01",
        action: "Sell",
        price: "$124.00",
        reason: "Sample exit at end of sample period",
      },
    ];
  }

  if (mode === "rsi") {
    return [
      {
        date: "2024-03-01",
        action: "Buy",
        price: "$104.00",
        reason: "RSI fell below 30",
      },
      {
        date: "2024-09-01",
        action: "Sell",
        price: "$118.00",
        reason: "RSI rose above 70",
      },
    ];
  }

  if (mode === "moving-average") {
    return [
      {
        date: "2024-02-01",
        action: "Buy",
        price: "$106.00",
        reason: "Close moved above 3-period moving average",
      },
      {
        date: "2024-08-01",
        action: "Sell",
        price: "$114.00",
        reason: "Close moved below 3-period moving average",
      },
    ];
  }

  return [
    {
      date: "2024-01-01",
      action: "Buy",
      price: "$100.00",
      reason: "Sample buy-and-hold entry",
    },
    {
      date: "2024-12-01",
      action: "Sell",
      price: "$124.00",
      reason: "Sample exit at end of sample period",
    },
  ];
}

function getResultsMetrics(mode: string | null) {
  if (mode === "rsi") {
    return {
      totalReturn: "+12.50%",
      winRate: "66.67%",
      maxDrawdown: "-6.20%",
      totalTrades: "3",
    };
  }

  if (mode === "moving-average") {
    return {
      totalReturn: "+18.40%",
      winRate: "75.00%",
      maxDrawdown: "-7.10%",
      totalTrades: "4",
    };
  }

  return {
    totalReturn: "+24.00%",
    winRate: "100.00%",
    maxDrawdown: "-8.50%",
    totalTrades: "2",
  };
}

function getResultsEquityCurve(mode: string | null) {
  const values =
    mode === "market-cap-breakout"
      ? [10000, 10400, 11200, 10800, 11600, 12400]
      : mode === "rsi"
        ? [10000, 9800, 10500, 10200, 11000, 11250]
        : mode === "moving-average"
          ? [10000, 10300, 10700, 10600, 11400, 11840]
          : [10000, 10200, 10600, 11100, 11700, 12400];

  const labels = ["Jan", "Feb", "Apr", "Jun", "Sep", "Dec"];
  const maxValue = Math.max(...values);

  return values.map((value, index) => ({
    label: labels[index] ?? String(index + 1),
    height: maxValue > 0 ? (value / maxValue) * 100 : 0,
  }));
}

function formatPercent(value: number) {
  const formatted = value.toFixed(1);
  return `${value > 0 ? "+" : ""}${formatted}%`;
}

function formatRate(value: number) {
  return `${value.toFixed(1)}%`;
}

function formatEquityCurrency(value: number | null) {
  if (!Number.isFinite(value ?? Number.NaN)) {
    return "Not available";
  }

  return `$${Math.round(value as number).toLocaleString("en-US")}`;
}

function parsePercentValue(value: string) {
  const normalizedValue = value.replace("%", "").replace("+", "");
  const parsedValue = Number(normalizedValue);
  return Number.isFinite(parsedValue) ? parsedValue : null;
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
  mode: string | null,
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

function resolveEquityValues(
  record: BacktestHistoryEntry | null,
  totalReturnPercent: number | null
) {
  const startingEquity =
    record?.startingEquity ??
    record?.initialCapital ??
    10000;

  const finalEquity = (() => {
    if (record?.finalEquity !== undefined) {
      return record.finalEquity;
    }

    if (Number.isFinite(totalReturnPercent ?? Number.NaN)) {
      return startingEquity * (1 + (totalReturnPercent as number) / 100);
    }

    return null;
  })();

  return {
    startingEquity,
    finalEquity,
  };
}

function buildHistoryUrl(
  basePath: "/results" | "/backtest",
  symbol: string,
  mode: string,
  milestone: string | null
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

function formatHistoryDate(createdAt: string) {
  const date = new Date(createdAt);

  if (Number.isNaN(date.getTime())) {
    return createdAt;
  }

  return date.toLocaleString();
}

function buildCsvFilename(symbol: string, mode: string | null) {
  const safeSymbol = sanitizeFilenamePart(symbol || "AAPL");
  const safeMode = sanitizeFilenamePart(mode || "market-cap-breakout");
  return `quantlab-${safeSymbol}-${safeMode}-report.csv`;
}

function buildCsvReport({
  reportTitle,
  selectedSymbol,
  selectedMode,
  selectedMilestone,
  startingEquity,
  finalEquity,
  metrics,
  tradeRecords,
}: {
  reportTitle: string;
  selectedSymbol: string;
  selectedMode: string;
  selectedMilestone: string;
  startingEquity: number | null;
  finalEquity: number | null;
  metrics: {
    totalReturn: string;
    winRate: string;
    maxDrawdown: string;
    totalTrades: string;
  };
  tradeRecords: Array<{
    date: string;
    action: string;
    price: string;
    reason: string;
  }>;
}) {
  const lines = [
    ["Field", "Value"],
    ["Report title", reportTitle],
    ["Stock symbol", selectedSymbol],
    ["Strategy", selectedMode],
    ["Mode", selectedMode],
    ["Market cap milestone", selectedMilestone],
    ["Starting equity", formatEquityCurrency(startingEquity)],
    ["Final equity", formatEquityCurrency(finalEquity)],
    ["Total return", metrics.totalReturn],
    ["Win rate", metrics.winRate],
    ["Max drawdown", metrics.maxDrawdown],
    ["Total trades", metrics.totalTrades],
    [],
    ["Trade Date", "Action", "Price", "Reason"],
    ...tradeRecords.map((record) => [
      record.date,
      record.action,
      record.price,
      record.reason,
    ]),
  ];

  return lines
    .map((row) => row.map((value) => escapeCsvCell(value ?? "")).join(","))
    .join("\n");
}

function sanitizeFilenamePart(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function escapeCsvCell(value: string) {
  const safeValue = value.replace(/"/g, '""');
  return `"${safeValue}"`;
}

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
  finalEquity?: number | null;
  createdAt: string;
};
