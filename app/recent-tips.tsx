"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AddressLink, cardClass } from "@/components/ui";
import { formatTimestamp, formatUsdc } from "@/lib/format";
import {
  fetchTipEvents,
  TIP_LOG_BLOCK_RANGE_LABEL,
  type TipEvent,
} from "@/lib/tips";

const FEED_REFRESH_INTERVAL_MS = 20000;
const FEED_TIPS_SHOWN = 6;

export function RecentTips() {
  const [events, setEvents] = useState<TipEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let isMounted = true;
    let isFirstLoad = true;

    async function loadEvents() {
      try {
        const nextEvents = await fetchTipEvents();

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
    const intervalId = setInterval(loadEvents, FEED_REFRESH_INTERVAL_MS);

    return () => {
      isMounted = false;
      clearInterval(intervalId);
    };
  }, []);

  return (
    <section className={`${cardClass} overflow-hidden`}>
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line px-5 py-4">
        <h2 className="text-lg font-semibold tracking-tight">Recent tips</h2>
        <p className="text-xs text-slate-500">
          Arc Testnet · last {TIP_LOG_BLOCK_RANGE_LABEL} blocks
        </p>
      </div>

      {isLoading ? (
        <p className="px-5 py-10 text-sm text-slate-400">
          Loading onchain tips…
        </p>
      ) : hasError ? (
        <p className="px-5 py-10 text-sm text-slate-400">
          Onchain activity could not be loaded.{" "}
          <Link
            href="/dashboard"
            className="font-medium text-accent/90 hover:text-accent-hover"
          >
            Open the dashboard
          </Link>
        </p>
      ) : events.length === 0 ? (
        <p className="px-5 py-10 text-sm text-slate-400">
          No tips in the last {TIP_LOG_BLOCK_RANGE_LABEL} blocks yet.{" "}
          <Link
            href="/arc"
            className="font-medium text-accent/90 hover:text-accent-hover"
          >
            Open the demo jar
          </Link>
        </p>
      ) : (
        <ul className="divide-y divide-line">
          {events.slice(0, FEED_TIPS_SHOWN).map((event) => (
            <li
              key={`${event.txHash}-${event.logIndex}`}
              className="flex items-start justify-between gap-4 px-5 py-3.5"
            >
              <div className="min-w-0 text-sm">
                <p className="text-slate-300">
                  <AddressLink address={event.sender} />
                  <span className="text-slate-500"> → </span>
                  <AddressLink address={event.creator} />
                </p>
                {event.message ? (
                  <p className="mt-0.5 truncate text-slate-400">
                    “{event.message}”
                  </p>
                ) : null}
                <p className="mt-0.5 text-xs text-slate-500">
                  {formatTimestamp(event.timestamp)}
                </p>
              </div>
              <p className="shrink-0 font-semibold tabular-nums">
                {formatUsdc(event.amount)}
              </p>
            </li>
          ))}
        </ul>
      )}

      <div className="border-t border-line px-5 py-3.5">
        <Link
          href="/dashboard"
          className="text-sm font-medium text-accent/90 transition hover:text-accent-hover"
        >
          View all activity
        </Link>
      </div>
    </section>
  );
}
