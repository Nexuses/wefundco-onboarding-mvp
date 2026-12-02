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

function isSectionDone(key: SectionKey, state: ReturnType<typeof useOnboarding>["state"]) {
  if (key === "kyc") return Boolean(state.kycSaved);
  if (key === "company") return Boolean(state.companySaved);
  return false;
}

export function ProfileSectionCards({ role }: { role: OnboardingRole }) {
  const { state } = useOnboarding();

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {dashboardSectionsConfig[role].map((key) => {
        const card = CARDS[key];
        const done = isSectionDone(key, state);
        return (
          <Link
            key={key}
            href={`/dashboard/sections/${key}`}
            className={`flex flex-col gap-1 rounded-xl border border-dashed bg-white p-4 shadow-sm transition hover:border-primary ${
              done
                ? "border-[#10B981]/50"
                : key === "kyc"
                  ? "border-primary/55 ring-1 ring-primary/10"
                  : "border-primary/40"
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <Image src={card.icon} alt="" width={40} height={40} />
              {done ? (
                <span className="rounded-xs bg-[#E7F7EE] px-2 py-0.5 text-[10px] font-semibold text-[#0F7A43]">
                  Done
                </span>
              ) : key === "kyc" ? (
                <span className="rounded-xs bg-primary-surface-Soft px-2 py-0.5 text-[10px] font-semibold text-primary">
                  Start here
                </span>
              ) : null}
            </div>
            <div className="text-base font-semibold text-text-title">
              {card.title}
            </div>
            <div className="text-sm text-text-body">{card.desc}</div>
          </Link>
        );
      })}
    </div>
  );
}
