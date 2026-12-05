import Link from "next/link";
import { ArcTestnetNotice } from "@/components/add-arc-network-button";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import {
  cardClass,
  Eyebrow,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/ui";
import { defaultArcProfile } from "@/lib/profiles";
import { LatestJars } from "./latest-jars";
import { RecentTips } from "./recent-tips";

const features = [
  {
    title: "One link per jar",
    description:
      "Each jar is a public page at its own URL, ready to share anywhere.",
  },
  {
    title: "USDC tips",
    description:
      "Supporters send Arc Testnet USDC through the ArcTipJar contract.",
  },
  {
    title: "Onchain receipts",
    description:
      "Every tip gets a receipt page that checks its TipSent event and links to ArcScan.",
  },
  {
    title: "Open activity",
    description:
      "Totals and recent tips for every jar are read from contract events, not stored claims.",
  },
];

const steps = [
  {
    step: "01",
    title: "Create your jar",
    description: "Pick a username and set the wallet that receives tips.",
  },
  {
    step: "02",
    title: "Share your link",
    description: "Post your jar URL in profiles, chats, and updates.",
  },
  {
    step: "03",
    title: "Receive tips",
    description: "Supporters choose an amount, add a note, and send USDC.",
  },
];

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-ink text-slate-100">
      <SiteHeader />

      <main className="flex-1">
        <section className="mx-auto grid w-full max-w-6xl gap-10 px-6 pb-16 pt-14 lg:grid-cols-[1fr_1fr] lg:items-start lg:pt-20">
          <div>
            <h1 className="max-w-xl text-5xl font-semibold tracking-tight md:text-6xl">
              USDC tip jars on Arc.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-slate-300">
              Create a public jar, share the link, and receive USDC tips on
              Arc Testnet. Every tip is recorded onchain with a receipt.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/create" className={primaryButtonClass}>
                Create your jar
              </Link>
              <Link href="/arc" className={secondaryButtonClass}>
                View demo jar
              </Link>
            </div>
            <div className="mt-6 max-w-xl">
              <ArcTestnetNotice />
            </div>
          </div>

          <RecentTips />
        </section>

        <LatestJars />

        <section className="mx-auto w-full max-w-6xl px-6 py-12">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <article key={feature.title} className={`${cardClass} p-5`}>
                <h2 className="font-semibold">{feature.title}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-400">
                  {feature.description}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="mx-auto w-full max-w-6xl px-6 py-12">
          <Eyebrow>How it works</Eyebrow>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {steps.map((item) => (
              <article key={item.step} className={`${cardClass} p-5`}>
                <p className="text-sm font-semibold text-accent/80">
                  {item.step}
                </p>
                <h3 className="mt-3 text-lg font-semibold">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-6 text-slate-400">
                  {item.description}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="mx-auto w-full max-w-6xl px-6 pb-16 pt-4">
          <div
            className={`${cardClass} flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between`}
          >
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                Demo jar
              </p>
              <h2 className="mt-2 text-xl font-semibold tracking-tight">
                @{defaultArcProfile.username} — {defaultArcProfile.displayName}
              </h2>
              <p className="mt-1.5 max-w-xl text-sm leading-6 text-slate-400">
                The built-in demo profile. {defaultArcProfile.bio} Open it
                to see the full tip flow before creating your own jar.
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
