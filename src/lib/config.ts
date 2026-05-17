export const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || "VoteChain";
export const SEPOLIA_CHAIN_ID = Number(process.env.NEXT_PUBLIC_SEPOLIA_CHAIN_ID || 11155111);
export const SEPOLIA_CHAIN_HEX = `0x${SEPOLIA_CHAIN_ID.toString(16)}`;
export const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || "";
export const EXPLORER_TX = "https://sepolia.etherscan.io/tx/";
export const EXPLORER_ADDRESS = "https://sepolia.etherscan.io/address/";
export const ZERO_ADDRESS = "0x0000000000000000000000000000000000000000";

export const STATUS_LABELS = ["Active", "Closed", "Cancelled"] as const;
export type ProposalStatusLabel = (typeof STATUS_LABELS)[number];
