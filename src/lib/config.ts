export const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || "VoteChain";
export const SEPOLIA_CHAIN_ID = Number(process.env.NEXT_PUBLIC_SEPOLIA_CHAIN_ID || process.env.NEXT_PUBLIC_CHAIN_ID || 31337);
export const SEPOLIA_CHAIN_HEX = `0x${SEPOLIA_CHAIN_ID.toString(16)}`;
export const CHAIN_NAME = process.env.NEXT_PUBLIC_CHAIN_NAME || (SEPOLIA_CHAIN_ID === 31337 ? "Hardhat Localhost" : "Ethereum Sepolia");
export const CHAIN_RPC_URL = process.env.NEXT_PUBLIC_CHAIN_RPC_URL || (SEPOLIA_CHAIN_ID === 31337 ? "http://127.0.0.1:8545" : "https://rpc.sepolia.org");
export const CHAIN_EXPLORER_URL = process.env.NEXT_PUBLIC_CHAIN_EXPLORER_URL || (SEPOLIA_CHAIN_ID === 31337 ? "" : "https://sepolia.etherscan.io");
export const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || "";
export const EXPLORER_TX = CHAIN_EXPLORER_URL ? `${CHAIN_EXPLORER_URL}/tx/` : "#";
export const EXPLORER_ADDRESS = CHAIN_EXPLORER_URL ? `${CHAIN_EXPLORER_URL}/address/` : "#";
export const ZERO_ADDRESS = "0x0000000000000000000000000000000000000000";

export const STATUS_LABELS = ["Active", "Closed", "Cancelled"] as const;
export type ProposalStatusLabel = (typeof STATUS_LABELS)[number];
