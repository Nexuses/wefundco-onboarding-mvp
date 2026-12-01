"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { OnboardingRole } from "@/lib/onboarding.config";

type HubItem = {
  key: string;
  title: string;
  desc: string;
  icon: string;
  to: string;
  primary?: boolean;
};

function itemsFor(role: OnboardingRole): HubItem[] {
  const company: HubItem = {
    key: "company-details",
    title: "Company Details",
    desc: "Help us understand your business better",
    icon: "/images/landing-icons/company-details.svg",
    to: `/onboarding/${role}/company`,
    primary: true,
  };
  const kyc: HubItem = {
    key: "kyc-details",
    title: "KYC Details",
    desc: "Verify your identity securely",
    icon: "/images/landing-icons/kyc.svg",
    to: `/onboarding/${role}/kyc`,
  };
  if (role === "vendor") {
    return [
      kyc,
      company,
      {
        key: "service-details",
        title: "Service Details",
        desc: "Help others understand what you offer",
        icon: "/images/landing-icons/service-details.svg",
        to: `/onboarding/${role}/services`,
      },
      {
        key: "media",
        title: "Media",
        desc: "Help others understand what you offer",
        icon: "/images/landing-icons/media.svg",
        to: `/onboarding/${role}/media`,
      },
    ];
  }
  return [
    kyc,
    company,
    {
      key: "investment-details",
      title: "Investment Details",
      desc: "Get customized investor matches",
      icon: "/images/landing-icons/investment-details.svg",
      to: `/onboarding/${role}/investment`,
    },
    {
      key: "documents",
      title: "Documents",
      desc: "Add documents to strengthen your profile",
      icon: "/images/landing-icons/document-icon.svg",
      to: `/onboarding/${role}/documents`,
    },
    {
      key: "interests",
      title: "Interests",
      desc: "Get matched with the right opportunities",
      icon: "/images/landing-icons/interests.svg",
      to: `/onboarding/${role}/interests`,
    },
  ];
}

