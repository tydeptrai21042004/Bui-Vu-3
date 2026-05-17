import { z } from "zod";

export const addressSchema = z.string().regex(/^0x[a-fA-F0-9]{40}$/, "Invalid EVM address").transform((v) => v.toLowerCase());
export const txHashSchema = z.string().regex(/^0x[a-fA-F0-9]{64}$/, "Invalid transaction hash");

export const proposalInputSchema = z.object({
  contractProposalId: z.coerce.number().int().nonnegative().optional(),
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().min(10).max(3000),
  category: z.string().trim().min(2).max(50),
  options: z.array(z.string().trim().min(1).max(80)).min(2).max(8),
  endTime: z.coerce.number().int().positive(),
  quorum: z.coerce.number().int().min(0).max(1000000),
  creatorAddress: addressSchema.optional(),
  metadataURI: z.string().trim().max(500).optional(),
  status: z.enum(["active", "closed", "cancelled"]).default("active")
});

export const transactionSchema = z.object({
  hash: txHashSchema,
  contractProposalId: z.coerce.number().int().nonnegative().optional(),
  action: z.enum(["create", "vote", "close", "cancel", "metadata"]),
  walletAddress: addressSchema,
  status: z.enum(["pending", "success", "failed", "rejected"]),
  errorMessage: z.string().max(1000).optional()
});

export const optimizationMetricSchema = z.object({
  name: z.string().min(2).max(80),
  beforeValue: z.coerce.number(),
  afterValue: z.coerce.number(),
  unit: z.string().min(1).max(20),
  note: z.string().max(500).optional()
});

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "")
    .slice(0, 80);
}

export function unixFromHours(hours: number) {
  return Math.floor(Date.now() / 1000) + Math.max(1, Math.floor(hours)) * 3600;
}

export function shortenAddress(address?: string | null) {
  if (!address) return "Not connected";
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}
