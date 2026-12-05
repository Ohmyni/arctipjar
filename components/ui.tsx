import { ARC_EXPLORER_URL } from "@/lib/contracts";
import { formatRelativeTime, formatUsdc, shortenAddress } from "@/lib/format";
import type { TipEvent } from "@/lib/tips";

/* Shared visual primitives. Every page composes these so spacing,
   surfaces, and type stay identical across the app. */

export const cardClass =
  "rounded-2xl border border-line bg-panel shadow-panel";

export const focalCardClass =
  "rounded-2xl border border-line-bright bg-surface shadow-pop";

export const inputClass =
  "w-full rounded-xl border border-line bg-well px-4 py-3.5 text-slate-100 outline-none transition placeholder:text-slate-600 focus:border-accent/60 focus:ring-2 focus:ring-accent/15";

export const primaryButtonClass =
  "rounded-xl bg-accent px-6 py-3.5 text-center font-semibold text-accent-ink transition hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50";

export const secondaryButtonClass =
  "rounded-xl border border-line px-6 py-3.5 text-center font-semibold text-slate-100 transition hover:border-line-bright hover:bg-white/5";

export const labelClass = "text-sm font-medium text-slate-200";

export const hintClass = "mt-2 text-xs leading-5 text-slate-500";

export function Stat({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-[0.14em] text-slate-500">
        {label}
      </p>
      <p className="mt-2 text-4xl font-semibold tracking-tight tabular-nums md:text-5xl">
        {value}
      </p>
    </div>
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

/* Deterministic identicon derived from a seed (wallet address or
   username). Pure CSS: a mirrored 5x5 grid tinted by a seed hue, so
   every jar and sender gets a stable visual identity with no assets. */

function hashSeed(seed: string) {
  let hash = 2166136261;
  const normalized = seed.toLowerCase();
  for (let index = 0; index < normalized.length; index++) {
    hash ^= normalized.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function Avatar({
  seed,
  className = "h-10 w-10 rounded-xl",
}: {
  seed: string;
  className?: string;
}) {
  const hash = hashSeed(seed || "arc");
  const hue = hash % 360;

  // Expand the hash with an xorshift so all 15 unique cells get bits.
  let state = hash || 0x9e3779b9;
  const cells: boolean[] = [];
  for (let index = 0; index < 15; index++) {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    cells.push(((state >>> 0) & 1) === 1);
  }

  const grid: boolean[] = [];
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 5; col++) {
      const sourceCol = col < 3 ? col : 4 - col;
      grid.push(cells[row * 3 + sourceCol]);
    }
  }

  return (
    <span
      aria-hidden="true"
      className={`relative inline-flex shrink-0 overflow-hidden ${className}`}
      style={{ backgroundColor: `hsl(${hue} 42% 13%)` }}
    >
      <span
        className="grid h-full w-full"
        style={{ gridTemplateColumns: "repeat(5, 1fr)" }}
      >
        {grid.map((filled, index) => (
          <span
            key={index}
            style={
              filled
                ? { backgroundColor: `hsl(${hue} 78% 62%)` }
                : undefined
            }
          />
        ))}
      </span>
    </span>
  );
}

/* One tip as a feed row: sender avatar, addresses, message, amount,
   relative time. Used by the homepage stream, jar activity, and the
   dashboard on narrow screens. */
export function TipFeedRow({
  event,
  mode,
  flush = false,
}: {
  event: TipEvent;
  mode: "global" | "jar";
  flush?: boolean;
}) {
  return (
    <li
      className={`flex items-start gap-3.5 py-4 transition hover:bg-white/[0.02] ${
        flush ? "px-0" : "px-5 sm:px-6"
      }`}
    >
      <Avatar seed={event.sender} className="mt-0.5 h-10 w-10 rounded-xl" />
      <div className="min-w-0 flex-1">
        <p className="text-sm text-slate-300">
          <AddressLink address={event.sender} />
          {mode === "global" ? (
            <>
              <span className="text-slate-600"> → </span>
              <AddressLink address={event.creator} />
            </>
          ) : null}
        </p>
        {event.message ? (
          <p className="mt-1 truncate text-sm text-slate-400">
            &ldquo;{event.message}&rdquo;
          </p>
        ) : null}
        <p className="mt-1 text-xs text-slate-500">
          {formatRelativeTime(event.timestamp)}
          <span className="text-slate-700"> · </span>
          <AddressLink address={event.txHash} kind="tx" />
        </p>
      </div>
      <p className="shrink-0 text-[15px] font-semibold tabular-nums">
        {formatUsdc(event.amount)}
      </p>
    </li>
  );
}
