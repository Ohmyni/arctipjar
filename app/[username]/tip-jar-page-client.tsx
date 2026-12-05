"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { isAddress } from "viem";
import { ArcTestnetNotice } from "@/components/add-arc-network-button";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import {
  AddressLink,
  cardClass,
  primaryButtonClass,
  wellClass,
} from "@/components/ui";
import {
  defaultArcProfile,
  mapProfileRow,
  type ProfileRow,
  type TipJarProfile,
} from "@/lib/profiles";
import { getSupabaseBrowserClient } from "@/lib/supabase";
import { JarActivity } from "./jar-activity";
import { TipForm } from "./tip-form";

type TipJarPageClientProps = {
  username: string;
};

export function TipJarPageClient({ username }: TipJarPageClientProps) {
  const normalizedUsername = username.toLowerCase();
  const isDefaultArcProfile = normalizedUsername === "arc";
  const [profile, setProfile] = useState<TipJarProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadProfile() {
      setIsLoading(true);
      setLoadError(null);
      setLoadFailed(false);

      const supabase = getSupabaseBrowserClient();

      if (!supabase) {
        if (isMounted) {
          setProfile(isDefaultArcProfile ? defaultArcProfile : null);
          setLoadFailed(!isDefaultArcProfile);
          setLoadError(
            isDefaultArcProfile
              ? null
              : "Supabase profile storage is not configured yet.",
          );
          setIsLoading(false);
        }
        return;
      }

      const { data, error } = await supabase
        .from("profiles")
        .select(
          "username, display_name, recipient_wallet, bio, social_link, created_at",
        )
        .eq("username", normalizedUsername)
        .maybeSingle();

      if (!isMounted) return;

      if (error) {
        console.error(error);
        setProfile(isDefaultArcProfile ? defaultArcProfile : null);
        setLoadFailed(!isDefaultArcProfile);
        setLoadError(
          isDefaultArcProfile
            ? null
            : "Profile storage could not be reached, so this tip jar cannot be loaded right now. Try again later.",
        );
        setIsLoading(false);
        return;
      }

      if (data) {
        const row = data as ProfileRow;

        if (row.username && row.display_name && isAddress(row.recipient_wallet)) {
          setProfile(mapProfileRow(row));
        } else {
          setProfile(isDefaultArcProfile ? defaultArcProfile : null);
          setLoadFailed(!isDefaultArcProfile);
          setLoadError(
            isDefaultArcProfile
              ? null
              : "This profile has an invalid recipient wallet.",
          );
        }
      } else {
        setProfile(isDefaultArcProfile ? defaultArcProfile : null);
      }

      setIsLoading(false);
    }

    loadProfile();

    return () => {
      isMounted = false;
    };
  }, [isDefaultArcProfile, normalizedUsername]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col bg-ink text-slate-100">
        <SiteHeader />
        <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-16">
          <p className="text-slate-400">Loading tip jar…</p>
        </main>
        <SiteFooter />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex min-h-screen flex-col bg-ink text-slate-100">
        <SiteHeader />
        <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-16">
          <section className={`${cardClass} mx-auto max-w-2xl p-8 text-center`}>
            <h1 className="text-3xl font-semibold tracking-tight">
              {loadFailed ? "Tip jar could not be loaded" : "Tip jar not found"}
            </h1>
            <p className="mt-3 text-slate-400">
              {loadError ?? `No tip jar exists for @${normalizedUsername}.`}
            </p>
            <Link
              href="/create"
              className={`${primaryButtonClass} mt-6 inline-block`}
            >
              Create your jar
            </Link>
          </section>
        </main>
        <SiteFooter />
      </div>
    );
  }

  const initial = profile.displayName.slice(0, 1).toUpperCase() || "A";

  return (
    <div className="flex min-h-screen flex-col bg-ink text-slate-100">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10">
        <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <section className={`${cardClass} p-6`}>
            <div className="flex items-start gap-5">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-accent text-2xl font-bold text-accent-ink">
                {initial}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="text-3xl font-semibold tracking-tight">
                    {profile.displayName}
                  </h1>
                  <span className="rounded-full border border-line px-2.5 py-0.5 text-xs font-medium text-slate-300">
                    Arc Testnet
                  </span>
                </div>
                <p className="mt-1 text-slate-400">@{profile.username}</p>
                <p className="mt-3 leading-7 text-slate-300">
                  {profile.bio || "Send a USDC tip on Arc Testnet and leave a note."}
                </p>
                {profile.socialLink ? (
                  <a
                    href={profile.socialLink}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-block break-all text-sm font-medium text-accent/90 transition hover:text-accent-hover"
                  >
                    {profile.socialLink}
                  </a>
                ) : null}
              </div>
            </div>

            <div className="mt-6 grid gap-3 border-t border-line pt-6 sm:grid-cols-2">
              <div className={`${wellClass} p-4`}>
                <p className="text-sm text-slate-400">Recipient</p>
                <p className="mt-1.5 text-sm">
                  <AddressLink address={profile.recipientWallet} />
                </p>
              </div>
              <div className={`${wellClass} p-4`}>
                <p className="text-sm text-slate-400">Network</p>
                <p className="mt-1.5 font-semibold">Arc Testnet</p>
              </div>
            </div>
          </section>

          <section className={`${cardClass} p-6`}>
            <TipForm profile={profile} />
            <div className="mt-5">
              <ArcTestnetNotice />
            </div>
          </section>
        </div>

        <JarActivity recipientWallet={profile.recipientWallet} />
      </main>
      <SiteFooter />
    </div>
  );
}
