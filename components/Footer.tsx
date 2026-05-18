import Link from "next/link";

const links = [
  { href: "/", label: "Home" },
  { href: "/builder", label: "Builder" },
  { href: "/backtest", label: "Backtest" },
  { href: "/strategies", label: "Strategies" },
  { href: "/screener", label: "Screener" },
  { href: "/results", label: "Results" },
  { href: "/about", label: "About" },
];

export default function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-slate-950 text-slate-300">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-10 md:grid-cols-3 md:items-start">
        <div>
          <h2 className="text-lg font-semibold tracking-wide text-white">
            QuantLab
          </h2>
          <p className="mt-3 max-w-sm text-sm leading-6 text-slate-400">
            AI-powered no-code backtesting for retail stock traders.
          </p>
        </div>

        <nav aria-label="Footer" className="flex flex-col gap-3 text-sm">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="transition hover:text-white"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="space-y-3 text-sm leading-6">
          <p className="text-slate-400">
            For educational purposes only. Not financial advice.
          </p>
          <p className="text-slate-500">© 2026 QuantLab. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
