"use client";

import Link from "next/link";
import { Sidebar } from "@/components/layout/Sidebar";
import { ProfileSectionCards } from "@/components/dashboard/ProfileSectionCards";
import { useOnboarding } from "@/lib/onboarding-store";

export default function DashboardPage() {
  const { state, displayName } = useOnboarding();
  const role = state.role || "startup";

  return (
    <div className="min-h-screen flex bg-white">
      <Sidebar />
      <main className="flex-1 min-w-0">
        <div className="grid lg:grid-cols-[minmax(0,1fr)_350px] min-h-screen">
          <section className="border-r border-neutral-border-soft px-4 lg:px-8 py-8">
            <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
              <div>
                <h1 className="text-2xl lg:text-[28px] font-semibold text-text-title tracking-[-0.56px]">
                  Welcome, {displayName} 👋
                </h1>
                <p className="mt-1 text-sm text-text-body">
                  Your WeFundCo demo profile is ready. Explore matches curated
                  for your {state.role || "account"}.
                </p>
              </div>
              <button
                type="button"
                className="rounded-xs bg-primary text-white text-sm font-medium px-md py-sm"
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
              <p className="text-sm text-text-body mb-4">
                Fill in each section. Your answers are saved to your profile.
              </p>
              <ProfileSectionCards role={role} />
            </div>

            <div className="mb-4">
              <h2 className="text-lg font-semibold text-text-title">
                Your matches
              </h2>
              <p className="text-sm text-text-body">
                Demo cards — live matching comes from the main WeFundCo app.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              {(state.role === "investor"
                ? ["Nimbus Tech", "PixelCraft Studio", "Coastal Apparel"]
                : state.role === "vendor"
                  ? ["GreenLeaf Organics", "Sunrise Traders", "Nimbus Tech"]
                  : ["Angel Network Asia", "Horizon Ventures", "BluePeak Capital"]
              ).map((name) => (
                <div
                  key={name}
                  className="rounded-xl border border-neutral-border-soft bg-white p-4 shadow-card"
                >
                  <div className="w-10 h-10 rounded-full bg-neutral-surface-subtle mb-3" />
                  <div className="text-sm font-semibold text-text-title">
                    {name}
                  </div>
                  <div className="text-xs text-text-body mt-1">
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
          </section>

          <aside className="hidden lg:block px-6 py-8 bg-neutral-surface-Hover/40">
            <h3 className="text-sm font-semibold text-text-title mb-3">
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
      <dd className="text-text-title font-medium capitalize break-words">
        {value}
      </dd>
    </div>
  );
}
