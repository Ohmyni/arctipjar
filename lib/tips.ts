import {
  createPublicClient,
  http,
  parseAbiItem,
  type Address,
} from "viem";
import { arc } from "@/lib/chains";
import { ARC_RPC_URL, ARCTIPJAR_CONTRACT_ADDRESS } from "@/lib/contracts";

const tipSentEvent = parseAbiItem(
  "event TipSent(address indexed sender, address indexed creator, uint256 amount, string message, uint256 timestamp)",
);

export const publicClient = createPublicClient({
  chain: arc,
  transport: http(ARC_RPC_URL),
});

// Every activity view in the app reads TipSent logs through this module,
// and every view labels the window it actually scanned so totals are
// never presented as all-time figures.
//
// A scan starts with the trailing TIP_LOG_BLOCK_RANGE blocks. If that
// window holds no tips for the query, the scan keeps walking backward
// one chunk at a time until it finds tips or reaches
// TIP_LOG_MAX_SCAN_BLOCKS. 9,000 blocks is roughly 2.5 hours on Arc, so
// the 108,000-block cap reaches back about 30 hours: far enough that a
// day of quiet chain no longer makes the product look dead, while a
// cold scan stays bounded at 12 getLogs calls.
export const TIP_LOG_BLOCK_RANGE = BigInt(9000);
export const TIP_LOG_MAX_SCAN_BLOCKS = BigInt(108000);

// Results are shared through a short-lived module cache: simultaneous
// callers for the same query join one in-flight scan, and repeat loads
// inside the TTL cost no RPC calls at all. The TTL stays below the
// shortest auto-refresh interval (15s on the dashboard) so scheduled
// refreshes always fetch fresh data.
const TIP_EVENTS_CACHE_TTL_MS = 10000;

export type TipEvent = {
  sender: string;
  creator: string;
  amount: bigint;
  message: string;
  timestamp: bigint;
  txHash: string;
  blockNumber: bigint;
  logIndex: number;
};

export type TipEventsResult = {
  events: TipEvent[];
  // Blocks actually covered by the scan that produced these events.
  // Equals the number in every scope label the UI renders.
  scannedBlocks: bigint;
  scannedBlocksLabel: string;
};

type FetchTipEventsOptions = {
  // When set, only tips received by this wallet are returned. TipSent
  // indexes the creator parameter, so the filter runs onchain.
  creator?: Address;
};

export function formatBlockCount(blocks: bigint) {
  return blocks.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

function toTipEvent(log: {
  args: {
    sender?: Address;
    creator?: Address;
    amount?: bigint;
    message?: string;
    timestamp?: bigint;
  };
  transactionHash: string;
  blockNumber: bigint;
  logIndex: number;
}): TipEvent {
  return {
    sender: log.args.sender ?? "",
    creator: log.args.creator ?? "",
    amount: log.args.amount ?? BigInt(0),
    message: log.args.message ?? "",
    timestamp: log.args.timestamp ?? BigInt(0),
    txHash: log.transactionHash,
    blockNumber: log.blockNumber,
    logIndex: log.logIndex,
  };
}

function sortTipEvents(events: TipEvent[]) {
  return events.sort((left, right) => {
    if (left.blockNumber === right.blockNumber) {
      return right.logIndex - left.logIndex;
    }

    return left.blockNumber > right.blockNumber ? -1 : 1;
  });
}

async function scanTipEvents({
  creator,
}: FetchTipEventsOptions): Promise<TipEventsResult> {
  const latestBlock = await publicClient.getBlockNumber();
  const events: TipEvent[] = [];
  let scannedBlocks = BigInt(0);
  let chunkEnd = latestBlock;

  // Chunks are fetched newest first and appended, never refetched: the
  // walk stops as soon as one chunk yields a tip, and every chunk
  // before it was empty, so the returned events cover the whole
  // scanned range and totals over them stay honest.
  while (scannedBlocks < TIP_LOG_MAX_SCAN_BLOCKS) {
    const remaining = TIP_LOG_MAX_SCAN_BLOCKS - scannedBlocks;
    const chunkSize =
      remaining < TIP_LOG_BLOCK_RANGE ? remaining : TIP_LOG_BLOCK_RANGE;
    const chunkStart =
      chunkEnd >= chunkSize - BigInt(1)
        ? chunkEnd - (chunkSize - BigInt(1))
        : BigInt(0);

    const logs = await publicClient.getLogs({
      address: ARCTIPJAR_CONTRACT_ADDRESS,
      event: tipSentEvent,
      args: creator ? { creator } : undefined,
      fromBlock: chunkStart,
      toBlock: chunkEnd,
    });

    const chunkEvents = logs
      .map(toTipEvent)
      .filter((event) => event.sender && event.creator);

    events.push(...chunkEvents);
    scannedBlocks += chunkEnd - chunkStart + BigInt(1);

    if (chunkEvents.length > 0 || chunkStart === BigInt(0)) {
      break;
    }

    chunkEnd = chunkStart - BigInt(1);
  }

  return {
    events: sortTipEvents(events),
    scannedBlocks,
    scannedBlocksLabel: formatBlockCount(scannedBlocks),
  };
}

type TipEventsCacheEntry = {
  promise: Promise<TipEventsResult>;
  expiresAt: number;
};

const tipEventsCache = new Map<string, TipEventsCacheEntry>();

export function fetchTipEvents(
  options: FetchTipEventsOptions = {},
): Promise<TipEventsResult> {
  const cacheKey = options.creator
    ? `creator:${options.creator.toLowerCase()}`
    : "all";
  const cached = tipEventsCache.get(cacheKey);

  if (cached && cached.expiresAt > Date.now()) {
    return cached.promise;
  }

  const entry: TipEventsCacheEntry = {
    promise: scanTipEvents(options),
    expiresAt: Date.now() + TIP_EVENTS_CACHE_TTL_MS,
  };
  tipEventsCache.set(cacheKey, entry);

  // A failed scan is never cached: the next caller retries the RPC
  // instead of inheriting the failure for the rest of the TTL.
  entry.promise.catch(() => {
    if (tipEventsCache.get(cacheKey) === entry) {
      tipEventsCache.delete(cacheKey);
    }
  });

  return entry.promise;
}
