import Link from "next/link";
import { Menu } from "lucide-react";
import { NAV_LINKS } from "../content";
import Logo from "./Logo";

/** Barre de navigation (menu mobile en <details> : aucun JavaScript nécessaire) */
export default function LandingNavbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-background/85 backdrop-blur">
      <nav className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-6 px-6" aria-label="Main">
        <Logo />

        <ul className="hidden items-center gap-8 font-secondary text-sm text-white/80 lg:flex">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <a href={link.href} className="transition-colors hover:text-primary">
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-3 sm:flex">
          <Link
            href="/login"
            className="rounded-lg px-4 py-2.5 font-secondary text-sm font-semibold text-white transition-colors hover:bg-white/5"
          >
            Sign in
          </Link>
          <Link
            href="/register"
            className="rounded-lg bg-primary px-5 py-2.5 font-secondary text-sm font-semibold text-white transition-colors hover:bg-[#ff8a26]"
          >
            Create workspace
          </Link>
        </div>

        <details className="group relative sm:hidden">
          <summary
            aria-label="Open menu"
            className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-lg border border-white/30 text-white [&::-webkit-details-marker]:hidden"
          >
            <Menu size={20} />
          </summary>
          <div className="absolute right-0 top-12 w-60 rounded-xl border border-primary/40 bg-[#17181C] p-3 shadow-2xl">
            {NAV_LINKS.map((link) => (
              <a key={link.href} href={link.href} className="block rounded-lg px-3 py-2 font-secondary text-sm text-white hover:bg-white/5">
                {link.label}
              </a>
            ))}
            <div className="mt-2 flex flex-col gap-2 border-t border-white/10 pt-3">
              <Link href="/login" className="rounded-lg px-3 py-2 text-center font-secondary text-sm font-semibold text-white hover:bg-white/5">
                Sign in
              </Link>
              <Link href="/register" className="rounded-lg bg-primary px-3 py-2 text-center font-secondary text-sm font-semibold text-white">
                Create workspace
              </Link>
            </div>
          </div>
        </details>
      </nav>
    </header>
  );
}
