import { BrowserProvider, Contract, ethers } from "ethers";
import { CHAIN_EXPLORER_URL, CHAIN_NAME, CHAIN_RPC_URL, CONTRACT_ADDRESS, SEPOLIA_CHAIN_HEX, SEPOLIA_CHAIN_ID } from "./config";
import { VOTING_SYSTEM_ABI } from "@/contracts/VotingSystemAbi";

declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
      on?: (event: string, cb: (...args: unknown[]) => void) => void;
      removeListener?: (event: string, cb: (...args: unknown[]) => void) => void;
    };
  }
}

export function requireEthereum() {
  if (typeof window === "undefined" || !window.ethereum) {
    throw new Error("MetaMask is not available. Install MetaMask and refresh the page.");
  }
  return window.ethereum;
}

export async function connectWallet() {
  const eth = requireEthereum();
  const accounts = (await eth.request({ method: "eth_requestAccounts" })) as string[];
  if (!accounts?.[0]) throw new Error("No wallet account returned by MetaMask.");
  return accounts[0];
}

export async function switchToSepolia() {
  const eth = requireEthereum();
  try {
    await eth.request({ method: "wallet_switchEthereumChain", params: [{ chainId: SEPOLIA_CHAIN_HEX }] });
  } catch (error: any) {
    if (error?.code === 4902) {
      await eth.request({
        method: "wallet_addEthereumChain",
        params: [
          {
            chainId: SEPOLIA_CHAIN_HEX,
            chainName: CHAIN_NAME,
            nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
            rpcUrls: [CHAIN_RPC_URL],
            blockExplorerUrls: CHAIN_EXPLORER_URL ? [CHAIN_EXPLORER_URL] : []
          }
        ]
      });
    } else {
      throw error;
    }
  }
}

export async function getProvider() {
  return new BrowserProvider(requireEthereum());
}

export async function assertCorrectChain() {
  const provider = await getProvider();
  const network = await provider.getNetwork();
  if (Number(network.chainId) !== SEPOLIA_CHAIN_ID) {
    throw new Error(`Wrong network. Please switch to ${CHAIN_NAME} (${SEPOLIA_CHAIN_ID}).`);
  }
}

export async function getReadContract() {
  await assertCorrectChain();
  const provider = await getProvider();
  if (!CONTRACT_ADDRESS) throw new Error("NEXT_PUBLIC_CONTRACT_ADDRESS is missing.");
  return new Contract(CONTRACT_ADDRESS, VOTING_SYSTEM_ABI, provider);
}

export async function getWriteContract() {
  await assertCorrectChain();
  const provider = await getProvider();
  const signer = await provider.getSigner();
  if (!CONTRACT_ADDRESS) throw new Error("NEXT_PUBLIC_CONTRACT_ADDRESS is missing.");
  return new Contract(CONTRACT_ADDRESS, VOTING_SYSTEM_ABI, signer);
}

export function describeWalletError(error: any) {
  const code = error?.code;
  const message = String(error?.shortMessage || error?.reason || error?.message || "Unknown blockchain error");
  if (code === 4001) return "Transaction rejected by user.";
  if (message.includes("insufficient funds")) return "Not enough ETH for gas on the selected network. Use a funded Hardhat account locally or use a Sepolia faucet.";
  if (message.includes("ProposalExpired")) return "This proposal is already expired.";
  if (message.includes("AlreadyVoted")) return "This wallet has already voted for this proposal.";
  if (message.includes("ProposalNotActive")) return "This proposal is not active.";
  if (message.includes("network") || message.includes("chain")) return `Wrong network or RPC issue. Please switch to ${CHAIN_NAME}.`;
  return message;
}

export function parseCreatedProposalId(receipt: ethers.TransactionReceipt, contract: Contract) {
  for (const log of receipt.logs) {
    try {
      const parsed = contract.interface.parseLog(log);
      if (parsed?.name === "ProposalCreated") return Number(parsed.args.proposalId);
    } catch {}
  }
  return null;
}
