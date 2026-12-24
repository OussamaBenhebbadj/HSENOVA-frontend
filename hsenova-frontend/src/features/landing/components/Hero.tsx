import Link from "next/link";
import { ArrowRight } from "lucide-react";
import DashboardPreview from "./DashboardPreview";

const STANDARDS = ["ISO 45001", "ISO 14001", "ISO 9001", "OSHA"];

export default function Hero() {
  return (
    <section className="relative overflow-hidden">
      {/* Halo décoratif */}
      <div aria-hidden className="pointer-events-none absolute -top-40 left-1/2 h-[480px] w-[900px] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-6 pb-20 pt-16 lg:grid-cols-[1.05fr_1fr] lg:pb-28 lg:pt-24">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-[#47250F]/60 px-4 py-1.5 font-secondary text-xs font-medium text-primary">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            Health, Safety & Environment platform
          </span>

          <h1 className="mt-6 font-primary text-5xl font-bold leading-[1.08] text-white sm:text-6xl">
            <span className="bg-linear-gradient bg-clip-text text-transparent">Protect</span> what
            <br />
            matters most<span className="text-primary">.</span>
          </h1>

          <p className="mt-6 max-w-xl font-secondary text-lg leading-relaxed text-grey">
            HSENova centralizes your safety operations, from incident detection to corrective action. One workspace for
            your sites, your teams and your compliance.
          </p>

          <div className="mt-9 flex flex-wrap gap-4">
            <Link
              href="/register"
              className="inline-flex h-[52px] items-center gap-3 rounded-lg bg-primary px-7 font-secondary text-base font-semibold text-white transition-colors hover:bg-[#ff8a26]"
            >
              Create your workspace
              <ArrowRight size={20} />
            </Link>
            <Link
              href="/login"
              className="inline-flex h-[52px] items-center rounded-lg border border-white/60 px-7 font-secondary text-base font-semibold text-white transition-colors hover:bg-white/5"
            >
              Sign in
            </Link>
          </div>

          <ul className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 font-secondary text-sm text-grey" aria-label="Supported standards">
            <li className="text-white/60">Built for</li>
            {STANDARDS.map((s) => (
              <li key={s} className="rounded-md border border-white/15 px-3 py-1 text-white">
                {s}
              </li>
            ))}
          </ul>
        </div>

        <DashboardPreview />
      </div>
    </section>
  );
}
