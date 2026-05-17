"use client";

import { useEffect, useMemo, useState } from "react";
import CreateProposalModal, { ProposalDraft } from "./CreateProposalModal";
import ProposalBoard, { ProposalView } from "./ProposalBoard";
import WalletDock from "./WalletDock";
import { ActivityTimeline, StatCard, Toast, ToastStack } from "./StatusWidgets";
import { api } from "@/lib/api";
import { CONTRACT_ADDRESS, EXPLORER_ADDRESS } from "@/lib/config";
import { connectWallet, describeWalletError, getProvider, getReadContract, getWriteContract, parseCreatedProposalId, switchToSepolia } from "@/lib/chain";
import { slugify, unixFromHours } from "@/lib/validation";

type Tx = { hash: string; action: string; status: string; wallet_address?: string; created_at?: string };
type Analytics = { proposals: number; transactions: number; rpcCalls: number; optimizations: Array<{ name: string; before_value: number; after_value: number; unit: string }> };

export default function Dashboard() {
  const [account, setAccount] = useState<string | null>(null);
  const [networkOk, setNetworkOk] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [proposals, setProposals] = useState<ProposalView[]>([]);
  const [txs, setTxs] = useState<Tx[]>([]);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [loading, setLoading] = useState(true);

  const activeCount = useMemo(() => proposals.filter((p) => p.status === "active").length, [proposals]);
  const totalVotes = useMemo(() => proposals.reduce((sum, p) => sum + (p.voteCounts || []).reduce((a, b) => a + b, 0), 0), [proposals]);

  const toast = (title: string, message?: string, type: Toast["type"] = "good") => {
    const id = crypto.randomUUID();
    setToasts((items) => [...items, { id, title, message, type }]);
    setTimeout(() => setToasts((items) => items.filter((item) => item.id !== id)), 5200);
  };

  async function refreshData(wallet = account) {
    setLoading(true);
    const [proposalRes, txRes, analyticsRes] = await Promise.all([
      api<{ proposals: ProposalView[] }>("/api/proposals"),
      api<{ transactions: Tx[] }>("/api/transactions"),
      api<Analytics>("/api/analytics")
    ]);
    let dbProposals = proposalRes.ok ? proposalRes.data.proposals : [];

    try {
      const contract = await getReadContract();
      dbProposals = await Promise.all(dbProposals.map(async (p) => {
        const pid = Number(p.contract_proposal_id ?? p.contractProposalId ?? 0);
        const [counts, voted] = await Promise.all([
          contract.getVoteCounts(pid),
          wallet ? contract.hasVoted(pid, wallet) : Promise.resolve(false)
        ]);
        return { ...p, voteCounts: counts.map((v: bigint) => Number(v)), hasVoted: Boolean(voted) };
      }));
    } catch {
      // The app remains usable from the DB cache even when RPC is temporarily unavailable.
    }

    setProposals(dbProposals);
    if (txRes.ok) setTxs(txRes.data.transactions);
    if (analyticsRes.ok) setAnalytics(analyticsRes.data);
    setLoading(false);
  }

  useEffect(() => { refreshData(null); }, []);

  async function handleConnect() {
    try {
      const address = await connectWallet();
      setAccount(address);
      setNetworkOk(true);
      toast("Wallet connected", address);
      await refreshData(address);
    } catch (error) {
      toast("Wallet connection failed", describeWalletError(error), "bad");
    }
  }

  async function handleSwitch() {
    try { await switchToSepolia(); setNetworkOk(true); toast("Switched to Sepolia"); }
    catch (error) { toast("Network switch failed", describeWalletError(error), "bad"); }
  }

  async function handleLogin() {
    if (!account) return;
    try {
      const nonceRes = await api<{ message: string }>("/api/auth/nonce", { method: "POST", body: JSON.stringify({ address: account }) });
      if (!nonceRes.ok) throw new Error(nonceRes.error);
      const provider = await getProvider();
      const signer = await provider.getSigner();
      const signature = await signer.signMessage(nonceRes.data.message);
      const verify = await api("/api/auth/verify", { method: "POST", body: JSON.stringify({ address: account, signature }) });
      if (!verify.ok) throw new Error(verify.error);
      toast("Signed in", "Backend verified your wallet signature.");
    } catch (error) { toast("Login failed", describeWalletError(error), "bad"); }
  }

  async function recordTx(hash: string, action: string, status: string, proposalId?: number, errorMessage?: string, wallet = account) {
    if (!wallet) return;
    await api("/api/transactions", { method: "POST", body: JSON.stringify({ hash, action, status, contractProposalId: proposalId, walletAddress: wallet, errorMessage }) });
    await refreshData(wallet);
  }

  async function createProposal(draft: ProposalDraft) {
    try {
      draft = {
        ...draft,
        title: draft.title.trim(),
        description: draft.description.trim(),
        category: draft.category.trim(),
        options: draft.options.map((o) => o.trim()).filter(Boolean)
      };

      if (draft.title.length < 3) throw new Error("Title must have at least 3 characters.");
      if (draft.description.length < 10) throw new Error("Description must have at least 10 characters.");
      if (draft.category.length < 2) throw new Error("Category must have at least 2 characters.");
      if (draft.options.length < 2) throw new Error("You need at least 2 non-empty options.");
      if (draft.hours < 1) throw new Error("Duration must be at least 1 hour.");

      let activeAccount = account;
      if (!activeAccount) {
        activeAccount = await connectWallet();
        setAccount(activeAccount);
      }
      await handleSwitch();
      const contract = await getWriteContract();
      const endTime = unixFromHours(draft.hours);
      const metadataURI = `votechain://${slugify(draft.title)}-${Date.now()}`;
      toast("Waiting for MetaMask", "Confirm createProposal transaction.", "warn");
      const tx = await contract.createProposal(draft.title, metadataURI, draft.category, draft.options, endTime, draft.quorum);
      toast("Transaction submitted", tx.hash, "warn");
      await recordTx(tx.hash, "create", "pending", undefined, undefined, activeAccount);
      const receipt = await tx.wait();
      const proposalId = parseCreatedProposalId(receipt, contract) ?? 0;
      const saved = await api("/api/proposals", { method: "POST", body: JSON.stringify({ contractProposalId: proposalId, title: draft.title, description: draft.description, category: draft.category, options: draft.options, endTime, quorum: draft.quorum, creatorAddress: activeAccount, metadataURI, status: "active" }) });
      if (!saved.ok) throw new Error(saved.error);
      await recordTx(tx.hash, "create", "success", proposalId, undefined, activeAccount);
      toast("Proposal created", `On-chain ID #${proposalId}`);
    } catch (error) { toast("Create failed", describeWalletError(error), "bad"); }
  }

  async function vote(proposalId: number, optionIndex: number) {
    try {
      await handleSwitch();
      const contract = await getWriteContract();
      toast("Waiting for MetaMask", "Confirm vote transaction.", "warn");
      const tx = await contract.vote(proposalId, optionIndex);
      await recordTx(tx.hash, "vote", "pending", proposalId);
      toast("Vote pending", tx.hash, "warn");
      await tx.wait();
      await recordTx(tx.hash, "vote", "success", proposalId);
      toast("Vote confirmed", `Proposal #${proposalId}`);
    } catch (error) { toast("Vote failed", describeWalletError(error), "bad"); }
  }

  async function closeProposal(proposalId: number) {
    try {
      await handleSwitch();
      const contract = await getWriteContract();
      const tx = await contract.closeProposal(proposalId);
      await recordTx(tx.hash, "close", "pending", proposalId);
      await tx.wait();
      await api(`/api/proposals/${proposalId}`, { method: "PATCH", body: JSON.stringify({ status: "closed" }) });
      await recordTx(tx.hash, "close", "success", proposalId);
      toast("Proposal closed", `Proposal #${proposalId}`);
    } catch (error) { toast("Close failed", describeWalletError(error), "bad"); }
  }

  return (
    <main className="shell">
      <div className="container">
        <nav className="nav">
          <div className="logo"><span className="logoMark">✓</span><span>VoteChain Pro</span></div>
          <div className="navLinks"><a href="#proposals">Proposals</a><a href="#analytics">Analytics</a><a href="#activity">Transactions</a><a href="#evidence">Evidence</a></div>
          <button className="btn btnPrimary" onClick={() => setModalOpen(true)}>New proposal</button>
        </nav>

        <section className="hero">
          <div className="heroCard">
            <div className="eyebrow">Ethereum Sepolia · Vercel full-stack · Professional FE</div>
            <h1>Transparent internal decisions, verified on-chain.</h1>
            <p className="lead">VoteChain combines a polished dashboard, Vercel backend functions, Postgres storage, MetaMask login, and a Solidity voting contract deployed to Ethereum Sepolia.</p>
            <div className="actions"><button className="btn btnPrimary" onClick={() => setModalOpen(true)}>Create proposal</button><a className="btn" href={`${EXPLORER_ADDRESS}${CONTRACT_ADDRESS}`} target="_blank">Open contract</a></div>
          </div>
          <WalletDock account={account} networkOk={networkOk} contractAddress={CONTRACT_ADDRESS} onConnect={handleConnect} onSwitch={handleSwitch} onLogin={handleLogin} />
        </section>

        <section className="grid" id="analytics">
          <div className="span3"><StatCard label="Total proposals" value={analytics?.proposals ?? proposals.length} delta={loading ? "Syncing..." : "DB + contract cache"} /></div>
          <div className="span3"><StatCard label="Active proposals" value={activeCount} delta="Ready for voting" /></div>
          <div className="span3"><StatCard label="Total votes" value={totalVotes} delta="Read from smart contract" /></div>
          <div className="span3"><StatCard label="RPC calls logged" value={analytics?.rpcCalls ?? 0} delta="Report evidence" /></div>
        </section>

        <section className="grid" style={{ marginTop: 18 }}>
          <div className="span8" id="proposals"><ProposalBoard proposals={proposals} onVote={vote} onClose={closeProposal} /></div>
          <div className="span4" id="activity"><div className="card"><div className="panelHeader"><div><div className="panelTitle">Transaction timeline</div><div className="small">Pending, success, rejected, and failed records for demo.</div></div></div><ActivityTimeline transactions={txs} /></div></div>
        </section>

        <section className="card" id="evidence" style={{ marginTop: 18 }}>
          <div className="panelHeader"><div><div className="panelTitle">Optimization evidence panel</div><div className="small">Use this table in the report: Lighthouse, bundle size, LCP, and RPC-call reduction.</div></div><button className="btn" onClick={() => refreshData(account)}>Refresh</button></div>
          <table className="table"><thead><tr><th>Metric</th><th>Before</th><th>After</th><th>Unit</th></tr></thead><tbody>{(analytics?.optimizations || []).map((m) => <tr key={m.name}><td>{m.name}</td><td>{m.before_value}</td><td>{m.after_value}</td><td>{m.unit}</td></tr>)}{!analytics?.optimizations?.length ? <tr><td colSpan={4}>No optimization metrics yet. Add rows through /api/analytics after Lighthouse tests.</td></tr> : null}</tbody></table>
        </section>
      </div>
      <CreateProposalModal open={modalOpen} onClose={() => setModalOpen(false)} onSubmit={createProposal} />
      <ToastStack toasts={toasts} />
    </main>
  );
}
