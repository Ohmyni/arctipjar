"use client";

import { useEffect, useState } from "react";
import { parseEventLogs, type Hash } from "viem";
import { wellClass } from "@/components/ui";
import { ARCTIPJAR_CONTRACT_ADDRESS, arcTipJarAbi } from "@/lib/contracts";
import { publicClient } from "@/lib/tips";

const RECEIPT_POLL_INTERVAL_MS = 5000;
const RECEIPT_MAX_ATTEMPTS = 24;

type ReceiptStatusState =
  | "pending"
  | "confirmed"
  | "waiting"
  | "notatip"
  | "invalid";

const TX_HASH_PATTERN = /^0x[0-9a-fA-F]{64}$/;

// Resolves once the RPC returns a receipt for the hash. A mined
// transaction either carries a TipSent event from the ArcTipJar
// contract or it is not a tip at all; only a missing receipt means
// the transaction is still on its way.
async function checkTipSentEvent(txHash: string) {
  const receipt = await publicClient.getTransactionReceipt({
    hash: txHash as Hash,
  });
  const events = parseEventLogs({
    abi: arcTipJarAbi,
    logs: receipt.logs,
    eventName: "TipSent",
    strict: false,
  });

  return events.some(
    (event) =>
      event.address.toLowerCase() ===
      ARCTIPJAR_CONTRACT_ADDRESS.toLowerCase(),
  );
}

export function ReceiptStatus({ txHash }: { txHash: string }) {
  const [state, setState] = useState<ReceiptStatusState>(() =>
    TX_HASH_PATTERN.test(txHash) ? "pending" : "invalid",
  );

  useEffect(() => {
    if (!TX_HASH_PATTERN.test(txHash)) {
      return;
    }

    let isMounted = true;
    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    let attempts = 0;

    async function checkStatus() {
      attempts += 1;

      try {
        const confirmed = await checkTipSentEvent(txHash);

        if (!isMounted) return;

        // The receipt is already mined, so the answer is final either
        // way: TipSent event present means a confirmed tip, and no
        // TipSent event means this hash is not a tip transaction.
        setState(confirmed ? "confirmed" : "notatip");
        return;
      } catch (caughtError) {
        // A missing receipt only means this RPC has not seen the
        // transaction yet, so keep polling instead of failing.
        console.error(caughtError);
      }

      if (!isMounted) return;

      if (attempts < RECEIPT_MAX_ATTEMPTS) {
        timeoutId = setTimeout(checkStatus, RECEIPT_POLL_INTERVAL_MS);
      } else {
        setState("waiting");
      }
    }

    checkStatus();

    return () => {
      isMounted = false;
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [txHash]);

  if (state === "invalid") {
    return (
      <div className={`${wellClass} mt-3 px-4 py-3.5`}>
        <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
          Confirmation status
        </p>
        <p className="mt-2 text-sm leading-6 text-slate-300">
          This link does not contain a valid transaction hash, so ArcTipJar
          cannot check the TipSent event for it.
        </p>
      </div>
    );
  }

  if (state === "notatip") {
    return (
      <div className={`${wellClass} mt-3 px-4 py-3.5`}>
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Confirmation status
          </p>
          <span className="rounded-full border border-line px-3 py-1 text-xs font-semibold text-slate-200">
            Not a tip transaction
          </span>
        </div>
        <p className="mt-2 text-sm leading-6 text-slate-300">
          This transaction is confirmed onchain, but it does not contain a
          TipSent event from the ArcTipJar contract, so it is not a tip sent
          through ArcTipJar.
        </p>
      </div>
    );
  }

  return (
    <div className={`${wellClass} mt-3 px-4 py-3.5`}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
          Confirmation status
        </p>
        {state === "confirmed" ? (
          <span className="rounded-full border border-emerald-300/25 bg-emerald-300/10 px-3 py-1 text-xs font-semibold text-emerald-200">
            Confirmed onchain
          </span>
        ) : state === "waiting" ? (
          <span className="rounded-full border border-accent/25 bg-accent/10 px-3 py-1 text-xs font-semibold text-accent">
            Still confirming
          </span>
        ) : (
          <span className="rounded-full border border-amber-300/25 bg-amber-300/10 px-3 py-1 text-xs font-semibold text-amber-100">
            Confirming onchain
          </span>
        )}
      </div>
      <p className="mt-2 text-sm leading-6 text-slate-300">
        {state === "confirmed"
          ? "The TipSent event for this transaction is confirmed onchain, so this tip is part of the onchain record the dashboard reads."
          : state === "waiting"
            ? "This is taking longer than usual. The transaction may still be processing, so use ArcScan below to check the latest status."
            : "This transaction was submitted, and ArcTipJar is waiting for its TipSent event to appear onchain. A confirmed transaction can take a few moments to show up in the dashboard."}
      </p>
    </div>
  );
}
