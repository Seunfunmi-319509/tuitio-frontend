"use client";

import { useWallet } from "./WalletProvider";
import { shortAddress } from "@/lib/format";
import { CopyButton } from "./CopyButton";

export function WalletButton() {
  const { address, walletName, connecting, connect, disconnect } = useWallet();

  if (address) {
    return (
      <span className="inline-flex items-center gap-2 rounded-md bg-emerald-500/15 px-3 py-1.5 font-mono text-xs text-emerald-300">
        {walletName && (
          <span className="font-sans text-[10px] uppercase tracking-wide text-emerald-400/70">
            {walletName}
          </span>
        )}
        {shortAddress(address, 6)}
        <CopyButton value={address} label="Copy wallet address" />
        <button
          onClick={disconnect}
          className="font-sans text-[10px] text-emerald-400/70 hover:text-emerald-200"
          aria-label="Disconnect wallet"
        >
          Disconnect
        </button>
      </span>
    );
  }
  return (
    <button
      onClick={connect}
      disabled={connecting}
      className="rounded-md bg-white px-3 py-1.5 text-xs font-medium text-black transition hover:bg-neutral-200 disabled:opacity-50"
    >
      {connecting ? "Connecting…" : "Connect wallet"}
    </button>
  );
}
