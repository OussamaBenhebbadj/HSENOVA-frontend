import Link from "next/link";
import { NAV_LINKS } from "../content";
import Logo from "./Logo";

export default function LandingFooter() {
  return (
    <footer className="mt-24 border-t border-white/10 px-6 py-12">
      <div className="mx-auto flex max-w-7xl flex-col gap-10 md:flex-row md:items-start md:justify-between">
        <div className="max-w-sm">
          <Logo />
          <p className="mt-4 font-secondary text-sm text-grey">
            Safety management platform for industrial sites and companies.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-12 font-secondary text-sm">
          <div>
            <p className="font-semibold text-white">Product</p>
            <ul className="mt-4 flex flex-col gap-3 text-grey">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="hover:text-primary">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="font-semibold text-white">Account</p>
            <ul className="mt-4 flex flex-col gap-3 text-grey">
              <li>
                <Link href="/login" className="hover:text-primary">
                  Sign in
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-primary">
                  Create workspace
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>
      <p className="mx-auto mt-12 max-w-7xl border-t border-white/10 pt-6 font-secondary text-xs text-grey">
        © {new Date().getFullYear()} HSENova. All rights reserved.
      </p>
    </footer>
  );
}
