"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";

/** Shared card used by the three onboarding screens (find → confirm → verify). */
export function StepCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="w-full max-w-[640px] mx-auto pb-12">
      <div className="rounded-[20px] border border-white bg-white/95 p-6 sm:p-10 shadow-card">
        <header className="flex flex-col items-center text-center">
          <h2 className="text-2xl sm:text-[28px] font-semibold leading-9 tracking-[-0.5px] text-text-title">
            {title}
          </h2>
          <p className="mx-auto mt-2 max-w-[440px] text-sm leading-[22px] text-text-body text-balance">
            {subtitle}
          </p>
        </header>

        <div className="mt-8">{children}</div>
      </div>
    </div>
  );
}

export function PrimaryButton({
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...props}
      className={`inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 text-[15px] font-medium text-white shadow-[0_10px_24px_-10px_rgba(24,149,178,0.7)] transition hover:bg-primary/90 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none ${className}`}
    />
  );
}

export function SecondaryButton({
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...props}
      className={`inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-neutral-border-soft bg-white px-6 text-[15px] font-medium text-text-title transition hover:border-primary hover:text-primary disabled:opacity-50 ${className}`}
    />
  );
}

export function Notice({
  tone = "warn",
  children,
}: {
  tone?: "warn" | "info";
  children: ReactNode;
}) {
  const cls =
    tone === "warn"
      ? "border-[#F5D08A] bg-[#FFF8EA] text-text-title"
      : "border-primary-border-subtle/40 bg-primary-surface-Soft text-text-title";
  return (
    <div className={`rounded-xl border p-4 text-left text-sm leading-[22px] ${cls}`}>
      {children}
    </div>
  );
}

