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

// Every activity view in the app reads the same trailing window of
// blocks, and every view labels that window so totals are never
// presented as all-time figures.
export const TIP_LOG_BLOCK_RANGE = BigInt(9000);
export const TIP_LOG_BLOCK_RANGE_LABEL = "9,000";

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

type FetchTipEventsOptions = {
  // When set, only tips received by this wallet are returned. TipSent
  // indexes the creator parameter, so the filter runs onchain.
  creator?: Address;
};

export async function fetchTipEvents({
  creator,
}: FetchTipEventsOptions = {}): Promise<TipEvent[]> {
  const blockNumber = await publicClient.getBlockNumber();
  const fromBlock =
    blockNumber > TIP_LOG_BLOCK_RANGE
      ? blockNumber - TIP_LOG_BLOCK_RANGE
      : BigInt(0);

  const logs = await publicClient.getLogs({
    address: ARCTIPJAR_CONTRACT_ADDRESS,
    event: tipSentEvent,
    args: creator ? { creator } : undefined,
    fromBlock,
    toBlock: "latest",
  });

  return logs
    .map((log) => ({
      sender: log.args.sender ?? "",
      creator: log.args.creator ?? "",
      amount: log.args.amount ?? BigInt(0),
      message: log.args.message ?? "",
      timestamp: log.args.timestamp ?? BigInt(0),
      txHash: log.transactionHash,
      blockNumber: log.blockNumber,
      logIndex: log.logIndex,
    }))
    .filter((event) => event.sender && event.creator)
    .sort((left, right) => {
      if (left.blockNumber === right.blockNumber) {
        return right.logIndex - left.logIndex;
      }

      return left.blockNumber > right.blockNumber ? -1 : 1;
    });
}
