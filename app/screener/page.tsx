"use client";

import { useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";

const sampleResults = [
  {
    symbol: "AAPL",
    company: "Apple",
    marketCap: "3T+",
    signal: "Mega-cap momentum",
  },
  {
    symbol: "NVDA",
    company: "Nvidia",
    marketCap: "2T+",
    signal: "AI leader near milestone breakout",
  },
  {
    symbol: "MSFT",
    company: "Microsoft",
    marketCap: "3T+",
    signal: "Stable mega-cap compounder",
  },
  {
    symbol: "TSLA",
    company: "Tesla",
    marketCap: "500B+",
    signal: "High-volatility market-cap watchlist",
  },
];

export default function ScreenerPage() {
  const [showResults, setShowResults] = useState(false);

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      <section className="mx-auto max-w-6xl px-6 py-12">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-400">
            Stock Screener
          </p>
          <h1 className="mt-4 text-4xl font-bold">Stock Screener</h1>
          <p className="mt-4 text-lg text-slate-400">
            Find stocks that match simple quantitative filters before building a
            strategy.
          </p>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="text-2xl font-semibold">Screener Filters</h2>

            <div className="mt-6 space-y-5">
              <FilterGroup label="Market">
                <select className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-blue-500">
                  <option>US Stocks</option>
                  <option>Hong Kong Stocks</option>
                  <option>China A-Shares</option>
                </select>
              </FilterGroup>

              <FilterGroup label="Market Cap">
                <select className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-blue-500">
                  <option>Any</option>
                  <option>Above 100B</option>
                  <option>Above 500B</option>
                  <option>Above 1T</option>
                  <option>Custom Coming Soon</option>
                </select>
              </FilterGroup>

              <FilterGroup label="Price Performance">
                <select className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-blue-500">
                  <option>Any</option>
                  <option>Up over 5% in 1 month</option>
                  <option>Up over 10% in 3 months</option>
                  <option>Near 52-week high Coming Soon</option>
                </select>
              </FilterGroup>

              <FilterGroup label="Valuation">
                <select className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-blue-500">
                  <option>Any</option>
                  <option>Low P/E Coming Soon</option>
                  <option>High revenue growth Coming Soon</option>
                  <option>High ROE Coming Soon</option>
                </select>
              </FilterGroup>

              <FilterGroup label="Breakout Signal">
                <select className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-blue-500">
                  <option>Any</option>
                  <option>Near 100B Breakout</option>
                  <option>Near 500B Breakout</option>
                  <option>Near 1T Breakout</option>
                  <option>Already Broke 100B</option>
                </select>
              </FilterGroup>

              <button
                onClick={() => setShowResults(true)}
                className="rounded-xl bg-blue-500 px-6 py-3 font-semibold text-white hover:bg-blue-600"
              >
                Run Sample Screen
              </button>

              <Link
                href="/builder"
                className="inline-flex rounded-xl border border-slate-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                Open Builder without stock
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="text-2xl font-semibold">Sample Results</h2>

            {!showResults ? (
              <p className="mt-6 rounded-xl border border-slate-800 bg-slate-950 p-5 text-sm text-slate-400">
                Select your filters and click “Run Sample Screen” to view sample
                results.
              </p>
            ) : (
              <div className="mt-6 overflow-x-auto">
                <table className="min-w-full border-separate border-spacing-0 text-left">
                  <thead>
                    <tr className="text-xs uppercase tracking-[0.18em] text-slate-500">
                      <th className="border-b border-slate-800 px-4 py-3 font-medium">
                        Symbol
                      </th>
                      <th className="border-b border-slate-800 px-4 py-3 font-medium">
                        Company
                      </th>
                      <th className="border-b border-slate-800 px-4 py-3 font-medium">
                        Market Cap
                      </th>
                      <th className="border-b border-slate-800 px-4 py-3 font-medium">
                        Signal
                      </th>
                      <th className="border-b border-slate-800 px-4 py-3 font-medium">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {sampleResults.map((row) => (
                      <tr key={row.symbol} className="text-sm text-slate-200">
                        <td className="border-b border-slate-800 px-4 py-4 font-semibold text-white">
                          {row.symbol}
                        </td>
                        <td className="border-b border-slate-800 px-4 py-4">
                          {row.company}
                        </td>
                        <td className="border-b border-slate-800 px-4 py-4">
                          {row.marketCap}
                        </td>
                        <td className="border-b border-slate-800 px-4 py-4 text-slate-300">
                          {row.signal}
                        </td>
                        <td className="border-b border-slate-800 px-4 py-4">
                          <Link
                            href={`/builder?symbol=${row.symbol}`}
                            className="inline-flex text-sm font-semibold text-blue-400 transition hover:text-blue-300"
                          >
                            Use in Builder
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <p className="mt-4 text-xs text-slate-500">
              Strategy transfer is simulated through URL parameters. Saved
              strategies are not connected yet.
            </p>

            <p className="mt-5 text-sm text-slate-500">
              Real market-cap screening is not connected yet.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

function FilterGroup({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-2">
      <label className="block text-sm text-slate-300">{label}</label>
      {children}
    </section>
  );
}
