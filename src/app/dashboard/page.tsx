"use client";

import Link from "next/link";
import { Sidebar } from "@/components/layout/Sidebar";
import {
  isSectionDone,
  ProfileSectionCards,
  profileCompletionPercent,
} from "@/components/dashboard/ProfileSectionCards";
import { DEMO_EVENTS, DEMO_PUBLICATIONS } from "@/lib/demo-hub";
import { dashboardSectionsConfig } from "@/lib/onboarding.config";
import { useOnboarding } from "@/lib/onboarding-store";

export default function DashboardPage() {
  const { state, displayName } = useOnboarding();
  const role = state.role || "startup";
  const kycDone = isSectionDone("kyc", state);
  const sections = dashboardSectionsConfig[role];
  const completion = profileCompletionPercent(role, state);
  const doneCount = sections.filter((key) => isSectionDone(key, state)).length;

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
              <div className="mb-5 flex flex-wrap items-center justify-between gap-5 rounded-2xl border border-primary/15 bg-primary-surface-Soft/70 px-5 py-4">
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
                    Profile progress
                  </p>
                  <h2 className="mt-1 text-xl font-semibold tracking-[-0.4px] text-text-title">
                    Complete your profile
                  </h2>
                  <p className="mt-1 max-w-[420px] text-sm leading-6 text-text-body">
                    {kycDone
                      ? "KYC is done. Finish the remaining sections to strengthen your profile."
                      : "Start with KYC - matches unlock after you save it."}
                  </p>
                  <p className="mt-3 text-sm font-medium text-text-sub_title">
                    <span className="tabular-nums text-primary">
                      {doneCount}
                    </span>
                    <span className="text-text-muted"> / {sections.length}</span>{" "}
                    sections complete
                  </p>
                </div>

                <div
                  className="relative grid h-[112px] w-[112px] shrink-0 place-items-center"
                  aria-label={`${completion}% complete`}
                >
                  <svg
                    className="absolute inset-0 -rotate-90"
                    viewBox="0 0 112 112"
                    aria-hidden
                  >
                    <circle
                      cx="56"
                      cy="56"
                      r="48"
                      fill="none"
                      stroke="#D1EAF0"
                      strokeWidth="10"
                    />
                    <circle
                      cx="56"
                      cy="56"
                      r="48"
                      fill="none"
                      stroke="#1895B2"
                      strokeWidth="10"
                      strokeLinecap="round"
                      strokeDasharray={`${2 * Math.PI * 48}`}
                      strokeDashoffset={`${2 * Math.PI * 48 * (1 - Math.min(completion, 100) / 100)}`}
                      className="transition-[stroke-dashoffset] duration-700 ease-out"
                    />
                  </svg>
                  <div className="relative text-center">
                    <p className="text-[34px] font-semibold leading-none tracking-[-1.2px] text-text-title tabular-nums">
                      {completion}
                      <span className="text-[18px] font-semibold text-primary">
                        %
                      </span>
                    </p>
                    <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-text-muted">
                      Done
                    </p>
                  </div>
                </div>
              </div>
              <ProfileSectionCards role={role} />
            </div>

            <div className="mb-4">
              <h2 className="text-lg font-semibold text-text-title">
                Your matches
              </h2>
              <p className="text-sm text-text-body">
                {kycDone
                  ? "Demo cards - live matching comes from the main WeFundCo app."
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

          <aside className="hidden bg-white px-6 py-8 lg:block">
            {/* Events */}
            <div className="border-b border-neutral-border-soft pb-4">
              <div className="mb-1 flex items-center gap-3">
                <svg
                  width="15"
                  height="17"
                  viewBox="0 0 15 17"
                  fill="none"
                  aria-hidden
                >
                  <path
                    d="M13.75 1.25H11.875V0.625C11.875 0.45924 11.8092 0.300268 11.6919 0.183058C11.5747 0.065848 11.4158 0 11.25 0C11.0842 0 10.9253 0.065848 10.8081 0.183058C10.6908 0.300268 10.625 0.45924 10.625 0.625V1.25H4.375V0.625C4.375 0.45924 4.30915 0.300268 4.19194 0.183058C4.07473 0.065848 3.91576 0 3.75 0C3.58424 0 3.42527 0.065848 3.30806 0.183058C3.19085 0.300268 3.125 0.45924 3.125 0.625V1.25H1.25C0.918479 1.25 0.600537 1.3817 0.366116 1.61612C0.131696 1.85054 0 2.16848 0 2.5V15C0 15.3315 0.131696 15.6495 0.366116 15.8839C0.600537 16.1183 0.918479 16.25 1.25 16.25H13.75C14.0815 16.25 14.3995 16.1183 14.6339 15.8839C14.8683 15.6495 15 15.3315 15 15V2.5C15 2.16848 14.8683 1.85054 14.6339 1.61612C14.3995 1.3817 14.0815 1.25 13.75 1.25ZM3.125 2.5V3.125C3.125 3.29076 3.19085 3.44973 3.30806 3.56694C3.42527 3.68415 3.58424 3.75 3.75 3.75C3.91576 3.75 4.07473 3.68415 4.19194 3.56694C4.30915 3.44973 4.375 3.29076 4.375 3.125V2.5H10.625V3.125C10.625 3.29076 10.6908 3.44973 10.8081 3.56694C10.9253 3.68415 11.0842 3.75 11.25 3.75C11.4158 3.75 11.5747 3.68415 11.6919 3.56694C11.8092 3.44973 11.875 3.29076 11.875 3.125V2.5H13.75V5H1.25V2.5H3.125ZM13.75 15H1.25V6.25H13.75V15Z"
                    fill="#1A283E"
                  />
                </svg>
                <h3 className="flex-1 text-base font-semibold leading-6 text-text-title">
                  Events
                </h3>
                <Link
                  href="/dashboard/events"
                  className="border-b border-dashed border-secondary text-sm font-semibold leading-5 text-secondary"
                >
                  View All
                </Link>
              </div>

              <ul>
                {DEMO_EVENTS.slice(0, 4).map((event) => (
                  <li key={event.id}>
                    <Link
                      href="/dashboard/events"
                      className="flex items-center gap-3 py-3"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={event.image}
                        alt=""
                        className="h-[52px] w-[52px] shrink-0 rounded-lg object-cover"
                      />
                      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                        <p className="line-clamp-2 text-sm font-medium leading-[22px] text-text-sub_title">
                          {event.name}
                        </p>
                        <div className="flex items-center gap-1.5 text-xs text-text-body">
                          <span className="font-medium text-text-muted">
                            {event.organizer}
                          </span>
                          <span className="font-normal">|</span>
                          <span className="font-medium">
                            {event.dateLabel.replace(/^.*,\s*/, "")}
                          </span>
                        </div>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Publications */}
            <div className="pt-6">
              <div className="mb-1 flex items-center gap-3">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 20 20"
                  fill="none"
                  aria-hidden
                >
                  <path
                    d="M6.875 8.75C6.875 8.58424 6.94085 8.42527 7.05806 8.30806C7.17527 8.19085 7.33424 8.125 7.5 8.125H13.75C13.9158 8.125 14.0747 8.19085 14.1919 8.30806C14.3092 8.42527 14.375 8.58424 14.375 8.75C14.375 8.91576 14.3092 9.07473 14.1919 9.19194C14.0747 9.30915 13.9158 9.375 13.75 9.375H7.5C7.33424 9.375 7.17527 9.30915 7.05806 9.19194C6.94085 9.07473 6.875 8.91576 6.875 8.75ZM7.5 11.875H13.75C13.9158 11.875 14.0747 11.8092 14.1919 11.6919C14.3092 11.5747 14.375 11.4158 14.375 11.25C14.375 11.0842 14.3092 10.9253 14.1919 10.8081C14.0747 10.6908 13.9158 10.625 13.75 10.625H7.5C7.33424 10.625 7.17527 10.6908 7.05806 10.8081C6.94085 10.9253 6.875 11.0842 6.875 11.25C6.875 11.4158 6.94085 11.5747 7.05806 11.6919C7.17527 11.8092 7.33424 11.875 7.5 11.875ZM18.125 5V14.375C18.125 14.8723 17.9275 15.3492 17.5758 15.7008C17.2242 16.0525 16.7473 16.25 16.25 16.25H2.5C2.0042 16.25 1.52859 16.0536 1.1772 15.7039C0.825819 15.3541 0.627272 14.8794 0.625 14.3836V6.875C0.625 6.70924 0.690848 6.55027 0.808058 6.43306C0.925268 6.31585 1.08424 6.25 1.25 6.25C1.41576 6.25 1.57473 6.31585 1.69194 6.43306C1.80915 6.55027 1.875 6.70924 1.875 6.875V14.375C1.875 14.5408 1.94085 14.6997 2.05806 14.8169C2.17527 14.9342 2.33424 15 2.5 15C2.66576 15 2.82473 14.9342 2.94194 14.8169C3.05915 14.6997 3.125 14.5408 3.125 14.375V5C3.125 4.66848 3.2567 4.35054 3.49112 4.11612C3.72554 3.8817 4.04348 3.75 4.375 3.75H16.875C17.2065 3.75 17.5245 3.8817 17.7589 4.11612C17.9933 4.35054 18.125 4.66848 18.125 5ZM16.875 5H4.375V14.375C4.37531 14.5879 4.33911 14.7993 4.26797 15H16.25C16.4158 15 16.5747 14.9342 16.6919 14.8169C16.8092 14.6997 16.875 14.5408 16.875 14.375V5Z"
                    fill="#1A283E"
                  />
                </svg>
                <h3 className="flex-1 text-base font-semibold leading-6 text-text-title">
                  Publications
                </h3>
                <Link
                  href="/dashboard/publications"
                  className="border-b border-dashed border-secondary text-sm font-semibold leading-5 text-secondary"
                >
                  View All
                </Link>
              </div>

              <ul>
                {DEMO_PUBLICATIONS.slice(0, 3).map((pub) => (
                  <li key={pub.id}>
                    <Link
                      href="/dashboard/publications"
                      className="flex items-start gap-3 py-3"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={pub.image}
                        alt=""
                        className="h-[52px] w-[52px] shrink-0 rounded-lg object-cover"
                      />
                      <div className="flex min-w-0 flex-1 flex-col gap-2">
                        <p className="line-clamp-2 text-sm font-medium leading-[22px] text-text-sub_title">
                          {pub.title}
                        </p>
                        <p className="text-xs font-medium leading-4 text-text-body">
                          {pub.date}
                        </p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
