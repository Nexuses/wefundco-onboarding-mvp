"use client";

import Image from "next/image";

export function SignupHeroPanel() {
  return (
    <div
      className="hidden lg:flex w-[48%] min-h-screen flex-col justify-between px-12 py-14 border border-neutral-border-soft border-l-0 rounded-r-[12px]"
      style={{
        background:
          "linear-gradient(235deg, #eef5ff 15.29%, #faffff 52.7%, #fff 86.02%)",
      }}
    >
      <div className="max-w-[420px]">
        <h2 className="text-[32px] font-semibold text-text-title leading-10 tracking-[-0.64px]">
          Explore meaningful opportunities with the right network
        </h2>
        <p className="mt-4 text-sm font-medium text-text-body leading-[22px]">
          WeFundCo brings businesses, investors and strategic partners together
          so you can grow faster with clarity and trust.
        </p>
      </div>

      <div className="relative mx-auto w-full max-w-[520px] aspect-[580/420] flex items-center justify-center">
        <div
          className="absolute inset-[8%] rounded-full border border-dashed"
          style={{ borderColor: "#3fa7bf" }}
        />
        <div
          className="absolute inset-[18%] rounded-full border border-dashed"
          style={{ borderColor: "#3fa7bf55" }}
        />
        <div className="relative z-10 flex flex-col items-center gap-3">
          <Image
            src="/images/wefunco-mini-logo.svg"
            alt="WeFundCo"
            width={72}
            height={72}
            className="drop-shadow-md"
          />
          <div className="rounded-xl border border-neutral-border-soft bg-white px-4 py-3 shadow-card text-sm font-semibold text-text-title">
            Startup · Investor · Strategic Partner
          </div>
        </div>

        <FloatingCard
          className="absolute left-2 top-10"
          title="Startup"
          subtitle="Raise with clarity"
        />
        <FloatingCard
          className="absolute right-0 top-16"
          title="Investor"
          subtitle="Discover deals"
        />
        <FloatingCard
          className="absolute bottom-6 left-1/2 -translate-x-1/2"
          title="Strategic Partner"
          subtitle="Offer services"
        />
      </div>
    </div>
  );
}

function FloatingCard({
  title,
  subtitle,
  className,
}: {
  title: string;
  subtitle: string;
  className?: string;
}) {
  return (
    <div
      className={`rounded-xl border border-neutral-border-soft bg-white px-3 py-2 shadow-card ${className ?? ""}`}
    >
      <div className="text-xs font-semibold text-text-title">{title}</div>
      <div className="text-[11px] text-text-body">{subtitle}</div>
    </div>
  );
}
