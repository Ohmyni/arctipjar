"use client";

import { useEffect, useState } from "react";
import { parseEventLogs, type Hash } from "viem";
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

const statusPresentation: Record<
  ReceiptStatusState,
  { word: string; line: string; className: string }
> = {
  confirmed: {
    word: "Confirmed",
    line: "TipSent event confirmed onchain.",
    className: "text-emerald-300",
  },
  pending: {
    word: "Confirming…",
    line: "Waiting for the TipSent event to appear onchain.",
    className: "text-amber-200",
  },
  waiting: {
    word: "Still confirming",
    line: "Taking longer than usual. Check ArcScan for the latest status.",
    className: "text-accent",
  },
  notatip: {
    word: "Not a tip",
    line: "Confirmed onchain, but this transaction has no TipSent event from the ArcTipJar contract.",
    className: "text-slate-100",
  },
  invalid: {
    word: "Invalid hash",
    line: "This link does not contain a valid transaction hash.",
    className: "text-slate-100",
  },
};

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

  const presentation = statusPresentation[state];

  return (
    <div>
      <p
        className={`text-4xl font-semibold tracking-tight sm:text-5xl ${presentation.className}`}
      >
        {presentation.word}
      </p>
      <p className="mt-3 text-[15px] leading-7 text-slate-400">
        {presentation.line}
      </p>
    </div>
  );
}
