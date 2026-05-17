import { describe, expect, it } from "vitest";
import { describeWalletError } from "./chain";

describe("wallet error mapping", () => {
  it("maps user rejection", () => {
    expect(describeWalletError({ code: 4001 })).toContain("rejected");
  });

  it("maps already voted custom error", () => {
    expect(describeWalletError({ message: "execution reverted: AlreadyVoted" })).toContain("already voted");
  });
});
