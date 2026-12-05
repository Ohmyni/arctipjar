import { ARCTIPJAR_CONTRACT_ADDRESS, ARC_EXPLORER_URL } from "@/lib/contracts";
import { Wordmark } from "@/components/site-header";

const footerLinks = [
  { label: "GitHub", href: "https://github.com/Ohmyni/arctipjar" },
  {
    label: "Contract on ArcScan",
    href: `${ARC_EXPLORER_URL}/address/${ARCTIPJAR_CONTRACT_ADDRESS}`,
  },
  { label: "ArcScan", href: ARC_EXPLORER_URL },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-8 text-sm text-slate-400 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <Wordmark />
          <p>USDC tip jars on Arc Testnet.</p>
        </div>
        <div className="flex flex-wrap gap-5">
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
    </footer>
  );
}
