"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { cardClass, TipFeedRow } from "@/components/ui";
import { fetchTipEvents, type TipEvent } from "@/lib/tips";

const FEED_REFRESH_INTERVAL_MS = 20000;
const FEED_TIPS_SHOWN = 6;

export function RecentTips() {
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
        const result = await fetchTipEvents();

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
    const intervalId = setInterval(loadEvents, FEED_REFRESH_INTERVAL_MS);

    return () => {
      isMounted = false;
      clearInterval(intervalId);
    };
  }, []);

  return (
    <section className={`${cardClass} overflow-hidden`}>
      <div className="flex items-center justify-between gap-2 border-b border-line px-5 py-4 sm:px-6">
        <h2 className="flex items-center gap-2.5 text-[15px] font-semibold tracking-tight">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
          </span>
          Live tips
        </h2>
        <Link
          href="/dashboard"
          className="text-sm font-medium text-slate-400 transition hover:text-accent-hover"
        >
          All activity
        </Link>
      </div>

      {isLoading ? (
        <ul aria-hidden="true">
          {[0, 1, 2].map((row) => (
            <li
              key={row}
              className="flex items-center gap-3.5 border-b border-line px-5 py-4 last:border-b-0 sm:px-6"
            >
              <span className="h-10 w-10 animate-pulse rounded-xl bg-white/5" />
              <span className="h-4 flex-1 animate-pulse rounded bg-white/5" />
              <span className="h-4 w-16 animate-pulse rounded bg-white/5" />
            </li>
          ))}
        </ul>
      ) : hasError ? (
        <p className="px-5 py-12 text-sm text-slate-400 sm:px-6">
          Onchain activity could not be loaded.{" "}
          <Link
            href="/dashboard"
            className="font-medium text-accent/90 hover:text-accent-hover"
          >
            Open the dashboard
          </Link>
        </p>
      ) : events.length === 0 ? (
        <p className="px-5 py-12 text-sm text-slate-400 sm:px-6">
          No tips in the last {scannedBlocksLabel} blocks yet.{" "}
          <Link
            href="/arc"
            className="font-medium text-accent/90 hover:text-accent-hover"
          >
            Tip the demo jar
          </Link>
        </p>
      ) : (
        <ul className="divide-y divide-line">
          {events.slice(0, FEED_TIPS_SHOWN).map((event) => (
            <TipFeedRow
              key={`${event.txHash}-${event.logIndex}`}
              event={event}
              mode="global"
            />
          ))}
        </ul>
      )}
    </section>
  );
}
