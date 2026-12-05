"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { isAddress, parseUnits, type Address } from "viem";
import { useAccount, useChainId, useConfig, useSwitchChain } from "wagmi";
import { waitForTransactionReceipt, writeContract } from "wagmi/actions";
import { AddArcNetworkButton } from "@/components/add-arc-network-button";
import { ConnectWalletButton } from "@/components/connect-wallet-button";
import {
  AddressLink,
  hintClass,
  inputClass,
  labelClass,
  primaryButtonClass,
} from "@/components/ui";
import {
  ARC_CHAIN_ID,
  ARCTIPJAR_CONTRACT_ADDRESS,
  ARC_USDC_ADDRESS,
  USDC_DECIMALS,
  arcTipJarAbi,
  erc20Abi,
} from "@/lib/contracts";
import type { TipJarProfile } from "@/lib/profiles";

type TipFormProps = {
  profile: TipJarProfile;
};

const suggestedAmounts = ["1", "5", "10"];
const MESSAGE_MAX_BYTES = 280;

type TipStatus =
  | "idle"
  | "approving"
  | "approve-confirming"
  | "sending"
  | "sent";

function getErrorMessage(error: unknown) {
  if (error instanceof Error) {
    // Wallet and contract errors carry a shortMessage with the actual
    // reason; the full message is a long technical dump.
    const shortMessage = (error as { shortMessage?: unknown }).shortMessage;
    if (typeof shortMessage === "string" && shortMessage) {
      return shortMessage;
    }

    return error.message;
  }

  return "The transaction was rejected or failed.";
}

const tipSteps = ["Approve USDC", "Send tip"];

function stepState(stepIndex: number, status: TipStatus) {
  if (status === "sent") return "done";
  if (status === "sending") return stepIndex === 0 ? "done" : "current";
  if (status === "approving" || status === "approve-confirming") {
    return stepIndex === 0 ? "current" : "upcoming";
  }
  return "upcoming";
}

