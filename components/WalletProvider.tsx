"use client";

// React context holding the connected wallet and its address. All contract
// writes sign through the active wallet (see `walletSigner` in lib/wallets).

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  getWallet,
  isWalletId,
  loadStoredWallet,
  saveStoredWallet,
  setActiveWallet,
  walletSigner,
  type WalletId,
} from "@/lib/wallets";
import { WalletPicker } from "./WalletPicker";

interface WalletState {
  address: string | null;
  walletId: WalletId | null;
  walletName: string | null;
  connecting: boolean;
  error: string | null;
  /// With a wallet id, connects that wallet. Without one (or when used
  /// directly as an onClick handler) it opens the wallet picker.
  connect: (walletId?: unknown) => Promise<void>;
  disconnect: () => void;
}

const WalletContext = createContext<WalletState>({
  address: null,
  walletId: null,
  walletName: null,
  connecting: false,
  error: null,
  connect: async () => {},
  disconnect: () => {},
});

function browserStorage(): Storage | undefined {
  try {
    return typeof window === "undefined" ? undefined : window.localStorage;
  } catch {
    return undefined;
  }
}

export function WalletProvider({ children }: { children: ReactNode }) {
  const [address, setAddress] = useState<string | null>(null);
  const [walletId, setWalletId] = useState<WalletId | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  // Restore the wallet used last time. Freighter can confirm the account
  // silently; the others are trusted from storage as long as the extension
  // is still installed, and confirm the account when they are asked to sign.
  useEffect(() => {
    (async () => {
      const stored = loadStoredWallet(browserStorage());
      const id: WalletId = stored?.walletId ?? "freighter";
      try {
        const wallet = getWallet(id);
        const silent = await wallet.restore();
        const restored =
          silent !== undefined
            ? silent
            : stored && (await wallet.isAvailable())
              ? stored.address
              : null;
        if (restored) {
          setActiveWallet(id);
          setWalletId(id);
          setAddress(restored);
        }
      } catch {
        // Wallet not installed; the connect button surfaces it.
      }
    })();
  }, []);

  const connectWallet = useCallback(async (id: WalletId) => {
    setConnecting(true);
    setError(null);
    try {
      const wallet = getWallet(id);
      if (!(await wallet.isAvailable())) {
        throw new Error(`${wallet.name} is not installed in this browser.`);
      }
      const next = await wallet.connect();
      setActiveWallet(id);
      setWalletId(id);
      setAddress(next);
      saveStoredWallet(browserStorage(), { walletId: id, address: next });
      setPickerOpen(false);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Could not connect. Is the wallet installed?",
      );
    } finally {
      setConnecting(false);
    }
  }, []);

  const connect = useCallback(
    async (id?: unknown) => {
      if (isWalletId(id)) {
        await connectWallet(id);
      } else {
        setError(null);
        setPickerOpen(true);
      }
    },
    [connectWallet],
  );

  const disconnect = useCallback(() => {
    setAddress(null);
    setWalletId(null);
    setActiveWallet("freighter");
    saveStoredWallet(browserStorage(), null);
  }, []);

  const walletName = walletId ? getWallet(walletId).name : null;

  return (
    <WalletContext.Provider
      value={{ address, walletId, walletName, connecting, error, connect, disconnect }}
    >
      {children}
      {pickerOpen && (
        <WalletPicker
          connecting={connecting}
          error={error}
          onSelect={connectWallet}
          onClose={() => setPickerOpen(false)}
        />
      )}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  return useContext(WalletContext);
}

/// Signer for the stellar-sdk contract Client, backed by the connected wallet.
export { walletSigner };

/// @deprecated Use `walletSigner`; kept so existing imports keep working. It
/// signs with whichever wallet is connected, not only Freighter.
export const freighterSigner = walletSigner;
