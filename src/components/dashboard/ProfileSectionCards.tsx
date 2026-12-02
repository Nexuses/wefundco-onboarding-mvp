"use client";

import Image from "next/image";
import Link from "next/link";
import {
  dashboardSectionsConfig,
  type OnboardingRole,
  type SectionKey,
} from "@/lib/onboarding.config";
import { useOnboarding } from "@/lib/onboarding-store";

const CARDS: Record<SectionKey, { title: string; desc: string; icon: string }> = {
  kyc: {
    title: "KYC Details",
    desc: "Verify your identity securely",
    icon: "/images/landing-icons/kyc.svg",
  },
  company: {
    title: "Company Details",
    desc: "Help us understand your business better",
    icon: "/images/landing-icons/company-details.svg",
  },
  investment: {
    title: "Investment Details",
    desc: "Get customized investor matches",
    icon: "/images/landing-icons/investment-details.svg",
  },
  documents: {
    title: "Documents",
    desc: "Add documents to strengthen your profile",
    icon: "/images/landing-icons/document-icon.svg",
  },
  interests: {
    title: "Interests",
    desc: "Get matched with the right opportunities",
    icon: "/images/landing-icons/interests.svg",
  },
  services: {
    title: "Service Details",
    desc: "Help others understand what you offer",
    icon: "/images/landing-icons/service-details.svg",
  },
  media: {
    title: "Media",
    desc: "Help others understand what you offer",
    icon: "/images/landing-icons/media.svg",
  },
};

type ProfileState = ReturnType<typeof useOnboarding>["state"];

export function isSectionDone(key: SectionKey, state: ProfileState) {
  // GST login (find → confirm → verify) already proves identity - count KYC done.
  if (key === "kyc") {
    return Boolean(
      state.kycSaved ||
        state.gstVerified ||
        state.aadhaarVerified ||
        (state.gstin && state.gstBusiness),
    );
  }
  if (key === "company") return Boolean(state.companySaved);
  if (key === "investment") {
    return Boolean(
      state.fundingStage ||
        (state.investorStage && state.investorStage.length > 0) ||
        state.typeOfInvestor,
    );
  }
  if (key === "documents") return (state.documents || []).length > 0;
  if (key === "interests") {
    return (
      (state.interests || []).length > 0 || (state.lookingFor || []).length > 0
    );
  }
  if (key === "services") return (state.services || []).length > 0;
  if (key === "media") return (state.documents || []).length > 0;
  return false;
}

/** Share of profile sections completed for this role (0-100). */
export function profileCompletionPercent(
  role: OnboardingRole,
  state: ProfileState,
) {
  const sections = dashboardSectionsConfig[role];
  if (!sections.length) return 0;
  const done = sections.filter((key) => isSectionDone(key, state)).length;
  return Math.round((done / sections.length) * 100);
}

export function ProfileSectionCards({ role }: { role: OnboardingRole }) {
  const { state } = useOnboarding();

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {dashboardSectionsConfig[role].map((key) => {
        const card = CARDS[key];
        const done = isSectionDone(key, state);
        const nextUp = !done && key === "kyc";
        return (
          <Link
            key={key}
            href={`/dashboard/sections/${key}`}
            className="group flex flex-col gap-3 rounded-xl border border-neutral-border-soft bg-white p-4 shadow-sm transition hover:border-primary/40"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="grid h-11 w-11 place-items-center rounded-xl bg-primary-surface-Soft">
                <Image src={card.icon} alt="" width={28} height={28} />
              </div>
              {done ? (
                <span className="rounded-full bg-[#E7F7EE] px-2.5 py-1 text-[11px] font-semibold text-[#0F7A43]">
                  Done
                </span>
              ) : nextUp ? (
                <span className="rounded-full bg-primary-surface-Soft px-2.5 py-1 text-[11px] font-semibold text-primary">
                  Start here
                </span>
              ) : (
                <span className="rounded-full bg-neutral-surface-Hover px-2.5 py-1 text-[11px] font-medium text-text-muted">
                  Pending
                </span>
              )}
            </div>
            <div>
              <div className="text-[15px] font-semibold tracking-[-0.2px] text-text-title">
                {card.title}
              </div>
              <div className="mt-1 text-sm leading-5 text-text-body">
                {card.desc}
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
