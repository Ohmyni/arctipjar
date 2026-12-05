import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { TIP_LOG_BLOCK_RANGE_LABEL } from "@/lib/tips";
import { DashboardEvents } from "./dashboard-events";

export default function DashboardPage() {
  return (
    <div className="flex min-h-screen flex-col bg-ink text-slate-100">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-10 sm:px-6 lg:py-14">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
            Activity
          </h1>
          <p className="text-sm text-slate-500">
            All jars · last {TIP_LOG_BLOCK_RANGE_LABEL} blocks
          </p>
        </div>

        <DashboardEvents />
      </main>
      <SiteFooter />
    </div>
  );
}
