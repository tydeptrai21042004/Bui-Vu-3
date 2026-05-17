import { useMemo, useState } from "react";
import { Pill } from "./StatusWidgets";

export type ProposalView = {
  id?: number;
  contract_proposal_id?: number;
  contractProposalId?: number;
  title: string;
  description: string;
  category: string;
  options: string[] | string;
  status: string;
  end_time?: number;
  endTime?: number;
  voteCounts?: number[] | string;
  counts?: number[] | string;
  hasVoted?: boolean;
};

function normalizeStringArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map(String);
  }

  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) {
        return parsed.map(String);
      }
    } catch {
      return value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
    }
  }

  return [];
}

function normalizeNumberArray(value: unknown, fallbackLength = 0): number[] {
  if (Array.isArray(value)) {
    return value.map((item) => Number(item) || 0);
  }

  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) {
        return parsed.map((item) => Number(item) || 0);
      }
    } catch {
      return Array.from({ length: fallbackLength }, () => 0);
    }
  }

  return Array.from({ length: fallbackLength }, () => 0);
}

export default function ProposalBoard({
  proposals,
  onVote,
  onClose
}: {
  proposals: ProposalView[];
  onVote: (proposalId: number, optionIndex: number) => Promise<void>;
  onClose: (proposalId: number) => Promise<void>;
}) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [category, setCategory] = useState("all");

  const categories = useMemo(
    () => ["all", ...Array.from(new Set(proposals.map((p) => p.category).filter(Boolean)))],
    [proposals]
  );

  const filtered = proposals.filter((p) => {
    const term = `${p.title} ${p.description} ${p.category}`.toLowerCase();
    return (
      term.includes(search.toLowerCase()) &&
      (status === "all" || p.status === status) &&
      (category === "all" || p.category === category)
    );
  });

  return (
    <div className="card">
      <div className="panelHeader">
        <div>
          <div className="panelTitle">Proposal board</div>
          <div className="small">
            Search, vote, inspect results, and close proposals after quorum/deadline.
          </div>
        </div>
        <Pill>{filtered.length} shown</Pill>
      </div>

      <div className="filters">
        <input
          className="input"
          placeholder="Search proposal..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select className="select" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="all">All status</option>
          <option value="active">Active</option>
          <option value="closed">Closed</option>
          <option value="cancelled">Cancelled</option>
        </select>

        <select className="select" value={category} onChange={(e) => setCategory(e.target.value)}>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div className="options">
        {filtered.length === 0 ? (
          <div className="empty">No proposals match the current filters.</div>
        ) : null}

        {filtered.map((proposal) => {
          const proposalId = Number(proposal.contract_proposal_id ?? proposal.contractProposalId ?? 0);
          const options = normalizeStringArray(proposal.options);
          const counts = normalizeNumberArray(proposal.voteCounts ?? proposal.counts, options.length);
          const total = counts.reduce((a, b) => a + b, 0) || 1;

          return (
            <article className="proposal" key={`${proposalId}-${proposal.title}`}>
              <div className="proposalTop">
                <div>
                  <h3>{proposal.title}</h3>
                  <p>{proposal.description}</p>
                </div>

                <div style={{ display: "grid", gap: 8, justifyItems: "end" }}>
                  <Pill
                    tone={
                      proposal.status === "active"
                        ? "good"
                        : proposal.status === "closed"
                        ? "warn"
                        : "bad"
                    }
                  >
                    {proposal.status}
                  </Pill>
                  <span className="small">
                    #{proposalId} · {proposal.category}
                  </span>
                </div>
              </div>

              <div className="options">
                {options.length === 0 ? (
                  <div className="empty">No options found for this proposal.</div>
                ) : null}

                {options.map((option, index) => {
                  const pct = Math.round(((counts[index] || 0) / total) * 100);

                  return (
                    <div className="option" key={option + index}>
                      <div className="optionRow">
                        <strong>{option}</strong>
                        <span>
                          {counts[index] || 0} votes · {pct}%
                        </span>
                      </div>

                      <div className="bar">
                        <span style={{ width: `${pct}%` }} />
                      </div>

                      <div className="actions" style={{ marginTop: 10 }}>
                        <button
                          className="btn btnPrimary"
                          disabled={proposal.status !== "active" || proposal.hasVoted}
                          onClick={() => onVote(proposalId, index)}
                        >
                          {proposal.hasVoted ? "Already voted" : "Vote"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="actions">
                <button
                  className="btn"
                  onClick={() => onClose(proposalId)}
                  disabled={proposal.status !== "active"}
                >
                  Close proposal
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}