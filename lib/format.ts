import { formatUnits } from "viem";
import { USDC_DECIMALS } from "@/lib/contracts";

export function shortenAddress(address: string) {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function formatUsdc(amount: bigint) {
  // Format the exact decimal string from formatUnits instead of routing
  // through Number, so large amounts never lose precision.
  const formatted = formatUnits(amount, USDC_DECIMALS);
  const [whole, fraction = ""] = formatted.split(".");
  const groupedWhole = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const trimmedFraction = fraction.replace(/0+$/, "");

  return trimmedFraction
    ? `${groupedWhole}.${trimmedFraction} USDC`
    : `${groupedWhole} USDC`;
}

const timestampFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

export function formatTimestamp(timestampSeconds: bigint) {
  if (timestampSeconds <= BigInt(0)) {
    return "";
  }

  return timestampFormatter.format(new Date(Number(timestampSeconds) * 1000));
}
