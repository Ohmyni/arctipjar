"use client";

import { useEffect, useState } from "react";
import { AddressLink, cardClass, StatCard } from "@/components/ui";
import { formatTimestamp, formatUsdc } from "@/lib/format";
import {
  fetchTipEvents,
  TIP_LOG_BLOCK_RANGE_LABEL,
  type TipEvent,
} from "@/lib/tips";

const DASHBOARD_REFRESH_INTERVAL_MS = 15000;

export function DashboardEvents() {
  const [events, setEvents] = useState<TipEvent[]>([]);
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
        const nextEvents = await fetchTipEvents();

        if (!isMounted) return;

        setError(null);
        setEvents(nextEvents);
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
  }, []);

  const totalTipped = events.reduce(
    (total, event) => total + event.amount,
    BigInt(0),
  );
  const supporterCount = new Set(
    events.map((event) => event.sender.toLowerCase()),
  ).size;
  const windowScope = `Last ${TIP_LOG_BLOCK_RANGE_LABEL} blocks`;

  return (
    <div>
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard
          label="Total tipped"
          value={formatUsdc(totalTipped)}
          scope={`All jars · ${windowScope.toLowerCase()}`}
        />
        <StatCard
          label="Tips"
          value={String(events.length)}
          scope="TipSent events in the window"
        />
        <StatCard
          label="Supporters"
          value={String(supporterCount)}
          scope="Unique senders in the window"
        />
      </div>

      <section className={`${cardClass} mt-6 overflow-hidden`}>
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line px-5 py-4">
          <h2 className="text-lg font-semibold tracking-tight">Recent tips</h2>
          <p className="text-xs text-slate-500">
            Refreshes automatically as TipSent events are indexed
          </p>
        </div>

        {isLoading ? (
          <div className="px-5 py-16 text-center text-slate-400">
            Loading Arc Testnet events…
          </div>
        ) : error ? (
          <div className="px-5 py-16 text-center">
            <p className="text-lg font-semibold text-white">
              Tip history could not be loaded
            </p>
            <p className="mt-2 text-sm text-slate-400">{error}</p>
          </div>
        ) : events.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <p className="text-lg font-semibold text-white">
              No recent tips found
            </p>
            <p className="mt-2 text-slate-400">
              No TipSent events were found in the latest{" "}
              {TIP_LOG_BLOCK_RANGE_LABEL} blocks. Tips from earlier blocks
              are not shown here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="bg-well text-slate-400">
                <tr>
                  <th className="px-5 py-3.5 font-medium">Time</th>
                  <th className="px-5 py-3.5 font-medium">Sender</th>
                  <th className="px-5 py-3.5 font-medium">Creator</th>
                  <th className="px-5 py-3.5 font-medium">Amount</th>
                  <th className="px-5 py-3.5 font-medium">Message</th>
                  <th className="px-5 py-3.5 font-medium">Tx</th>
                </tr>
              </thead>
              <tbody>
                {events.map((event) => (
                  <tr
                    key={`${event.txHash}-${event.logIndex}`}
                    className="border-t border-line transition hover:bg-white/[0.03]"
                  >
                    <td className="whitespace-nowrap px-5 py-3.5 text-slate-400 tabular-nums">
                      {formatTimestamp(event.timestamp)}
                    </td>
                    <td className="px-5 py-3.5">
                      <AddressLink address={event.sender} />
                    </td>
                    <td className="px-5 py-3.5">
                      <AddressLink address={event.creator} />
                    </td>
                    <td className="px-5 py-3.5 font-semibold tabular-nums">
                      {formatUsdc(event.amount)}
                    </td>
                    <td className="max-w-xs px-5 py-3.5 text-slate-300">
                      {event.message || "—"}
                    </td>
                    <td className="px-5 py-3.5">
                      <AddressLink address={event.txHash} kind="tx" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
