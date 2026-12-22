// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { WalletAdapter } from "@/lib/wallets";
import { WalletPicker } from "./WalletPicker";

function adapter(id: WalletAdapter["id"], name: string, installed: boolean): WalletAdapter {
  return {
    id,
    name,
    installUrl: `https://example.com/${id}`,
    isAvailable: vi.fn().mockResolvedValue(installed),
    connect: vi.fn(),
    restore: vi.fn(),
    signTransaction: vi.fn(),
  };
}

afterEach(cleanup);

describe("WalletPicker", () => {
  it("offers detected wallets and install links for the rest", async () => {
    const onSelect = vi.fn();
    render(
      <WalletPicker
        connecting={false}
        error={null}
        onSelect={onSelect}
        onClose={vi.fn()}
        wallets={[adapter("freighter", "Freighter", false), adapter("xbull", "xBull", true)]}
      />,
    );

    const xbull = await screen.findByRole("button", { name: /xBull\s*Detected/ });
    const install = screen.getByRole("link", { name: /Freighter/ });
    expect(install.getAttribute("href")).toBe("https://example.com/freighter");
    // Detected wallets are listed first.
    const items = screen.getAllByRole("listitem");
    expect(items[0].textContent).toContain("xBull");

    fireEvent.click(xbull);
    expect(onSelect).toHaveBeenCalledWith("xbull");
  });

  it("explains when no wallet is installed", async () => {
    render(
      <WalletPicker
        connecting={false}
        error={null}
        onSelect={vi.fn()}
        onClose={vi.fn()}
        wallets={[adapter("rabet", "Rabet", false)]}
      />,
    );
    expect(await screen.findByText(/No Stellar wallet extension was found/)).toBeTruthy();
  });

  it("shows connection errors and closes on Escape", async () => {
    const onClose = vi.fn();
    render(
      <WalletPicker
        connecting={false}
        error="User declined access"
        onSelect={vi.fn()}
        onClose={onClose}
        wallets={[adapter("freighter", "Freighter", true)]}
      />,
    );
    expect(screen.getByRole("alert").textContent).toBe("User declined access");
    fireEvent.keyDown(window, { key: "Escape" });
    expect(onClose).toHaveBeenCalled();
  });
});
