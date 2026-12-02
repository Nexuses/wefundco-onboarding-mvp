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

type Channel = "mobile" | "email";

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
  const [phoneMasked, setPhoneMasked] = useState(initialPhone || "");
  const [emailMasked, setEmailMasked] = useState("");
  const [hasMobile, setHasMobile] = useState(false);
  const [hasEmail, setHasEmail] = useState(false);
  const [channel, setChannel] = useState<Channel>("mobile");
  const [sending, setSending] = useState(true);
  const [resending, setResending] = useState(false);
  const [initError, setInitError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [sentNote, setSentNote] = useState<string | null>(null);
  const [sandbox, setSandbox] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function init() {
      setSending(true);
      setInitError(null);
      setSentNote(null);
      try {
        const res = await fetch("/api/otp/init", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ gstin }),
        });
        const data = await res.json();
        if (cancelled) return;
        if (!data.clientId) {
          setInitError(data.error ?? INIT_FAILED);
          return;
        }
        setClientId(data.clientId);
        setSandbox(Boolean(data.sandbox));
        setPhoneMasked(data.phoneMasked || "");
        setEmailMasked(data.emailMasked || "");
        setHasMobile(Boolean(data.hasMobile ?? data.phoneMasked));
        setHasEmail(Boolean(data.hasEmail ?? data.emailMasked));
        const next: Channel =
          data.channel === "email"
            ? "email"
            : data.hasMobile || data.phoneMasked
              ? "mobile"
              : "email";
        setChannel(next);
        if (data.channel) {
          setSentNote(
            next === "email"
              ? `Code sent to ${data.emailMasked || "email"}`
              : `Code sent to ${data.phoneMasked || "phone"}`,
          );
        } else if (data.sendError) {
          setInitError(data.sendError);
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

  async function sendTo(next: Channel) {
    if (!clientId) return;
    setResending(true);
    setError(null);
    setChannel(next);
    try {
      const res = await fetch("/api/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientId, channel: next }),
      });
      const data = await res.json();
      if (!data.sent) {
        setError(data.error ?? INIT_FAILED);
        return;
      }
      if (data.sandbox) setSandbox(true);
      setOtp("");
      setSentNote(
        next === "email"
          ? `Code sent to ${emailMasked || "email"}`
          : `Code sent to ${phoneMasked || "phone"}`,
      );
    } catch {
      setError(INIT_FAILED);
    } finally {
      setResending(false);
    }
  }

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
          data.error ?? "That code doesn't match. Check the SMS/email and try again.",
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
          : "We'll send a code to the phone or email on your GST record. Pick either — use the latest code you received."
      }
    >
      <div className="mx-auto max-w-[400px] text-left">
        {sending ? (
          <div className="flex items-center justify-center gap-3 rounded-xl bg-neutral-surface-subtle/60 p-5 text-sm text-text-body">
            <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
            Sending your code…
          </div>
        ) : initError && !clientId ? (
          <div className="space-y-4">
            <Notice tone="warn">{initError}</Notice>
            <PrimaryButton onClick={onSkip}>
              Continue without verifying
            </PrimaryButton>
          </div>
        ) : (
          <form onSubmit={verify} className="space-y-6">
            <div className="space-y-2">
              <p className="text-sm font-medium text-text-title">
                Where should we send the code?
              </p>
              <div className="grid gap-2">
                {hasMobile || phoneMasked ? (
                  <ChannelOption
                    active={channel === "mobile"}
                    label="Phone"
                    value={phoneMasked || "•••••••••"}
                    disabled={resending}
                    onClick={() => sendTo("mobile")}
                  />
                ) : null}
                {hasEmail || emailMasked ? (
                  <ChannelOption
                    active={channel === "email"}
                    label="Email"
                    value={emailMasked || "••••@••••"}
                    disabled={resending}
                    onClick={() => sendTo("email")}
                  />
                ) : null}
              </div>
              <p className="text-xs leading-5 text-text-muted">
                Phone and email may get different codes. Use the one from the
                option you selected last.
              </p>
              {sentNote ? (
                <p className="text-xs font-medium text-primary">{sentNote}</p>
              ) : null}
              {sandbox ? (
                <Notice tone="warn">
                  Surepass sandbox often does not deliver real SMS/email even
                  when it says the code was sent. Enter any 6-digit code (e.g.
                  123456) to continue. For real delivery, switch{" "}
                  <span className="font-mono">SUREPASS_BASE_URL</span> to
                  production (<span className="font-mono">kyc-api.surepass.io</span>
                  ) with a live token.
                </Notice>
              ) : null}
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
              <PrimaryButton type="submit" disabled={verifying || resending}>
                {verifying
                  ? "Verifying…"
                  : claimMode
                    ? "Verify & claim"
                    : "Verify"}
              </PrimaryButton>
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

function ChannelOption({
  active,
  label,
  value,
  disabled,
  onClick,
}: {
  active: boolean;
  label: string;
  value: string;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left text-sm transition disabled:opacity-60 ${
        active
          ? "border-primary bg-primary-surface-Soft text-text-title ring-2 ring-primary/20"
          : "border-neutral-border-soft bg-white text-text-body hover:border-primary/50"
      }`}
    >
      <span>
        <span className="block text-xs font-semibold uppercase tracking-wider text-text-muted">
          {label}
        </span>
        <span className="font-medium tabular-nums text-text-title">{value}</span>
      </span>
      <span className="text-xs font-medium text-primary">
        {active ? "Selected" : "Send here"}
      </span>
    </button>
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
