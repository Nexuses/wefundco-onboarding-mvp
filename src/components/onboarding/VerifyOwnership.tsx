"use client";

import { useEffect, useState } from "react";
import { FieldInput } from "./FormControls";

/** Screen 3 – prove you control the GST contact with a code. Can be skipped. */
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

  useEffect(() => {
    let cancelled = false;
    async function init() {
      setSending(true);
      setInitError(null);
      try {
        const res = await fetch("/api/otp/init", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ gstin }),
        });
        const data = await res.json();
        if (cancelled) return;
        if (!data.clientId) {
          setInitError(
            data.error ??
              "We couldn't send the verification code right now. You can continue and verify later.",
          );
        } else {
          setClientId(data.clientId);
          if (data.phoneMasked) setPhoneMasked(data.phoneMasked);
        }
      } catch {
        if (!cancelled) {
          setInitError(
            "We couldn't send the verification code right now. You can continue and verify later.",
          );
        }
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
        setError(data.error ?? "That code doesn't match. Check the SMS and try again.");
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
    <div className="w-full max-w-[768px] mx-auto text-center">
      <h2 className="text-2xl font-semibold text-text-title tracking-[-0.48px] text-center">
        {claimMode ? "Claim this account" : "Verify you own it"}
      </h2>
      <p className="mt-2 text-sm font-medium text-text-body leading-[22px] text-center text-balance">
        {claimMode
          ? "Prove you control the GST contact to claim this business on WeFundCo."
          : "We'll send a code to the phone on your GST record. This unlocks your GST-verified badge."}
      </p>

      {sending ? (
        <p className="mt-8 text-sm text-text-body">Sending code…</p>
      ) : initError ? (
        <div className="mt-8 rounded-md border border-[#F5D08A] bg-[#FFF7E6] p-5 text-left">
          <p className="text-sm text-text-title leading-[22px]">{initError}</p>
          <button
            type="button"
            onClick={onSkip}
            className="mt-4 rounded-xs bg-primary px-md py-3xs text-sm font-medium text-text-inverse hover:bg-opacity-90"
          >
            Continue without verifying
          </button>
        </div>
      ) : (
        <>
          <p className="mt-8 text-sm text-text-title">
            We&apos;ve sent a code to{" "}
            <span className="font-semibold tabular-nums">{phoneMasked}</span>
          </p>

          <form onSubmit={verify} className="mt-4 mx-auto flex flex-col gap-4 max-w-[360px] text-left">
            <FieldInput
              value={otp}
              onChange={(e) => {
                setOtp(e.target.value.replace(/\D/g, "").slice(0, 6));
                setError(null);
              }}
              placeholder="Enter 6-digit code"
              inputMode="numeric"
              autoComplete="one-time-code"
              autoFocus
              maxLength={6}
              className="tracking-[0.3em] font-mono text-lg"
              error={error ?? undefined}
            />
            <p className="text-xs text-text-muted">
              MVP: any 6-digit code works (e.g. <span className="font-mono">123456</span>).
            </p>
            <div>
              <button
                type="submit"
                disabled={verifying}
                className="rounded-xs bg-primary px-md py-3xs text-sm font-medium text-text-inverse hover:bg-opacity-90 disabled:opacity-50"
              >
                {verifying ? "Verifying…" : claimMode ? "Verify & claim" : "Verify"}
              </button>
            </div>
          </form>
        </>
      )}

      <div className="mt-14 pb-10">
        <div className="border-t border-[#E6EEF3] pt-6 flex flex-col gap-2">
          <button
            type="button"
            onClick={onSkip}
            className="self-center text-sm font-medium text-text-title underline underline-offset-4"
          >
            {claimMode ? "Back to business details" : "Do this later"}
          </button>
          {claimMode ? null : (
            <p className="text-xs text-text-muted leading-5">
              OTP often goes to your accountant. You can continue unverified and
              we&apos;ll remind you on the dashboard.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
