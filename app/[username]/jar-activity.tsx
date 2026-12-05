"use client";

import { useEffect, useState } from "react";
import type { Address } from "viem";
import { AddressLink, cardClass, StatCard, wellClass } from "@/components/ui";
import { formatTimestamp, formatUsdc } from "@/lib/format";
import {
  fetchTipEvents,
  TIP_LOG_BLOCK_RANGE_LABEL,
  type TipEvent,
} from "@/lib/tips";

const JAR_REFRESH_INTERVAL_MS = 20000;
const RECENT_TIPS_SHOWN = 5;

export function JarActivity({
  recipientWallet,
}: {
  recipientWallet: Address;
}) {
  const [events, setEvents] = useState<TipEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let isMounted = true;
    let isFirstLoad = true;

    async function loadEvents() {
      try {
        const nextEvents = await fetchTipEvents({ creator: recipientWallet });

        if (!isMounted) return;

        setHasError(false);
        setEvents(nextEvents);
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
  const scopeLabel = `Last ${TIP_LOG_BLOCK_RANGE_LABEL} blocks`;

  return (
    <section className="mt-6">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-xl font-semibold tracking-tight">
          Activity for this jar
        </h2>
        <p className="text-xs text-slate-500">
          Read from TipSent events · {scopeLabel.toLowerCase()}
        </p>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Total received"
          value={isLoading ? "…" : formatUsdc(totalReceived)}
          scope={scopeLabel}
        />
        <StatCard
          label="Tips"
          value={isLoading ? "…" : String(events.length)}
          scope={scopeLabel}
        />
        <StatCard
          label="Supporters"
          value={isLoading ? "…" : String(supporterCount)}
          scope="Unique senders in the window"
        />
      </div>

      <div className={`${cardClass} mt-4 p-5`}>
        <h3 className="text-sm font-semibold text-slate-200">Recent tips</h3>
        {isLoading ? (
          <p className="mt-4 text-sm text-slate-400">
            Loading onchain activity…
          </p>
        ) : hasError ? (
          <p className="mt-4 text-sm text-slate-400">
            Onchain activity could not be loaded. Try again later.
          </p>
        ) : events.length === 0 ? (
          <p className="mt-4 text-sm text-slate-400">
            No tips for this jar in the last {TIP_LOG_BLOCK_RANGE_LABEL}{" "}
            blocks.
          </p>
        ) : (
          <ul className="mt-2 divide-y divide-line">
            {events.slice(0, RECENT_TIPS_SHOWN).map((event) => (
              <li
                key={`${event.txHash}-${event.logIndex}`}
                className="flex items-start justify-between gap-4 py-3.5"
              >
                <div className="min-w-0">
                  <p className="text-sm text-slate-300">
                    From <AddressLink address={event.sender} />
                  </p>
                  {event.message ? (
                    <p className="mt-1 truncate text-sm text-slate-400">
                      “{event.message}”
                    </p>
                  ) : null}
                  <p className="mt-1 text-xs text-slate-500">
                    {formatTimestamp(event.timestamp)} ·{" "}
                    <AddressLink address={event.txHash} kind="tx" />
                  </p>
                </div>
                <p className="shrink-0 font-semibold tabular-nums">
                  {formatUsdc(event.amount)}
                </p>
              </li>
            ))}
          </ul>
        )}
        <div className={`${wellClass} mt-2 px-4 py-3`}>
          <p className="text-xs leading-5 text-slate-500">
            Totals cover the last {TIP_LOG_BLOCK_RANGE_LABEL} blocks only.
            Earlier tips are not counted here; the full history is on
            ArcScan.
          </p>
        </div>
      </div>
    </section>
  );
}
