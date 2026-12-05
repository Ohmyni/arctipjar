import Link from "next/link";
import { AddArcNetworkButton } from "@/components/add-arc-network-button";
import { ConnectWalletButton } from "@/components/connect-wallet-button";

const navLinks = [
  { label: "Create", href: "/create" },
  { label: "Demo jar", href: "/arc" },
  { label: "Dashboard", href: "/dashboard" },
];

export function Wordmark() {
  return (
    <Link href="/" className="flex items-center gap-2.5">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-base font-bold text-accent-ink shadow-panel">
        A
      </span>
      <span className="text-[17px] font-semibold tracking-tight">
        ArcTipJar
      </span>
    </Link>
  );
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-ink/85 backdrop-blur">
      <nav className="mx-auto max-w-6xl px-5 sm:px-6">
        <div className="flex items-center justify-between gap-3 py-3">
          <Wordmark />
          <div className="hidden items-center gap-7 text-sm font-medium text-slate-300 md:flex">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="transition hover:text-accent-hover"
              >
                {link.label}
              </Link>
            ))}
          </div>
          <div className="flex items-center gap-2.5">
            <AddArcNetworkButton />
            <ConnectWalletButton />
          </div>
        </div>
        <div className="flex items-center gap-6 pb-3 text-sm font-medium text-slate-300 md:hidden">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="transition hover:text-accent-hover"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  );
}
