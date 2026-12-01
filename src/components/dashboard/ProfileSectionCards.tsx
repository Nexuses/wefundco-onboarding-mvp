"use client";

import Image from "next/image";
import Link from "next/link";
import {
  dashboardSectionsConfig,
  type OnboardingRole,
  type SectionKey,
} from "@/lib/onboarding.config";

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

export function ProfileSectionCards({ role }: { role: OnboardingRole }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {dashboardSectionsConfig[role].map((key) => {
        const card = CARDS[key];
        return (
          <Link
            key={key}
            href={`/dashboard/sections/${key}`}
            className="flex flex-col gap-1 rounded-xl border border-dashed border-primary/40 bg-white p-4 shadow-sm transition hover:border-primary"
          >
            <Image src={card.icon} alt="" width={40} height={40} />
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
