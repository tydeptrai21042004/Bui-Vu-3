import { useMemo, useState } from "react";

export type ProposalDraft = {
  title: string;
  description: string;
  category: string;
  options: string[];
  hours: number;
  quorum: number;
};

const emptyDraft: ProposalDraft = {
  title: "",
  description: "",
  category: "Governance",
  options: ["Yes", "No"],
  hours: 24,
  quorum: 0
};

export default function CreateProposalModal({ open, onClose, onSubmit }: { open: boolean; onClose: () => void; onSubmit: (draft: ProposalDraft) => Promise<void> }) {
  const [draft, setDraft] = useState(emptyDraft);
  const [submitting, setSubmitting] = useState(false);
  const optionPreview = useMemo(() => draft.options.filter(Boolean).join(" · "), [draft.options]);
  if (!open) return null;

  const updateOption = (index: number, value: string) => {
    const options = [...draft.options];
    options[index] = value;
    setDraft({ ...draft, options });
  };

  return (
    <div className="modalOverlay">
      <div className="modalCard">
        <div className="panelHeader">
          <div>
            <div className="eyebrow">On-chain proposal</div>
            <h2 style={{ margin: "8px 0 0", fontSize: 34 }}>Create a professional voting proposal</h2>
          </div>
          <button className="btn" onClick={onClose}>Close</button>
        </div>
        <div className="formGrid">
          <label>Title<input className="input" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} placeholder="Quarterly budget allocation" /></label>
          <label>Category<input className="input" value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })} placeholder="Finance" /></label>
          <label className="formFull">Description<textarea className="textarea" value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} placeholder="Explain context, decision impact, and expected outcome." /></label>
          <label>Duration in hours<input className="input" type="number" min={1} value={draft.hours} onChange={(e) => setDraft({ ...draft, hours: Number(e.target.value) })} /></label>
          <label>Quorum<input className="input" type="number" min={0} value={draft.quorum} onChange={(e) => setDraft({ ...draft, quorum: Number(e.target.value) })} /></label>
          <div className="formFull">
            <div className="panelHeader"><strong>Options</strong><span className="small">{optionPreview}</span></div>
            {draft.options.map((option, index) => <input key={index} className="input" style={{ marginBottom: 8 }} value={option} onChange={(e) => updateOption(index, e.target.value)} placeholder={`Option ${index + 1}`} />)}
            <div className="actions">
              <button className="btn" onClick={() => setDraft({ ...draft, options: [...draft.options, ""] })} disabled={draft.options.length >= 8}>Add option</button>
              <button className="btn btnDanger" onClick={() => setDraft({ ...draft, options: draft.options.slice(0, -1) })} disabled={draft.options.length <= 2}>Remove option</button>
            </div>
          </div>
        </div>
        <div className="actions">
          <button
            className="btn btnPrimary"
            disabled={submitting}
            onClick={async () => {
              setSubmitting(true);
              try { await onSubmit({ ...draft, options: draft.options.filter(Boolean) }); setDraft(emptyDraft); onClose(); }
              finally { setSubmitting(false); }
            }}
          >{submitting ? "Creating..." : "Create on Sepolia"}</button>
          <button className="btn" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
}
