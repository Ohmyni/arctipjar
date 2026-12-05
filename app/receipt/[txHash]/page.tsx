import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import {
  cardClass,
  Eyebrow,
  primaryButtonClass,
  secondaryButtonClass,
  wellClass,
} from "@/components/ui";
import { ARC_EXPLORER_URL, ARCTIPJAR_CONTRACT_ADDRESS } from "@/lib/contracts";
import { ReceiptStatus } from "./receipt-status";

type ReceiptPageProps = {
  params: Promise<{
    txHash: string;
  }>;
};

function ReceiptRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`${wellClass} mt-3 px-4 py-3.5`}>
      <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
        {label}
      </p>
      <div className="mt-1.5">{children}</div>
    </div>
  );
}

export default async function ReceiptPage({ params }: ReceiptPageProps) {
  const { txHash } = await params;
  const explorerUrl = `${ARC_EXPLORER_URL}/tx/${txHash}`;

  return (
    <div className="flex min-h-screen flex-col bg-ink text-slate-100">
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-10">
        <section className={`${cardClass} p-6 md:p-8`}>
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-6">
            <div>
              <Eyebrow>Tip receipt</Eyebrow>
              <h1 className="mt-2.5 text-3xl font-semibold tracking-tight">
                Transaction submitted
              </h1>
              <p className="mt-2.5 max-w-xl leading-7 text-slate-300">
                Your tip transaction was submitted on Arc Testnet. Its
                confirmation status is checked below, and ArcScan holds the
                full onchain record.
              </p>
            </div>
            <span className="rounded-full border border-line px-3 py-1 text-xs font-medium text-slate-300">
              Arc Testnet
            </span>
          </div>

          <ReceiptRow label="Transaction hash">
            <p className="break-all font-mono text-sm text-accent/90">
              {txHash}
            </p>
          </ReceiptRow>

          <ReceiptStatus txHash={txHash} />

          <ReceiptRow label="Network">
            <p className="font-semibold">Arc Testnet</p>
          </ReceiptRow>

          <ReceiptRow label="Contract">
            <p className="break-all font-mono text-sm text-accent/90">
              {ARCTIPJAR_CONTRACT_ADDRESS}
            </p>
          </ReceiptRow>

          <a
            href={explorerUrl}
            target="_blank"
            rel="noreferrer"
            className={`${primaryButtonClass} mt-6 block w-full`}
          >
            View on ArcScan
          </a>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <Link href="/arc" className={secondaryButtonClass}>
              Back to tip jar
            </Link>
            <Link href="/dashboard" className={secondaryButtonClass}>
              View dashboard
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
