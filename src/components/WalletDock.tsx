import { Pill } from "./StatusWidgets";
import { shortenAddress } from "@/lib/validation";

export default function WalletDock({
  account,
  networkOk,
  contractAddress,
  onConnect,
  onSwitch,
  onLogin
}: {
  account: string | null;
  networkOk: boolean;
  contractAddress: string;
  onConnect: () => void;
  onSwitch: () => void;
  onLogin: () => void;
}) {
  return (
    <div className="card walletBox">
      <div className="panelHeader">
        <div>
          <div className="panelTitle">Wallet & Sepolia</div>
          <div className="small">MetaMask authentication, network guard, and contract target.</div>
        </div>
        <Pill tone={account ? "good" : "warn"}>{account ? "Connected" : "Disconnected"}</Pill>
      </div>
      <div className="pill">Wallet: {shortenAddress(account)}</div>
      <div className="pill">Contract: {shortenAddress(contractAddress)}</div>
      <Pill tone={networkOk ? "good" : "bad"}>{networkOk ? "Ethereum Sepolia" : "Wrong / unknown network"}</Pill>
      <div className="actions">
        <button className="btn btnPrimary" onClick={onConnect}>Connect wallet</button>
        <button className="btn" onClick={onSwitch}>Switch Sepolia</button>
        <button className="btn btnGhost" onClick={onLogin} disabled={!account}>Sign login</button>
      </div>
    </div>
  );
}
