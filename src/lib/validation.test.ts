import { describe, expect, it } from "vitest";
import { proposalInputSchema, shortenAddress, slugify, unixFromHours } from "./validation";

describe("validation utilities", () => {
  it("validates a professional proposal payload", () => {
    const parsed = proposalInputSchema.parse({
      title: "Quarterly budget direction",
      description: "Choose the budget direction for the next quarter.",
      category: "Finance",
      options: ["Infrastructure", "Product", "Research"],
      endTime: unixFromHours(24),
      quorum: 2,
      creatorAddress: "0x0000000000000000000000000000000000000001"
    });
    expect(parsed.options).toHaveLength(3);
  });

  it("rejects one-option proposals", () => {
    expect(() =>
      proposalInputSchema.parse({ title: "Bad", description: "Too few choices", category: "Ops", options: ["Only"], endTime: 10, quorum: 0 })
    ).toThrow();
  });

  it("formats slugs and addresses", () => {
    expect(slugify("Internal Voting 2026!")) .toBe("internal-voting-2026");
    expect(shortenAddress("0x1234567890123456789012345678901234567890")).toBe("0x1234...7890");
  });
});
