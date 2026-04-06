import Link from "next/link";
import Image from "next/image";

export default function Home() {
  const metrics = [
    { label: "Funds Tracked", value: "2,500+" },
    { label: "Category Coverage", value: "40+" },
    { label: "Daily Data Refresh", value: "24h" },
    { label: "Investor Workflows", value: "SIP, SWP, Goals" },
  ];

  const capabilities = [
    {
      title: "Evidence-Based Research",
      description:
        "Break down risk, consistency, and historical performance with clean, decision-focused metrics.",
      icon: "/file.svg",
    },
    {
      title: "Smart Fund Comparison",
      description:
        "Compare funds side-by-side with clear deltas so you can shortlist winners faster.",
      icon: "/window.svg",
    },
    {
      title: "Watchlist Intelligence",
      description:
        "Track your shortlisted funds and revisit performance trends without searching again.",
      icon: "/vercel.svg",
    },
  ];

  const tools = [
    {
      title: "SIP Planner",
      description: "Forecast long-term wealth from monthly investing.",
      href: "/sip-calculator",
    },
    {
      title: "SWP Simulator",
      description: "Plan sustainable withdrawals with confidence.",
      href: "/swp",
    },
    {
      title: "Goal Calculator",
      description: "Map your target corpus to a realistic timeline.",
      href: "/goal-calculator",
    },
  ];

  return (
    <main className="min-h-screen px-4 sm:px-6 lg:px-10 pb-14">
      <div className="h-20 w-full" />

      <section className="max-w-7xl mx-auto mt-6 rounded-[2rem] border border-slate-200/80 bg-white/70 backdrop-blur-xl shadow-[0_30px_80px_rgba(15,23,42,0.12)] overflow-hidden">
        <div className="grid lg:grid-cols-[1.15fr_0.85fr] gap-8 px-6 sm:px-10 lg:px-12 py-12 sm:py-14">
          <div className="animate-slide-up">
            <div className="gm-chip">Built for disciplined investors</div>
            <h1 className="mt-5 text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 leading-[1.07]">
              Make every mutual fund decision with clarity.
            </h1>
            <p className="mt-5 text-base sm:text-lg text-slate-600 max-w-2xl">
              GrowMore gives you focused research, side-by-side comparison, and
              planning calculators in one streamlined investing workspace.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/mutual-funds"
                className="rounded-full bg-teal-700 hover:bg-teal-800 text-white px-6 py-3 text-sm sm:text-base font-bold shadow-lg"
              >
                Explore Mutual Funds
              </Link>
              <Link
                href="/compare-funds"
                className="rounded-full border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 px-6 py-3 text-sm sm:text-base font-bold"
              >
                Compare Funds
              </Link>
            </div>
          </div>

          <div className="animate-slide-up animate-delay-1">
            <div className="gm-card p-5 sm:p-6 h-full">
              <div className="text-xs font-bold uppercase tracking-[0.22em] text-slate-500">
                Investor Snapshot
              </div>
              <div className="mt-4 rounded-2xl border border-slate-200 bg-gradient-to-br from-teal-50 via-white to-amber-50 p-5">
                <p className="text-sm text-slate-500">Projected 10Y corpus</p>
                <p className="mt-1 text-3xl font-extrabold text-slate-900">Rs 27.4L</p>
                <p className="mt-1 text-sm font-semibold text-teal-700">+11.8% annualized scenario</p>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-xl border border-slate-200 bg-white p-3">
                  <p className="text-slate-500">Risk Profile</p>
                  <p className="mt-1 font-bold text-slate-800">Moderate</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-3">
                  <p className="text-slate-500">Diversification</p>
                  <p className="mt-1 font-bold text-slate-800">Balanced</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-3">
                  <p className="text-slate-500">SIP Discipline</p>
                  <p className="mt-1 font-bold text-slate-800">Monthly</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-3">
                  <p className="text-slate-500">Watchlist</p>
                  <p className="mt-1 font-bold text-slate-800">12 Funds</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 px-6 sm:px-10 lg:px-12 pb-10 animate-slide-up animate-delay-2">
          {metrics.map((metric) => (
            <div
              key={metric.label}
              className="rounded-2xl border border-slate-200 bg-white px-4 py-4"
            >
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                {metric.label}
              </p>
              <p className="mt-2 text-lg sm:text-xl font-extrabold text-slate-900">
                {metric.value}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto mt-10 grid grid-cols-1 lg:grid-cols-3 gap-5 animate-slide-up animate-delay-2">
        {capabilities.map((item) => (
          <article
            key={item.title}
            className="gm-card p-6 hover:-translate-y-1 hover:shadow-[0_24px_48px_rgba(15,23,42,0.16)]"
          >
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 border border-teal-100">
              <Image src={item.icon} alt={item.title} width={24} height={24} />
            </div>
            <h2 className="mt-4 text-xl font-bold text-slate-900">{item.title}</h2>
            <p className="mt-2 text-sm text-slate-600">{item.description}</p>
          </article>
        ))}
      </section>

      <section className="max-w-7xl mx-auto mt-8 rounded-3xl border border-slate-200 bg-gradient-to-br from-slate-900 via-slate-800 to-teal-900 p-6 sm:p-8 lg:p-10 text-white animate-fade-in">
        <div className="flex flex-col lg:flex-row gap-8 items-start lg:items-center justify-between">
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-[0.22em] text-teal-200 font-bold">Planner Suite</p>
            <h3 className="mt-3 text-3xl sm:text-4xl font-extrabold leading-tight">
              Plan wealth creation and withdrawals with confidence.
            </h3>
          </div>
          <Link
            href="/sip-calculator"
            className="rounded-full bg-amber-500 hover:bg-amber-400 text-slate-900 px-6 py-3 font-bold text-sm sm:text-base"
          >
            Open Calculators
          </Link>
        </div>

        <div className="mt-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {tools.map((tool) => (
            <Link
              key={tool.title}
              href={tool.href}
              className="rounded-2xl border border-white/20 bg-white/10 p-5 hover:bg-white/15"
            >
              <p className="text-lg font-bold">{tool.title}</p>
              <p className="mt-1 text-sm text-slate-200">{tool.description}</p>
            </Link>
          ))}
        </div>
      </section>

      <footer className="mt-14 text-slate-600 text-sm text-center w-full">
        &copy; {new Date().getFullYear()} GrowMore. All rights reserved.
      </footer>
    </main>
  );
}