export function CompleteProfileHub({ role }: { role: OnboardingRole }) {
  const items = itemsFor(role);
  const sliderRef = useRef<HTMLDivElement>(null);
  const [showLeft, setShowLeft] = useState(false);
  const [showRight, setShowRight] = useState(false);

  function updateArrows() {
    const el = sliderRef.current;
    if (!el) return;
    const scrollable = el.scrollWidth > el.clientWidth + 2;
    setShowRight(scrollable && el.scrollLeft + el.clientWidth < el.scrollWidth - 5);
    setShowLeft(el.scrollLeft > 5);
  }

  useEffect(() => {
    updateArrows();
    const el = sliderRef.current;
    el?.addEventListener("scroll", updateArrows, { passive: true });
    const ro = new ResizeObserver(updateArrows);
    if (el) ro.observe(el);
    return () => {
      el?.removeEventListener("scroll", updateArrows);
      ro.disconnect();
    };
  }, []);

  return (
    <div className="w-full max-w-[1024px] mx-auto px-4 py-10 lg:py-16">
      <div className="mb-8">
        <h1 className="text-2xl lg:text-3xl font-semibold text-text-title">
          Complete your profile
        </h1>
        <p className="mt-1 text-sm text-text-body">
          A complete profile helps you stand out and unlock more opportunities.
        </p>
      </div>

      <div className="relative w-full min-w-0 flex items-start gap-4 rounded-xl">
        {showLeft ? (
          <button
            type="button"
            onClick={() =>
              sliderRef.current?.scrollBy({ left: -330, behavior: "smooth" })
            }
            className="absolute -left-3 top-1/2 -translate-y-1/2 flex p-[6px] items-start rounded-full border border-primary-border-subtle bg-white z-10"
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path
                d="M5.5868 10.6637L11.8368 16.9137C12.0129 17.0899 12.2517 17.1888 12.5008 17.1888C12.7499 17.1888 12.9888 17.0899 13.1649 16.9137C13.341 16.7376 13.4399 16.4987 13.4399 16.2497C13.4399 16.0006 13.341 15.7617 13.1649 15.5856L7.5782 10.0005L13.1633 4.41374C13.2505 4.32653 13.3197 4.223 13.3669 4.10906C13.4141 3.99512 13.4384 3.873 13.4384 3.74967C13.4384 3.62635 13.4141 3.50422 13.3669 3.39028C13.3197 3.27634 13.2505 3.17282 13.1633 3.08561C13.0761 2.9984 12.9726 2.92923 12.8586 2.88203C12.7447 2.83484 12.6226 2.81055 12.4992 2.81055C12.3759 2.81055 12.2538 2.83484 12.1399 2.88203C12.0259 2.92923 11.9224 2.9984 11.8352 3.08561L5.5852 9.33561C5.4979 9.42281 5.4287 9.52639 5.3815 9.6404C5.3343 9.75441 5.3102 9.87661 5.3102 10C5.3104 10.1234 5.3349 10.2455 5.3823 10.3594C5.4298 10.4733 5.4992 10.5767 5.5868 10.6637Z"
                fill="#1895B2"
              />
            </svg>
          </button>
        ) : null}

        <div
          ref={sliderRef}
          className="flex w-full min-w-0 items-start gap-4 overflow-x-auto scroll-smooth scrollbar-hide"
        >
          {items.map((it) => {
            const className = `flex w-auto lg:w-[320px] shrink-0 px-2 lg:px-4 py-3 flex-col justify-center items-start gap-1 rounded-xl border border-dashed bg-white shadow-sm transition border-primary/40 hover:border-primary cursor-pointer ${
              it.primary ? "ring-1 ring-primary/30" : ""
            }`;

            return (
              <Link key={it.key} href={it.to} className={className}>
                <Image src={it.icon} alt="" width={40} height={40} />
                <div className="text-base font-semibold text-text-title">
                  {it.title}
                </div>
                <div className="text-sm text-text-body">{it.desc}</div>
              </Link>
            );
          })}
        </div>

        {showRight ? (
          <button
            type="button"
            onClick={() =>
              sliderRef.current?.scrollBy({ left: 330, behavior: "smooth" })
            }
            className="absolute -right-3 top-1/2 -translate-y-1/2 flex p-[6px] items-start rounded-full border border-primary-border-subtle bg-white z-10 rotate-180"
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path
                d="M5.5868 10.6637L11.8368 16.9137C12.0129 17.0899 12.2517 17.1888 12.5008 17.1888C12.7499 17.1888 12.9888 17.0899 13.1649 16.9137C13.341 16.7376 13.4399 16.4987 13.4399 16.2497C13.4399 16.0006 13.341 15.7617 13.1649 15.5856L7.5782 10.0005L13.1633 4.41374C13.2505 4.32653 13.3197 4.223 13.3669 4.10906C13.4141 3.99512 13.4384 3.873 13.4384 3.74967C13.4384 3.62635 13.4141 3.50422 13.3669 3.39028C13.3197 3.27634 13.2505 3.17282 13.1633 3.08561C13.0761 2.9984 12.9726 2.92923 12.8586 2.88203C12.7447 2.83484 12.6226 2.81055 12.4992 2.81055C12.3759 2.81055 12.2538 2.83484 12.1399 2.88203C12.0259 2.92923 11.9224 2.9984 11.8352 3.08561L5.5852 9.33561C5.4979 9.42281 5.4287 9.52639 5.3815 9.6404C5.3343 9.75441 5.3102 9.87661 5.3102 10C5.3104 10.1234 5.3349 10.2455 5.3823 10.3594C5.4298 10.4733 5.4992 10.5767 5.5868 10.6637Z"
                fill="#1895B2"
              />
            </svg>
          </button>
        ) : null}
      </div>

      <p className="mt-6 text-sm text-text-body">
        Open any section to fill it in — start with{" "}
        <strong className="text-text-title">Company Details</strong> for the
        guided flow.
      </p>
    </div>
  );
}
