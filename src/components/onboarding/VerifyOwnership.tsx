"use client";

import { useEffect, useState } from "react";
import {
  Notice,
  PrimaryButton,
  SecondaryButton,
  StepCard,
} from "./StepCard";

const INIT_FAILED =
  "We couldn't send the verification code right now. You can continue and verify later.";
const ANY_CODE = "123456";

/** Screen 3 - prove you control the GST contact with a code. Can be skipped. */
export function VerifyOwnership({
  gstin,
  phoneMasked: initialPhone,
  claimMode = false,
  onVerified,
  onSkip,
}: {
  gstin: string;
  phoneMasked?: string;
  claimMode?: boolean;
  onVerified: () => void;
  onSkip: () => void;
}) {
  const [otp, setOtp] = useState("");
  const [clientId, setClientId] = useState<string | null>(null);
  const [phoneMasked, setPhoneMasked] = useState(initialPhone || "•••••••••");
  const [sending, setSending] = useState(true);
  const [initError, setInitError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [localOtp, setLocalOtp] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function init() {
      setSending(true);
      setInitError(null);
      setLocalOtp(false);
      try {
        const res = await fetch("/api/otp/init", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          // Always send to the GST-registered mobile when available.
          body: JSON.stringify({ gstin, channel: "mobile" }),
        });
        const data = await res.json();
        if (cancelled) return;
        if (!data.clientId) {
          setInitError(data.error ?? INIT_FAILED);
        } else if (data.sendError && !data.channel) {
          setClientId(data.clientId);
          if (data.phoneMasked) setPhoneMasked(data.phoneMasked);
          setInitError(data.sendError);
        } else {
          setClientId(data.clientId);
          if (data.phoneMasked) setPhoneMasked(data.phoneMasked);
          setLocalOtp(Boolean(data.local || data.fallback));
        }
      } catch {
        if (!cancelled) setInitError(INIT_FAILED);
      } finally {
        if (!cancelled) setSending(false);
      }
    }
    init();
    return () => {
      cancelled = true;
    };
  }, [gstin]);

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (otp.length < 6) {
      setError("Enter the 6-digit code to continue.");
      return;
    }
    setVerifying(true);
    try {
      const res = await fetch("/api/otp/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientId, otp }),
      });
      const data = await res.json();
      if (!data.verified) {
        setError(
          data.error ?? "That code doesn't match. Check the SMS and try again.",
        );
        return;
      }
      onVerified();
    } catch {
      setError(
        "We couldn't verify that code right now. You can continue and try again later.",
      );
    } finally {
      setVerifying(false);
    }
  }

  return (
    <StepCard
      title={claimMode ? "Claim this account" : "Verify you own it"}
      subtitle={
        claimMode
          ? "Prove you control the GST contact to claim this business on WeFundCo."
          : "We'll send a code to the phone on your GST record. This unlocks your GST-verified badge."
      }
    >
      <div className="mx-auto max-w-[400px] text-left">
        {sending ? (
          <div className="flex items-center justify-center gap-3 rounded-xl bg-neutral-surface-subtle/60 p-5 text-sm text-text-body">
            <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
            Sending your code…
          </div>
        ) : initError ? (
          <div className="space-y-4">
            <Notice tone="warn">{initError}</Notice>
            <PrimaryButton onClick={onSkip}>
              Continue without verifying
            </PrimaryButton>
          </div>
        ) : (
          <form onSubmit={verify} className="space-y-6">
            <div className="flex items-center justify-center gap-2 rounded-full bg-primary-surface-Soft px-4 py-2 text-sm text-text-title">
              <svg
                width={15}
                height={15}
                viewBox="0 0 24 24"
                fill="none"
                stroke="#1895B2"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
              >
                <rect x="6" y="2.5" width="12" height="19" rx="2.5" />
                <path d="M11 18.5h2" />
              </svg>
              Code sent to
              <span className="font-semibold tabular-nums">{phoneMasked}</span>
            </div>

            <OtpCells
              value={otp}
              onChange={(v) => {
                setOtp(v);
                setError(null);
              }}
              error={!!error}
            />

            {error ? (
              <p className="text-center text-xs font-medium text-text-error">
                {error}
              </p>
            ) : null}

            <div className="space-y-3">
              <PrimaryButton type="submit" disabled={verifying}>
                {verifying
                  ? "Verifying…"
                  : claimMode
                    ? "Verify & claim"
                    : "Verify"}
              </PrimaryButton>
              {localOtp ? (
                <p className="text-center text-xs text-text-muted">
                  Demo mode - any 6-digit code works.{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setOtp(ANY_CODE);
                      setError(null);
                    }}
                    className="font-medium text-primary underline underline-offset-4"
                  >
                    Use {ANY_CODE}
                  </button>
                </p>
              ) : (
                <p className="text-center text-xs text-text-muted">
                  Enter the 6-digit code sent to the GST-registered mobile.
                </p>
              )}
            </div>
          </form>
        )}

        <div className="mt-8 border-t border-neutral-border-soft pt-6">
          <SecondaryButton onClick={onSkip}>
            {claimMode ? "Back to business details" : "Do this later"}
          </SecondaryButton>
          {claimMode ? null : (
            <p className="mt-3 text-center text-xs leading-5 text-text-muted">
              OTP often goes to your accountant. You can continue unverified
              and we&apos;ll remind you on the dashboard.
            </p>
          )}
        </div>
      </div>
    </StepCard>
  );
}

/** Six-box one-time-code input. A hidden input does the typing, so paste and autofill still work. */
function OtpCells({
  value,
  onChange,
  error,
}: {
  value: string;
  onChange: (v: string) => void;
  error: boolean;
}) {
  const [focused, setFocused] = useState(false);
  const activeIndex = Math.min(value.length, 5);

  return (
    <div className="relative mx-auto w-fit">
      <div className="flex gap-2 sm:gap-3" aria-hidden>
        {Array.from({ length: 6 }).map((_, i) => {
          const isActive = focused && i === activeIndex;
          const border = error
            ? "border-text-error"
            : isActive
              ? "border-primary ring-4 ring-primary/15"
              : value[i]
                ? "border-primary-border-subtle"
                : "border-neutral-border-soft";
          return (
            <div
              key={i}
              className={`grid h-14 w-11 place-items-center rounded-xl border bg-white font-mono text-2xl font-semibold text-text-title transition sm:w-12 ${border}`}
            >
              {value[i] ?? ""}
            </div>
          );
        })}
      </div>
      <input
        value={value}
        onChange={(e) =>
          onChange(e.target.value.replace(/\D/g, "").slice(0, 6))
        }
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        inputMode="numeric"
        autoComplete="one-time-code"
        autoFocus
        maxLength={6}
        aria-label="6-digit code"
        className="absolute inset-0 h-full w-full cursor-text opacity-0"
      />
    </div>
  );
}
