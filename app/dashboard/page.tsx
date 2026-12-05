"use client";

import { useCallback, useState } from "react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { DashboardEvents } from "./dashboard-events";

export default function DashboardPage() {
  // The scope label renders the range the latest scan actually
  // covered, reported up by DashboardEvents. Until the first scan
  // lands it stays generic rather than promising a fixed window.
  const [scannedBlocksLabel, setScannedBlocksLabel] = useState<
    string | null
  >(null);
  const handleScannedBlocksLabel = useCallback((label: string) => {
    setScannedBlocksLabel(label);
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-ink text-slate-100">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-10 sm:px-6 lg:py-14">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
            Activity
          </h1>
          <p className="text-sm text-slate-500">
            {scannedBlocksLabel
              ? `All jars · last ${scannedBlocksLabel} blocks`
              : "All jars · recent blocks"}
          </p>
        </div>

        <DashboardEvents onScannedBlocksLabel={handleScannedBlocksLabel} />
      </main>
      <SiteFooter />
    </div>
  );
}
