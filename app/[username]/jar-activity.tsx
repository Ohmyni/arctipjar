"use client";

import { useEffect, useState } from "react";
import type { Address } from "viem";
import { Stat, TipFeedRow } from "@/components/ui";
import { formatUsdc } from "@/lib/format";
import { fetchTipEvents, type TipEvent } from "@/lib/tips";

const JAR_REFRESH_INTERVAL_MS = 20000;
const RECENT_TIPS_SHOWN = 5;

export function JarActivity({
  recipientWallet,
}: {
  recipientWallet: Address;
}) {
  const [events, setEvents] = useState<TipEvent[]>([]);
  const [scannedBlocksLabel, setScannedBlocksLabel] = useState<
    string | null
  >(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let isMounted = true;
    let isFirstLoad = true;

    async function loadEvents() {
      try {
        const result = await fetchTipEvents({ creator: recipientWallet });

        if (!isMounted) return;

        setHasError(false);
        setEvents(result.events);
        setScannedBlocksLabel(result.scannedBlocksLabel);
      } catch (caughtError) {
        if (!isMounted) return;

        console.error(caughtError);
        if (isFirstLoad) {
          setHasError(true);
        }
      } finally {
        if (isMounted && isFirstLoad) {
          setIsLoading(false);
          isFirstLoad = false;
        }
      }
    }

    loadEvents();
    // TipSent events can lag a few moments behind a confirmed
    // transaction, so refresh quietly like the dashboard does.
    const intervalId = setInterval(loadEvents, JAR_REFRESH_INTERVAL_MS);

    return () => {
      isMounted = false;
      clearInterval(intervalId);
    };
  }, [recipientWallet]);

  const totalReceived = events.reduce(
    (total, event) => total + event.amount,
    BigInt(0),
  );
  const supporterCount = new Set(
    events.map((event) => event.sender.toLowerCase()),
  ).size;

  return (
    <section>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-2xl font-semibold tracking-tight">Activity</h2>
        <p className="text-xs text-slate-500">
          {scannedBlocksLabel
            ? `Last ${scannedBlocksLabel} blocks`
            : "Recent blocks"}
        </p>
      </div>

      <div className="mt-6 grid grid-cols-3 gap-4 border-y border-line py-6">
        <Stat
          label="Received"
          value={isLoading ? "…" : formatUsdc(totalReceived)}
        />
        <Stat label="Tips" value={isLoading ? "…" : String(events.length)} />
        <Stat
          label="Supporters"
          value={isLoading ? "…" : String(supporterCount)}
        />
      </div>

      {isLoading ? (
        <p className="py-10 text-sm text-slate-500">Loading…</p>
      ) : hasError ? (
        <p className="py-10 text-sm text-slate-400">
          Onchain activity could not be loaded. Try again later.
        </p>
      ) : events.length === 0 ? (
        <p className="py-10 text-sm text-slate-400">
          No tips in the last {scannedBlocksLabel} blocks yet.
        </p>
      ) : (
        <ul className="divide-y divide-line">
          {events.slice(0, RECENT_TIPS_SHOWN).map((event) => (
            <TipFeedRow
              key={`${event.txHash}-${event.logIndex}`}
              event={event}
              mode="jar"
              flush
            />
          ))}
        </ul>
      )}
    </section>
  );
}
