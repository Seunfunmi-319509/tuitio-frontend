import { SponsorPortfolio } from "@/components/SponsorPortfolio";
import { SponsorSettlementAlert } from "@/components/SponsorSettlementAlert";

export const metadata = {
  title: "Sponsor dashboard — Tuitio",
  description: "Portfolio analytics for the grants you fund, and the dispute window on each attested term.",
};

export default function PortfolioPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Sponsor dashboard</h1>
        <p className="mt-2 max-w-2xl text-sm text-neutral-400">
          Portfolio health at a glance, then every grant you fund. When an institution attests a term you
          have a limited window to object before the money releases — the time
          left is shown on each grant.
        </p>
      </div>
      <SponsorSettlementAlert />
      <SponsorPortfolio />
    </div>
  );
}
