import { ArcTestnetNotice } from "@/components/add-arc-network-button";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Eyebrow } from "@/components/ui";
import { DashboardEvents } from "./dashboard-events";

export default function DashboardPage() {
  return (
    <div className="flex min-h-screen flex-col bg-ink text-slate-100">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10">
        <section className="mb-8">
          <Eyebrow>Activity dashboard</Eyebrow>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight">
            Onchain tip activity
          </h1>
          <p className="mt-3 max-w-2xl leading-7 text-slate-300">
            Every tip sent through the ArcTipJar contract on Arc Testnet,
            read from TipSent events. This view covers all jars, not a
            single creator.
          </p>
          <div className="mt-5 max-w-2xl">
            <ArcTestnetNotice />
          </div>
        </section>

        <DashboardEvents />
      </main>
      <SiteFooter />
    </div>
  );
}
