"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { isAddress } from "viem";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import {
  AddressLink,
  Avatar,
  focalCardClass,
  primaryButtonClass,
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
        <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-16 sm:px-6">
          <p className="text-slate-500">Loading…</p>
        </main>
        <SiteFooter />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex min-h-screen flex-col bg-ink text-slate-100">
        <SiteHeader />
        <main className="mx-auto flex w-full max-w-6xl flex-1 items-start px-5 py-20 sm:px-6">
          <section className="mx-auto max-w-lg text-center">
            <h1 className="text-4xl font-semibold tracking-tight">
              {loadFailed ? "Could not load this jar" : "Jar not found"}
            </h1>
            <p className="mt-3 leading-7 text-slate-400">
              {loadError ?? `No tip jar exists for @${normalizedUsername}.`}
            </p>
            <Link
              href="/create"
              className={`${primaryButtonClass} mt-7 inline-block`}
            >
              Create your jar
            </Link>
          </section>
        </main>
        <SiteFooter />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-ink text-slate-100">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-10 sm:px-6 lg:py-14">
        <div className="grid gap-10 lg:grid-cols-[1fr_420px] lg:gap-x-14">
          <header className="lg:col-start-1">
            <Avatar
              seed={profile.username}
              className="h-20 w-20 rounded-3xl sm:h-24 sm:w-24"
            />
            <h1 className="mt-5 text-4xl font-semibold tracking-tight sm:text-5xl">
              {profile.displayName}
            </h1>
            <p className="mt-2 text-lg text-slate-500">
              @{profile.username}
            </p>
            {profile.bio ? (
              <p className="mt-4 max-w-lg text-[17px] leading-8 text-slate-300">
                {profile.bio}
              </p>
            ) : null}
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
              <span className="inline-flex items-center gap-2 rounded-full border border-line bg-panel py-1.5 pl-3 pr-3.5">
                <span className="text-slate-500">Tips to</span>
                <AddressLink address={profile.recipientWallet} />
              </span>
              {profile.socialLink ? (
                <a
                  href={profile.socialLink}
                  target="_blank"
                  rel="noreferrer"
                  className="break-all font-medium text-accent/90 transition hover:text-accent-hover"
                >
                  {profile.socialLink}
                </a>
              ) : null}
            </div>
          </header>

          <section
            className={`${focalCardClass} h-fit p-6 sm:p-7 lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1`}
          >
            <TipForm profile={profile} />
          </section>

          <div className="lg:col-start-1">
            <JarActivity recipientWallet={profile.recipientWallet} />
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
