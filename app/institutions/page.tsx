import Link from "next/link";
import { api } from "@/lib/api";
import { InstitutionsList } from "@/components/InstitutionsList";

export const dynamic = "force-dynamic";

export default async function Institutions() {
  const institutions = await api.institutions().catch(() => []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Institutions</h1>
        <p className="mt-2 max-w-2xl text-sm text-neutral-400">
          Registration is permissionless, but only the registry admin&apos;s
          verification makes an institution eligible to receive grants.
        </p>
        <Link
          href="/institution/onboard"
          className="mt-3 inline-block text-sm text-emerald-300 hover:underline"
        >
          Register your institution →
        </Link>
      </div>
      <InstitutionsList institutions={institutions} />
    </div>
  );
}
