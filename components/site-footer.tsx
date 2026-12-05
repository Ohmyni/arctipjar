import { ARCTIPJAR_CONTRACT_ADDRESS, ARC_EXPLORER_URL } from "@/lib/contracts";
import { Wordmark } from "@/components/site-header";

const footerLinks = [
  { label: "GitHub", href: "https://github.com/Ohmyni/arctipjar" },
  {
    label: "Contract",
    href: `${ARC_EXPLORER_URL}/address/${ARCTIPJAR_CONTRACT_ADDRESS}`,
  },
  { label: "ArcScan", href: ARC_EXPLORER_URL },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto max-w-6xl px-5 py-10 sm:px-6">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <Wordmark />
          <div className="flex flex-wrap gap-5 text-sm">
            {footerLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noreferrer"
                className="font-medium text-slate-300 transition hover:text-accent-hover"
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>
        <p className="mt-6 text-xs leading-5 text-slate-500">
          Runs on Arc Testnet. Tips use testnet USDC, which has no
          real-world value.
        </p>
      </div>
    </footer>
  );
}
