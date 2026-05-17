import type { ReactNode } from "react";
import { clsx } from "clsx";
import { EXPLORER_TX } from "@/lib/config";
import { shortenAddress } from "@/lib/validation";

export type Toast = { id: string; title: string; message?: string; type?: "good" | "bad" | "warn" };
export type TxRecord = { hash: string; action: string; status: string; wallet_address?: string; walletAddress?: string; created_at?: string; createdAt?: string };

export function StatCard({ label, value, delta }: { label: string; value: string | number; delta?: string }) {
  return (
    <div className="card stat">
      <div className="statLabel">{label}</div>
      <div className="statValue">{value}</div>
      {delta ? <div className="statDelta">{delta}</div> : null}
    </div>
  );
}

export function Pill({ children, tone = "" }: { children: ReactNode; tone?: "good" | "warn" | "bad" | "" }) {
  return <span className={clsx("pill", tone)}>{children}</span>;
}

export function ToastStack({ toasts }: { toasts: Toast[] }) {
  return (
    <div className="toastStack">
      {toasts.map((toast) => (
        <div key={toast.id} className={clsx("toast", toast.type)}>
          <strong>{toast.title}</strong>
          {toast.message ? <div className="small">{toast.message}</div> : null}
        </div>
      ))}
    </div>
  );
}

export function ActivityTimeline({ transactions }: { transactions: TxRecord[] }) {
  if (!transactions.length) return <div className="empty">No transactions recorded yet.</div>;
  return (
    <div className="timeline">
      {transactions.map((tx) => (
        <div className="timelineItem" key={tx.hash}>
          <strong>{tx.action.toUpperCase()} · {tx.status}</strong>
          <span className="small">{shortenAddress(tx.wallet_address || tx.walletAddress)} · {new Date(tx.created_at || tx.createdAt || Date.now()).toLocaleString()}</span>
          <br />
          <a className="small" href={`${EXPLORER_TX}${tx.hash}`} target="_blank">Open transaction</a>
        </div>
      ))}
    </div>
  );
}
