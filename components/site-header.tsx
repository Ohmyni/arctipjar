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
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-sm font-bold text-accent-ink">
        A
      </span>
      <span className="text-base font-semibold tracking-tight">
        ArcTipJar
      </span>
    </Link>
  );
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-ink/85 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-3.5">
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
        <div className="flex items-center gap-3">
          <AddArcNetworkButton />
          <ConnectWalletButton />
        </div>
      </nav>
    </header>
  );
}
