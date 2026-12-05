import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import {
  Avatar,
  cardClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/ui";
import { defaultArcProfile } from "@/lib/profiles";
import { LatestJars } from "./latest-jars";
import { RecentTips } from "./recent-tips";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-ink text-slate-100">
      <SiteHeader />

      <main className="flex-1">
        <section className="mx-auto grid w-full max-w-6xl gap-12 px-5 pb-20 pt-14 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:pt-24">
          <div>
            <h1 className="text-6xl font-semibold leading-[1.02] tracking-tight md:text-7xl">
              Get tipped
              <br />
              in USDC.
            </h1>
            <p className="mt-6 max-w-md text-lg leading-8 text-slate-400">
              One link for your jar. Tips land straight in your wallet,
              every one recorded onchain with a receipt.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link href="/create" className={primaryButtonClass}>
                Create your jar
              </Link>
              <Link href="/arc" className={secondaryButtonClass}>
                View demo jar
              </Link>
            </div>
          </div>

          <RecentTips />
        </section>

        <LatestJars />

        <section className="mx-auto w-full max-w-6xl px-5 pb-20 pt-6 sm:px-6">
          <div
            className={`${cardClass} flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:p-7`}
          >
            <Avatar
              seed={defaultArcProfile.username}
              className="h-14 w-14 rounded-2xl"
            />
            <div className="min-w-0 flex-1">
              <p className="text-lg font-semibold tracking-tight">
                {defaultArcProfile.displayName}
                <span className="ml-2.5 align-middle text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                  Demo jar
                </span>
              </p>
              <p className="mt-1 truncate text-sm text-slate-400">
                {defaultArcProfile.bio}
              </p>
            </div>
            <Link
              href="/arc"
              className={`${secondaryButtonClass} shrink-0`}
            >
              Open demo jar
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
