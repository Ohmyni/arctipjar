import type { ReactNode } from "react";
import { ARC_EXPLORER_URL } from "@/lib/contracts";
import { shortenAddress } from "@/lib/format";

/* Shared visual primitives. Every page composes these so spacing,
   surfaces, and type stay identical across the app. */

export const cardClass =
  "rounded-xl border border-line bg-surface";

export const wellClass = "rounded-lg bg-well";

export const inputClass =
  "w-full rounded-lg border border-line bg-well px-4 py-3 text-slate-100 outline-none transition placeholder:text-slate-600 focus:border-accent/60";

export const primaryButtonClass =
  "rounded-lg bg-accent px-5 py-3 text-center font-semibold text-accent-ink transition hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50";

export const secondaryButtonClass =
  "rounded-lg border border-line px-5 py-3 text-center font-semibold text-slate-100 transition hover:border-accent/40 hover:bg-white/5";

export const labelClass = "text-sm font-medium text-slate-200";

export const hintClass = "mt-2 text-xs leading-5 text-slate-500";

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent/80">
      {children}
    </p>
  );
}

export function StatCard({
  label,
  value,
  scope,
}: {
  label: string;
  value: string;
  scope: string;
}) {
  return (
    <section className={`${cardClass} p-5`}>
      <p className="text-sm text-slate-400">{label}</p>
      <p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums">
        {value}
      </p>
      <p className="mt-1.5 text-xs text-slate-500">{scope}</p>
    </section>
  );
}

export function AddressLink({
  address,
  kind = "address",
}: {
  address: string;
  kind?: "address" | "tx";
}) {
  return (
    <a
      href={`${ARC_EXPLORER_URL}/${kind === "tx" ? "tx" : "address"}/${address}`}
      target="_blank"
      rel="noreferrer"
      title={address}
      className="font-mono text-accent/90 transition hover:text-accent-hover"
    >
      {shortenAddress(address)}
    </a>
  );
}
