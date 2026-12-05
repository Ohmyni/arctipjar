"use client";

import { useEffect, useState } from "react";
import { AddressLink, Stat, TipFeedRow } from "@/components/ui";
import { formatRelativeTime, formatUsdc } from "@/lib/format";
import { fetchTipEvents, type TipEvent } from "@/lib/tips";

const DASHBOARD_REFRESH_INTERVAL_MS = 15000;

export function DashboardEvents({
  onScannedBlocksLabel,
}: {
  onScannedBlocksLabel?: (label: string) => void;
}) {
  const [events, setEvents] = useState<TipEvent[]>([]);
  const [scannedBlocksLabel, setScannedBlocksLabel] = useState<
    string | null
  >(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    let isFirstLoad = true;

    async function loadEvents() {
      if (isFirstLoad) {
        setIsLoading(true);
        setError(null);
      }

      try {
        const result = await fetchTipEvents();

        if (!isMounted) return;

        setError(null);
        setEvents(result.events);
        setScannedBlocksLabel(result.scannedBlocksLabel);
        onScannedBlocksLabel?.(result.scannedBlocksLabel);
      } catch (caughtError) {
        if (!isMounted) return;

        console.error(caughtError);
        if (isFirstLoad) {
          setError("Could not load recent onchain tips. Try again later.");
        }
      } finally {
        if (isMounted && isFirstLoad) {
          setIsLoading(false);
          isFirstLoad = false;
        }
      }
    }

    loadEvents();
    // TipSent events can lag a few moments behind a confirmed transaction,
    // so refresh quietly until newly indexed tips show up on their own.
    const intervalId = setInterval(loadEvents, DASHBOARD_REFRESH_INTERVAL_MS);

    return () => {
      isMounted = false;
      clearInterval(intervalId);
    };
  }, [onScannedBlocksLabel]);

  const totalTipped = events.reduce(
    (total, event) => total + event.amount,
    BigInt(0),
  );
  const supporterCount = new Set(
    events.map((event) => event.sender.toLowerCase()),
  ).size;

  return (
    <div>
      <div className="mt-8 grid grid-cols-3 gap-4 border-y border-line py-7">
        <Stat
          label="Total tipped"
          value={isLoading ? "…" : formatUsdc(totalTipped)}
        />
        <Stat label="Tips" value={isLoading ? "…" : String(events.length)} />
        <Stat
          label="Supporters"
          value={isLoading ? "…" : String(supporterCount)}
        />
      </div>

      {isLoading ? (
        <p className="py-16 text-center text-sm text-slate-500">Loading…</p>
      ) : error ? (
        <div className="py-16 text-center">
          <p className="text-lg font-semibold">Tip history could not be loaded</p>
          <p className="mt-2 text-sm text-slate-400">{error}</p>
        </div>
      ) : events.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-lg font-semibold">No recent tips</p>
          <p className="mt-2 text-sm text-slate-400">
            No TipSent events in the latest {scannedBlocksLabel} blocks.
          </p>
        </div>
      ) : (
        <>
          <ul className="divide-y divide-line md:hidden">
            {events.map((event) => (
              <TipFeedRow
                key={`${event.txHash}-${event.logIndex}`}
                event={event}
                mode="global"
                flush
              />
            ))}
          </ul>

          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-xs uppercase tracking-[0.12em] text-slate-500">
                  <th className="py-4 pr-5 font-medium">Sender</th>
                  <th className="px-5 py-4 font-medium">Creator</th>
                  <th className="px-5 py-4 font-medium">Message</th>
                  <th className="px-5 py-4 text-right font-medium">Amount</th>
                  <th className="py-4 pl-5 text-right font-medium">Time</th>
                </tr>
              </thead>
              <tbody>
                {events.map((event) => (
                  <tr
                    key={`${event.txHash}-${event.logIndex}`}
                    className="border-t border-line transition hover:bg-white/[0.02]"
                  >
                    <td className="py-4 pr-5">
                      <AddressLink address={event.sender} />
                    </td>
                    <td className="px-5 py-4">
                      <AddressLink address={event.creator} />
                    </td>
                    <td className="max-w-xs px-5 py-4 text-slate-300">
                      {event.message || "—"}
                    </td>
                    <td className="px-5 py-4 text-right text-[15px] font-semibold tabular-nums">
                      {formatUsdc(event.amount)}
                    </td>
                    <td className="py-4 pl-5 text-right whitespace-nowrap text-slate-400 tabular-nums">
                      {formatRelativeTime(event.timestamp)}{" "}
                      <span className="text-slate-700">·</span>{" "}
                      <AddressLink address={event.txHash} kind="tx" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
