"use client";

import Link from "next/link";
import { Sidebar } from "@/components/layout/Sidebar";
import { ProfileSectionCards } from "@/components/dashboard/ProfileSectionCards";
import { useOnboarding } from "@/lib/onboarding-store";

export default function DashboardPage() {
  const { state, displayName } = useOnboarding();
  const role = state.role || "startup";
  const kycDone = Boolean(state.kycSaved);

  const matchNames =
    state.role === "investor"
      ? ["Nimbus Tech", "PixelCraft Studio", "Coastal Apparel"]
      : state.role === "vendor"
        ? ["GreenLeaf Organics", "Sunrise Traders", "Nimbus Tech"]
        : ["Angel Network Asia", "Horizon Ventures", "BluePeak Capital"];

  return (
    <div className="flex min-h-screen bg-white">
      <Sidebar />
      <main className="min-w-0 flex-1">
        <div className="grid min-h-screen lg:grid-cols-[minmax(0,1fr)_350px]">
          <section className="border-r border-neutral-border-soft px-4 py-8 lg:px-8">
            <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl font-semibold tracking-[-0.56px] text-text-title lg:text-[28px]">
                  Welcome, {displayName} 👋
                </h1>
                <p className="mt-1 text-sm text-text-body">
                  {kycDone
                    ? `Your WeFundCo demo profile is ready. Explore matches curated for your ${state.role || "account"}.`
                    : "Complete KYC to unlock your matches, then finish the rest of your profile."}
                </p>
              </div>
              <button
                type="button"
                className="rounded-xs bg-primary px-md py-sm text-sm font-medium text-white"
              >
                Create New
              </button>
            </div>

            {state.gstin && !state.gstVerified ? (
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#F5D08A] bg-[#FFF7E6] px-4 py-3">
                <p className="text-sm text-text-title">
                  Your GST isn&apos;t verified yet. Verify it to unlock the
                  GST-verified badge.
                </p>
                <Link
                  href={`/onboarding/${role}/verify`}
                  className="text-sm font-medium text-primary underline underline-offset-4"
                >
                  Verify now
                </Link>
              </div>
            ) : null}

            <div className="mb-8">
              <h2 className="text-lg font-semibold text-text-title">
                Complete your profile
              </h2>
              <p className="mb-4 text-sm text-text-body">
                Start with KYC — matches unlock after you save it.
              </p>
              <ProfileSectionCards role={role} />
            </div>

            <div className="mb-4">
              <h2 className="text-lg font-semibold text-text-title">
                Your matches
              </h2>
              <p className="text-sm text-text-body">
                {kycDone
                  ? "Demo cards — live matching comes from the main WeFundCo app."
                  : "Finish KYC Details to see your matches here."}
              </p>
            </div>

            {kycDone ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {matchNames.map((name) => (
                  <div
                    key={name}
                    className="rounded-xl border border-neutral-border-soft bg-white p-4 shadow-card"
                  >
                    <div className="mb-3 h-10 w-10 rounded-full bg-neutral-surface-subtle" />
                    <div className="text-sm font-semibold text-text-title">
                      {name}
                    </div>
                    <div className="mt-1 text-xs text-text-body">
                      {state.startupSector ||
                        state.typeOfInvestor ||
                        state.vendorType ||
                        "Suggested match"}
                    </div>
                    <button
                      type="button"
                      className="mt-3 text-xs font-semibold text-primary"
                    >
                      Connect
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-primary/35 bg-primary-surface-Soft/40 px-5 py-8 text-center">
                <p className="text-sm font-medium text-text-title">
                  Matches unlock after KYC
                </p>
                <p className="mx-auto mt-2 max-w-[420px] text-xs leading-5 text-text-body">
                  Verify Aadhaar or GSTIN in KYC Details, save, and we&apos;ll
                  show demo matches here.
                </p>
                <Link
                  href="/dashboard/sections/kyc"
                  className="mt-4 inline-flex h-10 items-center justify-center rounded-xs bg-primary px-md text-sm font-medium text-white hover:opacity-90"
                >
                  Complete KYC
                </Link>
              </div>
            )}
          </section>

          <aside className="hidden bg-neutral-surface-Hover/40 px-6 py-8 lg:block">
            <h3 className="mb-3 text-sm font-semibold text-text-title">
              Profile summary
            </h3>
            <dl className="space-y-3 text-sm">
              <Row label="Role" value={state.role || "—"} />
              <Row
                label="Company"
                value={state.companyName || state.entityName || "—"}
              />
              <Row label="Website" value={state.website || "—"} />
              <Row label="GSTIN" value={state.gstin || "—"} />
              <Row label="KYC" value={kycDone ? "Complete" : "Pending"} />
              <Row
                label="Looking for"
                value={(state.lookingFor || []).join(", ") || "—"}
              />
              <Row
                label="Stage"
                value={
                  state.fundingStage ||
                  (state.investorStage || []).join(", ") ||
                  state.businessStage ||
                  "—"
                }
              />
            </dl>
          </aside>
        </div>
      </main>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-text-muted">{label}</dt>
      <dd className="break-words font-medium capitalize text-text-title">
        {value}
      </dd>
    </div>
  );
}
