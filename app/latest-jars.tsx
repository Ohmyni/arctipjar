"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { cardClass } from "@/components/ui";
import { getSupabaseBrowserClient } from "@/lib/supabase";

type JarSummary = {
  username: string;
  displayName: string;
};

const LATEST_JARS_SHOWN = 6;

// Lists the newest real jar profiles from Supabase. If profiles cannot
// be read, the section renders nothing instead of placeholder content.
export function LatestJars() {
  const [jars, setJars] = useState<JarSummary[]>([]);

  useEffect(() => {
    let isMounted = true;

    async function loadJars() {
      const supabase = getSupabaseBrowserClient();

      if (!supabase) return;

      const { data, error } = await supabase
        .from("profiles")
        .select("username, display_name, created_at")
        .order("created_at", { ascending: false })
        .limit(LATEST_JARS_SHOWN);

      if (!isMounted || error || !data) return;

      setJars(
        data
          .filter((row) => row.username && row.display_name)
          .map((row) => ({
            username: row.username as string,
            displayName: row.display_name as string,
          })),
      );
    }

    loadJars();

    return () => {
      isMounted = false;
    };
  }, []);

  if (jars.length === 0) {
    return null;
  }

  return (
    <section className="mx-auto w-full max-w-6xl px-6 pb-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-xl font-semibold tracking-tight">Latest jars</h2>
        <p className="text-xs text-slate-500">Newest public profiles</p>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {jars.map((jar) => (
          <Link
            key={jar.username}
            href={`/${jar.username}`}
            className={`${cardClass} flex items-center gap-3.5 p-4 transition hover:border-accent/40`}
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent text-base font-bold text-accent-ink">
              {jar.displayName.slice(0, 1).toUpperCase()}
            </span>
            <span className="min-w-0">
              <span className="block truncate font-semibold">
                {jar.displayName}
              </span>
              <span className="block truncate text-sm text-slate-400">
                @{jar.username}
              </span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
