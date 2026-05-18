import Link from "next/link";
import Navbar from "@/components/Navbar";

const currentDemoFeatures = [
  "Stock Screener with sample results",
  "No-code Strategy Builder",
  "Buy and sell condition selection",
  "Market Cap Breakout settings",
  "Demo Backtest modes",
  "Results Dashboard",
  "URL-based strategy flow simulation",
];

const currentLimitations = [
  "Live market data is not connected yet",
  "Saved strategies are not connected yet",
  "Real market-cap screening is not connected yet",
  "PDF/CSV export is not connected yet",
  "User accounts and database are not connected yet",
];

const futureRoadmap = [
  "Real stock data API integration",
  "Saved strategy library",
  "Real historical backtesting engine",
  "Market-cap breakout detection",
  "Exportable PDF/CSV reports",
  "User accounts and saved backtest history",
];

const actions = [
  { href: "/screener", label: "Open Screener" },
  { href: "/builder", label: "Build Strategy" },
  { href: "/backtest", label: "Run Backtest" },
  { href: "/results", label: "View Results" },
];

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      <section className="mx-auto max-w-6xl px-6 py-12">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-400">
            About
          </p>
          <h1 className="mt-4 text-4xl font-bold">About QuantLab</h1>
          <p className="mt-4 text-lg leading-8 text-slate-300">
            QuantLab is a no-code stock strategy backtesting prototype for retail
            traders. It helps users explore stocks, build strategy rules, run demo
            backtests, and review sample reports without writing code.
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <InfoCard title="Current Demo Features">
            <ul className="grid gap-3 text-sm leading-6 text-slate-300">
              {currentDemoFeatures.map((feature) => (
                <li
                  key={feature}
                  className="rounded-xl border border-slate-800 bg-slate-950 px-4 py-3"
                >
                  {feature}
                </li>
              ))}
            </ul>
          </InfoCard>

          <InfoCard title="Core User Flow">
            <div className="rounded-xl border border-slate-800 bg-slate-950 px-4 py-6 text-center">
              <p className="text-sm uppercase tracking-[0.18em] text-blue-400">
                Screener
              </p>
              <p className="mt-3 text-2xl font-bold text-white">→</p>
              <p className="mt-3 text-sm uppercase tracking-[0.18em] text-blue-400">
                Builder
              </p>
              <p className="mt-3 text-2xl font-bold text-white">→</p>
              <p className="mt-3 text-sm uppercase tracking-[0.18em] text-blue-400">
                Backtest
              </p>
              <p className="mt-3 text-2xl font-bold text-white">→</p>
              <p className="mt-3 text-sm uppercase tracking-[0.18em] text-blue-400">
                Results
              </p>
            </div>
          </InfoCard>

          <InfoCard title="Market Cap Breakout Module">
            <p className="text-sm leading-7 text-slate-300">
              This module is designed to test strategies based on major market-cap
              milestones such as 100B, 500B, 1T, and 2T. The current version uses
              frontend placeholder data only.
            </p>
          </InfoCard>

          <InfoCard title="Current Limitations">
            <ul className="grid gap-3 text-sm leading-6 text-slate-300">
              {currentLimitations.map((item) => (
                <li
                  key={item}
                  className="rounded-xl border border-slate-800 bg-slate-950 px-4 py-3"
                >
                  {item}
                </li>
              ))}
            </ul>
          </InfoCard>

          <InfoCard title="Future Roadmap">
            <ul className="grid gap-3 text-sm leading-6 text-slate-300">
              {futureRoadmap.map((item) => (
                <li
                  key={item}
                  className="rounded-xl border border-slate-800 bg-slate-950 px-4 py-3"
                >
                  {item}
                </li>
              ))}
            </ul>
          </InfoCard>

          <InfoCard title="Educational Disclaimer">
            <p className="text-sm leading-7 text-slate-300">
              QuantLab is for educational and research purposes only. It is not
              financial advice.
            </p>
          </InfoCard>
        </div>

        <div className="mt-10 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-400">
            Quick Actions
          </p>

          <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:flex-wrap">
            {actions.map((action) => (
              <Link
                key={action.href}
                href={action.href}
                className="rounded-xl border border-slate-700 px-6 py-3 text-center text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                {action.label}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

function InfoCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-400">
        {title}
      </p>
      <div className="mt-5">{children}</div>
    </div>
  );
}
