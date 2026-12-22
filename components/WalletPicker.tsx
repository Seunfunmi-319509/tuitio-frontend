"use client";

// Wallet selection modal shown at connect time. It detects which Stellar
// wallet extensions are installed each time it opens (extensions inject after
// page load) and offers an install link for the rest.

import { useEffect, useRef, useState } from "react";
import { WALLETS, detectWallets, type WalletAdapter, type WalletId } from "@/lib/wallets";

export function WalletPicker({
  connecting,
  error,
  onSelect,
  onClose,
  wallets = WALLETS,
}: {
  connecting: boolean;
  error: string | null;
  onSelect: (id: WalletId) => void;
  onClose: () => void;
  wallets?: readonly WalletAdapter[];
}) {
  const [available, setAvailable] = useState<Partial<Record<WalletId, boolean>> | null>(null);
  const [selected, setSelected] = useState<WalletId | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let live = true;
    detectWallets(wallets).then((result) => {
      if (live) setAvailable(result);
    });
    return () => {
      live = false;
    };
  }, [wallets]);

  useEffect(() => {
    dialogRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const sorted = available
    ? [...wallets].sort((a, b) => Number(!!available[b.id]) - Number(!!available[a.id]))
    : wallets;
  const noneInstalled = available !== null && wallets.every((w) => !available[w.id]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="wallet-picker-title"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-lg border border-neutral-800 bg-neutral-950 p-5 shadow-xl outline-none"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="wallet-picker-title" className="text-base font-semibold">
              Connect a wallet
            </h2>
            <p className="mt-1 text-xs text-neutral-400">
              Choose the Stellar wallet that holds your account.
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="rounded px-2 text-neutral-400 hover:text-neutral-100"
          >
            ×
          </button>
        </div>

        <ul className="mt-4 space-y-2">
          {sorted.map((w) => {
            const installed = available?.[w.id];
            const busy = connecting && selected === w.id;
            return (
              <li key={w.id}>
                {installed === false ? (
                  <a
                    href={w.installUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between rounded-md border border-neutral-800 px-3 py-2.5 text-sm text-neutral-500 hover:border-neutral-700"
                  >
                    <span>{w.name}</span>
                    <span className="text-xs">Not detected · Install ↗</span>
                  </a>
                ) : (
                  <button
                    onClick={() => {
                      setSelected(w.id);
                      onSelect(w.id);
                    }}
                    disabled={connecting || installed === undefined}
                    className="flex w-full items-center justify-between rounded-md border border-neutral-700 px-3 py-2.5 text-left text-sm transition hover:border-neutral-500 hover:bg-neutral-900 disabled:opacity-50"
                  >
                    <span className="font-medium">{w.name}</span>
                    <span className="text-xs text-emerald-300">
                      {busy ? "Check your wallet…" : installed ? "Detected" : "Checking…"}
                    </span>
                  </button>
                )}
              </li>
            );
          })}
        </ul>

        {noneInstalled && (
          <p className="mt-3 text-xs text-amber-300">
            No Stellar wallet extension was found. Install one, then reload this page.
          </p>
        )}
        {error && (
          <p role="alert" className="mt-3 text-xs text-red-400">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
