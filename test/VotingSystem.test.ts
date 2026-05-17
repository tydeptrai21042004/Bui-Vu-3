import { expect } from "chai";
import { ethers, network } from "hardhat";

async function deployVoting() {
  const [owner, alice, bob] = await ethers.getSigners();
  const VotingSystem = await ethers.getContractFactory("VotingSystem");
  const voting = await VotingSystem.deploy();
  return { voting, owner, alice, bob };
}

async function latestTime() {
  const block = await ethers.provider.getBlock("latest");
  if (!block) throw new Error("Cannot read latest block");
  return block.timestamp;
}

describe("VotingSystem", function () {
  it("deploys with the deployer as owner", async function () {
    const { voting, owner } = await deployVoting();
    expect(await voting.owner()).to.equal(owner.address);
  });

  it("creates a proposal with options, quorum, and metadata", async function () {
    const { voting } = await deployVoting();
    const endTime = (await latestTime()) + 3600;
    await expect(
      voting.createProposal("Choose roadmap", "votechain://roadmap", "Product", ["A", "B", "C"], endTime, 2)
    ).to.emit(voting, "ProposalCreated");

    expect(await voting.getProposalCount()).to.equal(1n);
    expect(await voting.getOptions(0)).to.deep.equal(["A", "B", "C"]);
    const proposal = await voting.getProposal(0);
    expect(proposal[0]).to.equal("Choose roadmap");
    expect(proposal[6]).to.equal(2n);
  });

  it("rejects invalid proposal inputs", async function () {
    const { voting } = await deployVoting();
    const endTime = (await latestTime()) + 3600;
    await expect(voting.createProposal("", "", "General", ["A", "B"], endTime, 0)).to.be.revertedWithCustomError(
      voting,
      "EmptyTitle"
    );
    await expect(voting.createProposal("Bad", "", "General", ["Only"], endTime, 0)).to.be.revertedWithCustomError(
      voting,
      "InvalidOptions"
    );
    await expect(voting.createProposal("Bad", "", "General", ["A", "B"], 1, 0)).to.be.revertedWithCustomError(
      voting,
      "InvalidDeadline"
    );
  });

  it("allows one vote per wallet and counts results", async function () {
    const { voting, alice, bob } = await deployVoting();
    const endTime = (await latestTime()) + 3600;
    await voting.createProposal("Budget", "votechain://budget", "Finance", ["Infra", "UX"], endTime, 2);

    await expect(voting.connect(alice).vote(0, 1)).to.emit(voting, "VoteCast");
    await voting.connect(bob).vote(0, 1);

    expect(await voting.hasVoted(0, alice.address)).to.equal(true);
    expect(await voting.getVoteCounts(0)).to.deep.equal([0n, 2n]);
    const winner = await voting.getWinner(0);
    expect(winner[0]).to.equal(1n);
    expect(winner[1]).to.equal(2n);
    expect(winner[2]).to.equal(false);

    await expect(voting.connect(alice).vote(0, 0)).to.be.revertedWithCustomError(voting, "AlreadyVoted");
  });

  it("rejects voting after the deadline", async function () {
    const { voting, alice } = await deployVoting();
    const endTime = (await latestTime()) + 20;
    await voting.createProposal("Short", "", "General", ["Yes", "No"], endTime, 0);
    await network.provider.send("evm_increaseTime", [30]);
    await network.provider.send("evm_mine");
    await expect(voting.connect(alice).vote(0, 0)).to.be.revertedWithCustomError(voting, "ProposalExpired");
  });

  it("closes a proposal after quorum even before deadline", async function () {
    const { voting, alice, bob } = await deployVoting();
    const endTime = (await latestTime()) + 3600;
    await voting.createProposal("Quorum", "", "Ops", ["Yes", "No"], endTime, 2);
    await voting.connect(alice).vote(0, 0);
    await voting.connect(bob).vote(0, 1);
    await expect(voting.closeProposal(0)).to.emit(voting, "ProposalClosed");
    const proposal = await voting.getProposal(0);
    expect(proposal[7]).to.equal(1n); // Closed
  });

  it("supports cancellation and metadata updates", async function () {
    const { voting } = await deployVoting();
    const endTime = (await latestTime()) + 3600;
    await voting.createProposal("Policy", "v1", "Governance", ["Accept", "Reject"], endTime, 0);
    await expect(voting.updateMetadataURI(0, "v2")).to.emit(voting, "MetadataUpdated");
    await expect(voting.cancelProposal(0, "duplicated")).to.emit(voting, "ProposalCancelled");
    await expect(voting.vote(0, 0)).to.be.revertedWithCustomError(voting, "ProposalNotActive");
  });
});
