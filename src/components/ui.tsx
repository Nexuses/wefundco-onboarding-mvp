"use client";

import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from "react";

export function Button({
  variant = "primary",
  className = "",
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
}) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2";
  const variants = {
    primary:
      "bg-[var(--brand)] text-white hover:bg-[var(--brand-soft)] shadow-[0_8px_24px_-12px_rgba(12,61,46,0.7)] active:scale-[0.98]",
    secondary:
      "bg-white text-[var(--ink)] border border-[var(--border)] hover:bg-[#f7faf8] active:scale-[0.98]",
    ghost:
      "bg-transparent text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-black/5",
    danger:
      "bg-[var(--danger-soft)] text-[var(--danger)] hover:bg-[#fde8e6]",
  };

  return (
    <button className={`${base} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}

export function Input({
  className = "",
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={`w-full rounded-xl border border-[var(--border)] bg-white px-4 py-3.5 text-[var(--ink)] placeholder:text-[var(--ink-faint)] shadow-sm outline-none transition focus:border-[var(--brand)] focus:ring-2 focus:ring-[var(--brand)]/15 ${className}`}
      {...props}
    />
  );
}

export function Label({
  children,
  htmlFor,
}: {
  children: ReactNode;
  htmlFor?: string;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className="mb-1.5 block text-sm font-medium text-[var(--ink)]"
    >
      {children}
    </label>
  );
}

export function FieldError({ children }: { children?: ReactNode }) {
  if (!children) return null;
  return (
    <p className="mt-2 text-sm text-[var(--danger)]" role="alert">
      {children}
    </p>
  );
}

export function MessageBox({
  tone = "info",
  title,
  children,
}: {
  tone?: "info" | "success" | "warning" | "danger";
  title?: string;
  children: ReactNode;
}) {
  const tones = {
    info: "bg-[#eef4f8] border-[#c9d8e4] text-[#1e3a4c]",
    success: "bg-[var(--success-soft)] border-[#b7dbc8] text-[var(--success)]",
    warning: "bg-[var(--accent-soft)] border-[#e5c9a0] text-[#7a4e14]",
    danger: "bg-[var(--danger-soft)] border-[#f3c4bf] text-[var(--danger)]",
  };

  return (
    <div className={`rounded-xl border px-4 py-3 text-sm ${tones[tone]}`}>
      {title ? <p className="mb-1 font-semibold">{title}</p> : null}
      <div className="leading-relaxed opacity-95">{children}</div>
    </div>
  );
}

export function Spinner({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white ${className}`}
      aria-hidden
    />
  );
}