export function TipForm({ profile }: TipFormProps) {
  const router = useRouter();
  const config = useConfig();
  const chainId = useChainId();
  const { address, isConnected } = useAccount();
  const { switchChainAsync } = useSwitchChain();
  const [amount, setAmount] = useState("5");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<TipStatus>("idle");
  const [error, setError] = useState<string | null>(null);

  const contractAddress = ARCTIPJAR_CONTRACT_ADDRESS;
  const creatorAddress = profile.recipientWallet;
  const walletConnected = Boolean(address) || isConnected;
  const isCorrectNetwork = chainId === ARC_CHAIN_ID;
  const isBusy = status !== "idle" && status !== "sent";
  const hasContract = Boolean(contractAddress && isAddress(contractAddress));
  const hasCreator = Boolean(creatorAddress && isAddress(creatorAddress));
  const isCreatorWallet =
    Boolean(address && hasCreator) &&
    address?.toLowerCase() === creatorAddress.toLowerCase();
  const messageBytes = new TextEncoder().encode(message).length;

  const amountInBaseUnits = (() => {
    try {
      return parseUnits(amount || "0", USDC_DECIMALS);
    } catch {
      return BigInt(0);
    }
  })();

  const disabledReason = (() => {
    if (!walletConnected) return "Connect your wallet to send a tip.";
    if (!isCorrectNetwork) return "Switch to Arc Testnet to send a tip.";
    if (!hasContract) return "ArcTipJar contract address is not configured.";
    if (!hasCreator) return "Recipient wallet is not configured for this tip jar.";
    if (isCreatorWallet) {
      return "You are connected with the creator wallet. Use another wallet to test sending a tip.";
    }
    if (amountInBaseUnits <= BigInt(0)) return "Enter an amount greater than 0.";
    if (messageBytes > MESSAGE_MAX_BYTES) {
      return "Message must be 280 bytes or less.";
    }
    return null;
  })();

  const statusMessage = (() => {
    if (status === "approving" || status === "approve-confirming") {
      return "Approving USDC...";
    }
    if (status === "sending") {
      return "Sending tip...";
    }
    if (status === "sent") {
      return "Tip sent successfully.";
    }
    if (!walletConnected) {
      return "Connect your wallet to send a tip.";
    }
    if (!isCorrectNetwork) {
      return "Switch to Arc Testnet to send a tip.";
    }
    if (!hasContract) {
      return "ArcTipJar contract address is not configured.";
    }
    if (!hasCreator) {
      return "Recipient wallet is not configured for this tip jar.";
    }
    if (isCreatorWallet) {
      return "You are connected with the creator wallet. Use another wallet to test sending a tip.";
    }
    if (amountInBaseUnits <= BigInt(0)) {
      return "Enter an amount greater than 0.";
    }
    return "Ready to send USDC on Arc Testnet.";
  })();

  async function sendTip() {
    setError(null);

    if (disabledReason) {
      setError(disabledReason);
      return;
    }

    try {
      if (!isCorrectNetwork) {
        await switchChainAsync({ chainId: ARC_CHAIN_ID });
      }

      const spender = contractAddress as Address;
      const creator = creatorAddress as Address;

      setStatus("approving");
      const approveHash = await writeContract(config, {
        address: ARC_USDC_ADDRESS,
        abi: erc20Abi,
        functionName: "approve",
        args: [spender, amountInBaseUnits],
        chainId: ARC_CHAIN_ID,
      });

      setStatus("approve-confirming");
      await waitForTransactionReceipt(config, {
        hash: approveHash,
        chainId: ARC_CHAIN_ID,
      });

      setStatus("sending");
      const tipHash = await writeContract(config, {
        address: spender,
        abi: arcTipJarAbi,
        functionName: "tip",
        args: [creator, amountInBaseUnits, message],
        chainId: ARC_CHAIN_ID,
      });

      await waitForTransactionReceipt(config, {
        hash: tipHash,
        chainId: ARC_CHAIN_ID,
      });

      setStatus("sent");
      router.push(`/receipt/${tipHash}`);
    } catch (caughtError) {
      setStatus("idle");
      setError(getErrorMessage(caughtError));
    }
  }

  const buttonLabel =
    status === "approving"
      ? "Approving USDC..."
      : status === "approve-confirming"
        ? "Confirming approval..."
        : status === "sending"
          ? "Sending tip..."
          : status === "sent"
            ? "Tip sent"
            : "Send tip";

  return (
    <div>
      <h2 className="text-2xl font-semibold tracking-tight">Send a tip</h2>
      <p className="mt-1 text-sm text-slate-400">
        USDC to @{profile.username} on Arc Testnet, through the ArcTipJar
        contract.
      </p>

      <div className="mt-6 grid grid-cols-3 gap-3">
        {suggestedAmounts.map((suggestedAmount) => (
          <button
            key={suggestedAmount}
            type="button"
            onClick={() => setAmount(suggestedAmount)}
            aria-pressed={amount === suggestedAmount}
            className={`rounded-lg border px-3 py-4 text-center transition ${
              amount === suggestedAmount
                ? "border-accent/70 bg-accent/10"
                : "border-line bg-well hover:border-accent/40"
            }`}
          >
            <span className="block text-2xl font-semibold tabular-nums">
              {suggestedAmount}
            </span>
            <span className="text-xs font-medium text-slate-400">USDC</span>
          </button>
        ))}
      </div>

      <label className={`${labelClass} mt-5 block`} htmlFor="customAmount">
        Amount
      </label>
      <div className="relative mt-2">
        <input
          id="customAmount"
          name="customAmount"
          inputMode="decimal"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          placeholder="25"
          className={`${inputClass} pr-16 tabular-nums`}
        />
        <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm text-slate-500">
          USDC
        </span>
      </div>

      <label className={`${labelClass} mt-5 block`} htmlFor="message">
        Message <span className="font-normal text-slate-500">(optional)</span>
      </label>
      <textarea
        id="message"
        name="message"
        value={message}
        onChange={(event) => setMessage(event.target.value)}
        placeholder="Leave a note for the creator"
        className={`${inputClass} mt-2 min-h-24`}
      />
      <p className={`${hintClass} text-right tabular-nums`}>
        {messageBytes} / {MESSAGE_MAX_BYTES} bytes
      </p>

      {!walletConnected ? (
        <div className="mt-4">
          <ConnectWalletButton />
        </div>
      ) : !isCorrectNetwork ? (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => switchChainAsync({ chainId: ARC_CHAIN_ID })}
            className={primaryButtonClass}
          >
            Switch to Arc Testnet
          </button>
          <AddArcNetworkButton />
        </div>
      ) : null}

      <p
        className={`mt-5 rounded-lg border p-3 text-sm ${
          !disabledReason && !isBusy
            ? "border-emerald-300/25 bg-emerald-300/10 text-emerald-100"
            : "border-amber-300/25 bg-amber-300/10 text-amber-100"
        }`}
      >
        {statusMessage}
      </p>

      {status !== "idle" ? (
        <ol className="mt-4 flex items-center gap-2 text-xs font-medium">
          {tipSteps.map((step, index) => {
            const state = stepState(index, status);
            return (
              <li key={step} className="flex items-center gap-2">
                {index > 0 ? (
                  <span className="h-px w-6 bg-line" aria-hidden="true" />
                ) : null}
                <span
                  className={
                    state === "done"
                      ? "text-emerald-300"
                      : state === "current"
                        ? "text-accent"
                        : "text-slate-500"
                  }
                >
                  {index + 1}. {step}
                  {state === "done" ? " ✓" : ""}
                </span>
              </li>
            );
          })}
        </ol>
      ) : null}

      <button
        type="button"
        onClick={sendTip}
        disabled={Boolean(disabledReason) || isBusy}
        className={`${primaryButtonClass} mt-4 w-full`}
      >
        {buttonLabel}
      </button>

      {error ? (
        <p className="mt-3 rounded-lg border border-red-300/25 bg-red-300/10 p-3 text-sm text-red-100">
          {error}
        </p>
      ) : null}

      <p className="mt-4 text-center text-sm text-slate-500">
        Contract{" "}
        <AddressLink address={ARCTIPJAR_CONTRACT_ADDRESS} /> · Two wallet
        confirmations: approve, then send.
      </p>
    </div>
  );
}
