"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Avatar, cardClass } from "@/components/ui";
import { getSupabaseBrowserClient } from "@/lib/supabase";

type JarSummary = {
  username: string;
  displayName: string;
  bio: string;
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
        .select("username, display_name, bio, created_at")
        .order("created_at", { ascending: false })
        .limit(LATEST_JARS_SHOWN);

      if (!isMounted || error || !data) return;

      setJars(
        data
          .filter((row) => row.username && row.display_name)
          .map((row) => ({
            username: row.username as string,
            displayName: row.display_name as string,
            bio: (row.bio as string | null) ?? "",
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
    <section className="mx-auto w-full max-w-6xl px-5 pb-14 sm:px-6">
      <h2 className="text-2xl font-semibold tracking-tight">Latest jars</h2>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {jars.map((jar) => (
          <Link
            key={jar.username}
            href={`/${jar.username}`}
            className={`${cardClass} group p-5 transition hover:border-line-bright`}
          >
            <span className="flex items-center gap-3.5">
              <Avatar
                seed={jar.username}
                className="h-12 w-12 rounded-2xl"
              />
              <span className="min-w-0">
                <span className="block truncate font-semibold tracking-tight">
                  {jar.displayName}
                </span>
                <span className="block truncate text-sm text-slate-500">
                  @{jar.username}
                </span>
              </span>
            </span>
            {jar.bio ? (
              <span className="mt-3.5 line-clamp-2 block text-sm leading-6 text-slate-400">
                {jar.bio}
              </span>
            ) : null}
          </Link>
        ))}
      </div>
    </section>
  );
}
