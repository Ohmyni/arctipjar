import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import {
  AddressLink,
  focalCardClass,
  primaryButtonClass,
} from "@/components/ui";
import { ARC_EXPLORER_URL, ARCTIPJAR_CONTRACT_ADDRESS } from "@/lib/contracts";
import { ReceiptStatus } from "./receipt-status";

type ReceiptPageProps = {
  params: Promise<{
    txHash: string;
  }>;
};

export default async function ReceiptPage({ params }: ReceiptPageProps) {
  const { txHash } = await params;
  const explorerUrl = `${ARC_EXPLORER_URL}/tx/${txHash}`;

  return (
    <div className="flex min-h-screen flex-col bg-ink text-slate-100">
      <SiteHeader />
      <main className="mx-auto w-full max-w-2xl flex-1 px-5 py-10 sm:px-6 lg:py-14">
        <section className={`${focalCardClass} p-6 sm:p-8`}>
          <ReceiptStatus txHash={txHash} />

          <div className="mt-8 border-t border-line pt-6">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-slate-500">
              Transaction
            </p>
            <p className="mt-2 break-all font-mono text-sm leading-6 text-accent/90">
              {txHash}
            </p>
          </div>

          <dl className="mt-6 space-y-3.5 border-t border-line pt-6 text-sm">
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-slate-500">Network</dt>
              <dd className="font-medium">Arc Testnet</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-slate-500">Contract</dt>
              <dd>
                <AddressLink address={ARCTIPJAR_CONTRACT_ADDRESS} />
              </dd>
            </div>
          </dl>

          <a
            href={explorerUrl}
            target="_blank"
            rel="noreferrer"
            className={`${primaryButtonClass} mt-8 block w-full`}
          >
            View on ArcScan
          </a>
          <div className="mt-5 flex items-center justify-center gap-6 text-sm font-medium">
            <Link
              href="/arc"
              className="text-slate-300 transition hover:text-accent-hover"
            >
              Back to tip jar
            </Link>
            <Link
              href="/dashboard"
              className="text-slate-300 transition hover:text-accent-hover"
            >
              Dashboard
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
