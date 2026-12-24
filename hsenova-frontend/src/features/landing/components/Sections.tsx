import Link from "next/link";
import { ArrowRight, Fingerprint, History, KeyRound, LockKeyhole, ChevronDown } from "lucide-react";
import { FAQ, MODULES, ROLES, STATS, STEPS } from "../content";

function SectionTitle({ eyebrow, title, description }: { eyebrow: string; title: React.ReactNode; description?: string }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className="font-secondary text-sm font-semibold uppercase tracking-[0.2em] text-primary">{eyebrow}</p>
      <h2 className="mt-3 font-primary text-3xl font-bold text-white sm:text-4xl">{title}</h2>
      {description && <p className="mt-4 font-secondary text-base text-grey">{description}</p>}
    </div>
  );
}

export function StatsBand() {
  return (
    <section aria-label="Key figures" className="px-6">
      <div className="mx-auto grid max-w-5xl grid-cols-1 divide-y divide-white/10 rounded-2xl border border-primary bg-[#282828] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {STATS.map((stat) => (
          <div key={stat.label} className="flex flex-col items-center py-7">
            <p className="font-primary text-3xl font-bold text-primary">{stat.value}</p>
            <p className="mt-1 font-secondary text-base text-grey">{stat.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Features() {
  return (
    <section id="features" className="scroll-mt-24 px-6 py-24">
      <SectionTitle
        eyebrow="Features"
        title={
          <>
            Every HSE process, <span className="bg-linear-gradient bg-clip-text text-transparent">one platform</span>
          </>
        }
        description="Replace spreadsheets, paper forms and scattered emails with connected modules your whole team can use."
      />
      <div className="mx-auto mt-14 grid max-w-7xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {MODULES.map(({ icon: Icon, title, description }) => (
          <article
            key={title}
            className="group rounded-2xl border border-primary/40 bg-[#17181C] p-7 transition-colors hover:border-primary"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#47250F]">
              <Icon size={24} className="text-primary" />
            </span>
            <h3 className="mt-5 font-primary text-lg font-bold text-white">{title}</h3>
            <p className="mt-2 font-secondary text-sm leading-relaxed text-grey">{description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-24 border-y border-white/10 bg-[#0C1824] px-6 py-24">
      <SectionTitle eyebrow="How it works" title="Up and running in three steps" />
      <ol className="mx-auto mt-14 grid max-w-6xl gap-8 md:grid-cols-3">
        {STEPS.map((step, i) => (
          <li key={step.title} className="relative rounded-2xl border border-primary/40 bg-[#09131D] p-7">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-linear-gradient font-primary text-lg font-bold text-[#09131D]">
              {i + 1}
            </span>
            <h3 className="mt-5 font-primary text-lg font-bold text-white">{step.title}</h3>
            <p className="mt-2 font-secondary text-sm leading-relaxed text-grey">{step.description}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Roles() {
  return (
    <section id="roles" className="scroll-mt-24 px-6 py-24">
      <div className="mx-auto grid max-w-7xl items-start gap-14 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <p className="font-secondary text-sm font-semibold uppercase tracking-[0.2em] text-primary">Roles</p>
          <h2 className="mt-3 font-primary text-3xl font-bold text-white sm:text-4xl">
            The right tools for every person on site
          </h2>
          <p className="mt-4 font-secondary text-base text-grey">
            Each role gets its own space and only what it needs. Need something specific? Create custom roles and choose
            exactly what they can create, edit, delete or view.
          </p>
          <ul className="mt-8 flex flex-col gap-4 font-secondary text-sm text-white">
            {[
              { icon: KeyRound, text: "Roles & permission matrix per module" },
              { icon: LockKeyhole, text: "Isolated workspace for each company" },
              { icon: History, text: "Activity log of every administrative action" },
              { icon: Fingerprint, text: "Secure invitations with single-use links" },
            ].map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3">
                <Icon size={20} className="shrink-0 text-primary" />
                {text}
              </li>
            ))}
          </ul>
        </div>

        <ul className="grid gap-4 sm:grid-cols-2">
          {ROLES.map((role, i) => (
            <li
              key={role.name}
              className={`rounded-2xl border p-6 ${
                i === 0 ? "border-primary bg-primary text-white sm:col-span-2" : "border-primary/40 bg-[#17181C]"
              }`}
            >
              <h3 className="font-primary text-base font-bold text-white">{role.name}</h3>
              <p className={`mt-2 font-secondary text-sm ${i === 0 ? "text-white/90" : "text-grey"}`}>{role.description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function CtaBand() {
  return (
    <section className="px-6">
      <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl bg-linear-gradient px-8 py-16 text-center sm:px-16">
        <div aria-hidden className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/15 blur-2xl" />
        <h2 className="relative font-primary text-3xl font-bold text-[#09131D] sm:text-4xl">
          Make safety everyone&apos;s daily habit.
        </h2>
        <p className="relative mx-auto mt-4 max-w-xl font-secondary text-base text-[#09131D]/80">
          Create your workspace, invite your team and report your first incident today.
        </p>
        <Link
          href="/register"
          className="relative mt-8 inline-flex h-[52px] items-center gap-3 rounded-lg bg-[#09131D] px-8 font-secondary text-base font-semibold text-white transition-colors hover:bg-[#13202d]"
        >
          Get started
          <ArrowRight size={20} />
        </Link>
      </div>
    </section>
  );
}

export function Faq() {
  return (
    <section id="faq" className="scroll-mt-24 px-6 py-24">
      <SectionTitle eyebrow="FAQ" title="Frequently asked questions" />
      <div className="mx-auto mt-12 max-w-3xl">
        {FAQ.map((item) => (
          <details key={item.question} className="group border-b border-white/15 py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-primary text-base font-semibold text-white [&::-webkit-details-marker]:hidden">
              {item.question}
              <ChevronDown size={20} className="shrink-0 text-primary transition-transform group-open:rotate-180" />
            </summary>
            <p className="mt-3 font-secondary text-sm leading-relaxed text-grey">{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
