"use client";

import { useEffect, useState, useTransition } from "react";
import { Button, FieldError, Input, MessageBox, Spinner } from "@/components/ui";

interface VerifyOwnershipProps {
  gstin: string;
  phoneMasked?: string;
  claimMode?: boolean;
  onVerified: () => void;
  onSkip: () => void;
}

export function VerifyOwnership({
  gstin,
  phoneMasked: initialPhone,
  claimMode = false,
  onVerified,
  onSkip,
}: VerifyOwnershipProps) {
  const [otp, setOtp] = useState("");
  const [clientId, setClientId] = useState<string | null>(null);
  const [phoneMasked, setPhoneMasked] = useState(initialPhone ?? "•••••••••");
  const [demoHint, setDemoHint] = useState<string | undefined>();
  const [error, setError] = useState<string | null>(null);
  const [initError, setInitError] = useState<string | null>(null);
  const [sending, setSending] = useState(true);
  const [pending, startTransition] = useTransition();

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
          if (data.demoHint) setDemoHint(data.demoHint);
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

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!clientId) {
      setError("No verification session. Use “Do this later” or try again.");
      return;
    }
    if (!otp.trim()) {
      setError("Enter the verification code we sent.");
      return;
    }

    startTransition(async () => {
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
      }
    });
  }

  return (
    <div className="animate-fade-up">
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-[var(--ink)] sm:text-4xl">
        {claimMode ? "Claim this account" : "Verify you own it"}
      </h1>
      <p className="mt-3 max-w-md text-[var(--ink-muted)] leading-relaxed">
        {claimMode
          ? "Prove you control the GST contact to claim this business on WeFundCo."
          : "We'll send a code to the phone on your GST record. This unlocks your GST-verified badge."}
      </p>

      {sending ? (
        <div className="mt-8 flex items-center gap-3 text-sm text-[var(--ink-muted)]">
          <Spinner className="border-[var(--brand)]/30 border-t-[var(--brand)]" />
          Sending code…
        </div>
      ) : initError ? (
        <div className="mt-8 space-y-4">
          <MessageBox tone="warning">{initError}</MessageBox>
          <Button onClick={onSkip}>Continue without verifying</Button>
        </div>
      ) : (
        <>
          <p className="mt-8 text-sm text-[var(--ink)]">
            We&apos;ve sent a code to{" "}
            <span className="font-semibold tabular-nums">{phoneMasked}</span>
          </p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <Input
                value={otp}
                onChange={(e) => {
                  setOtp(e.target.value.replace(/\D/g, "").slice(0, 6));
                  setError(null);
                }}
                placeholder="Enter 6-digit code"
                inputMode="numeric"
                autoComplete="one-time-code"
                autoFocus
                className="tracking-[0.3em] font-mono text-lg"
                maxLength={6}
              />
              <FieldError>{error}</FieldError>
            </div>

            <Button type="submit" disabled={pending} className="w-full sm:w-auto">
              {pending ? (
                <>
                  <Spinner /> Verifying…
                </>
              ) : claimMode ? (
                "Verify & claim"
              ) : (
                "Verify"
              )}
            </Button>
          </form>

          {demoHint ? (
            <div className="mt-4">
              <MessageBox tone="info">
                Demo mode: use code <strong>{demoHint}</strong>
              </MessageBox>
            </div>
          ) : null}

          <div className="mt-8">
            <button
              type="button"
              onClick={onSkip}
              className="text-sm font-medium text-[var(--ink-muted)] underline-offset-4 hover:underline"
            >
              Do this later
            </button>
            <p className="mt-2 text-xs text-[var(--ink-faint)]">
              OTP often goes to your accountant. You can continue unverified —
              we&apos;ll remind you on the dashboard.
            </p>
          </div>
        </>
      )}
    </div>
  );
}
