"use client";

import Image from "next/image";
import { useMemo, useRef, useState, useTransition } from "react";
import {
  profileFromGstBusiness,
  type OnboardingData,
  type UploadedDoc,
} from "@/lib/onboarding.config";
import { useOnboarding } from "@/lib/onboarding-store";
import type { GstBusiness } from "@/lib/types";
import {
  countOcrFields,
  fillEmptyFields,
  ocrDocuments,
  type OcrFields,
} from "@/lib/doc-ocr";
import { DemoGstinPicker } from "../DemoGstinPicker";
import { OnboardingFooter } from "../OnboardingFooter";
import { FieldInput, FieldLabel } from "../FormControls";

function isValidGstinFormat(gstin: string): boolean {
  const g = (gstin || "").toUpperCase().trim();
  return /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(g);
}

function formatSize(bytes: number): string {
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) return `${mb.toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function fileIcon(name: string): string {
  const n = name.toLowerCase();
  if (n.endsWith(".pdf")) return "/images/file-icons/pdf.svg";
  if (n.endsWith(".png") || n.endsWith(".jpg") || n.endsWith(".jpeg"))
    return "/images/file-icons/image.svg";
  return "/images/file-icons/file.svg";
}

function todayLabel() {
  return new Date().toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function StatusPill({
  ok,
  okLabel,
  pendingLabel,
}: {
  ok: boolean;
  okLabel: string;
  pendingLabel: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-xs px-sm py-2xs text-xs font-medium ${
        ok
          ? "bg-[#E7F7EE] text-[#0F7A43]"
          : "bg-neutral-surface-subtle text-text-body"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          ok ? "bg-[#0F7A43]" : "bg-text-muted"
        }`}
      />
      {ok ? okLabel : pendingLabel}
    </span>
  );
}

function Detail({ label, value }: { label: string; value?: string }) {
  if (!value) return null;
  return (
    <div className="min-w-0">
      <dt className="text-[11px] font-medium text-text-muted">{label}</dt>
      <dd className="mt-0.5 break-words text-sm font-medium text-text-title">
        {value}
      </dd>
    </div>
  );
}

function GstDetailsCard({
  business,
  verified,
  source,
}: {
  business: GstBusiness;
  verified: boolean;
  source?: string;
}) {
  const location = [business.city, business.state].filter(Boolean).join(", ");
  return (
    <div className="overflow-hidden rounded-xs border border-neutral-border-soft bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-border-soft bg-primary-surface-Soft/50 px-md py-sm">
        <div className="min-w-0">
          <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-text-muted">
            {source || "From GST registry"}
          </p>
          <p className="truncate text-sm font-semibold text-text-title">
            {business.tradeName || business.legalName}
          </p>
        </div>
        <StatusPill
          ok={verified}
          okLabel="GST verified"
          pendingLabel={business.status || "Fetched"}
        />
      </div>

      <dl className="grid gap-x-6 gap-y-3 p-md sm:grid-cols-2">
        <Detail label="GSTIN" value={business.gstin} />
        <Detail label="PAN" value={business.pan} />
        <Detail label="Legal name" value={business.legalName} />
        <Detail label="Trade name" value={business.tradeName} />
        <Detail label="Business type" value={business.businessType} />
        <Detail label="Location" value={location || undefined} />
        <Detail label="Phone" value={business.phoneMasked} />
        <Detail label="Email" value={business.emailMasked} />
        {business.address ? (
          <div className="sm:col-span-2">
            <Detail label="Address" value={business.address} />
          </div>
        ) : null}
        {business.promoters && business.promoters.length > 0 ? (
          <div className="sm:col-span-2">
            <Detail label="Promoters" value={business.promoters.join(", ")} />
          </div>
        ) : null}
      </dl>
    </div>
  );
}

export function KycStep({
  onBack,
  onNext,
}: {
  onBack: () => void;
  onNext: () => void;
}) {
  const { state, patch } = useOnboarding();
  const isIndia = (state.country || "India") === "India";
  const inputRef = useRef<HTMLInputElement>(null);

  const [docs, setDocs] = useState<UploadedDoc[]>(state.documents || []);
  const [docError, setDocError] = useState("");
  const [docHint, setDocHint] = useState("");
  const [ocrScanning, setOcrScanning] = useState(false);
  const [dragging, setDragging] = useState(false);

  const [aadhaarVerified, setAadhaarVerified] = useState(
    !!state.aadhaarVerified,
  );
  const [gstin, setGstin] = useState((state.gstin || "").toUpperCase());
  const [gstVerified, setGstVerified] = useState(!!state.gstVerified);
  const [gstError, setGstError] = useState("");
  const [gstSource, setGstSource] = useState(
    state.gstBusiness ? "From GST registry" : "",
  );
  const [business, setBusiness] = useState<GstBusiness | null>(
    state.gstBusiness ?? null,
  );
  const [registeredTaxId, setRegisteredTaxId] = useState(
    state.registeredTaxId || "",
  );
  const [pending, startTransition] = useTransition();

  const gstValid = isValidGstinFormat(gstin);
  const hasGstDetails = !!business?.gstin;
  const gstDone = hasGstDetails || gstVerified;
  const hasDocs = docs.length > 0;

  const progress = useMemo(() => {
    if (!isIndia) return registeredTaxId.trim().length >= 3 ? 1 : 0;
    let n = 0;
    if (aadhaarVerified) n += 1;
    if (gstDone) n += 1;
    return n / 2;
  }, [isIndia, registeredTaxId, aadhaarVerified, gstDone]);

  // Documents are optional - identity/GST is enough to continue.
  const canContinue = useMemo(() => {
    if (!isIndia) return registeredTaxId.trim().length >= 3;
    return aadhaarVerified || gstDone;
  }, [isIndia, registeredTaxId, aadhaarVerified, gstDone]);

  async function lookupGstin(
    id: string,
    opts?: {
      verified?: boolean;
      source?: string;
      documents?: UploadedDoc[];
    },
  ) {
    const res = await fetch("/api/gstin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ gstin: id }),
    });
    const data = await res.json();
    if (!data.business) {
      throw new Error(data.error || "Could not look up this GSTIN");
    }
    const b = data.business as GstBusiness;
    setBusiness(b);
    setGstin(b.gstin);
    setGstVerified(Boolean(opts?.verified ?? true));
    setGstSource(opts?.source || "From GST registry");
    setGstError("");
    patch({
      ...profileFromGstBusiness(b),
      gstVerified: Boolean(opts?.verified ?? true),
      ...(opts?.documents ? { documents: opts.documents } : {}),
    } as Partial<OnboardingData>);
    return b;
  }

  function applyPartialOcr(fields: OcrFields, currentGstin: string) {
    const filled = fillEmptyFields(
      {
        gstin: currentGstin.trim() || undefined,
        pan: business?.pan || state.pan,
        cin: state.cin,
        legalName: business?.legalName || state.entityName || state.companyName,
        tradeName: business?.tradeName || state.companyName,
        address: business?.address || state.address,
        email: state.email,
        phone: business?.phoneMasked || state.phoneMasked,
        aadhaar: state.aadhaar,
      },
      fields,
    );

    if (Object.keys(filled).length === 0) return filled;

    const nextGstin = (filled.gstin || currentGstin || "").toUpperCase();
    if (filled.gstin) setGstin(nextGstin);

    // Seed a details card from the document when registry isn't loaded yet.
    if (!business && (filled.legalName || filled.tradeName || filled.pan || nextGstin)) {
      setBusiness({
        gstin: nextGstin,
        legalName: filled.legalName || filled.tradeName || "",
        tradeName: filled.tradeName || filled.legalName || "",
        businessType: "Other",
        city: "",
        state: "",
        pan: filled.pan || (nextGstin ? nextGstin.slice(2, 12) : ""),
        status: "From document",
        phoneMasked: filled.phone || "",
        emailMasked: filled.email,
        address: filled.address,
        cin: filled.cin,
      });
      setGstSource("From uploaded document");
      setGstVerified(false);
    }

    patch({
      ...(filled.pan ? { pan: filled.pan } : {}),
      ...(filled.cin ? { cin: filled.cin } : {}),
      ...(filled.legalName
        ? { entityName: filled.legalName, companyName: filled.legalName }
        : {}),
      ...(filled.tradeName ? { companyName: filled.tradeName } : {}),
      ...(filled.address ? { address: filled.address } : {}),
      ...(filled.email ? { email: filled.email } : {}),
      ...(filled.phone ? { phoneMasked: filled.phone } : {}),
      ...(filled.aadhaar ? { aadhaar: filled.aadhaar } : {}),
      ...(filled.gstin ? { gstin: filled.gstin } : {}),
    } as Partial<OnboardingData>);

    return filled;
  }

  async function applyOcrFromFiles(files: File[], currentGstin: string) {
    // Any document is fine - we only pull empty KYC fields we still need.
    if (files.length === 0) return;

    setOcrScanning(true);
    setDocHint("Reading document for GST / company details…");
    try {
      const fields = await ocrDocuments(files);
      if (countOcrFields(fields) === 0) {
        setDocHint(
          "Document saved. No GST or company details found - fill them below if needed.",
        );
        return;
      }

      const filled = applyPartialOcr(fields, currentGstin);
      const gstinToFetch = (filled.gstin || "").toUpperCase();

      if (gstinToFetch && !currentGstin.trim()) {
        setDocHint(`Found GSTIN ${gstinToFetch} - fetching registry details…`);
        try {
          await lookupGstin(gstinToFetch, {
            verified: false,
            source: "From uploaded document",
          });
          setDocHint(
            "Pulled details from your document. Review GST below.",
          );
          return;
        } catch {
          setDocHint(
            `Found GSTIN ${gstinToFetch}. Verify it below to load full registry details.`,
          );
          return;
        }
      }

      const n = countOcrFields(filled);
      setDocHint(
        n > 0
          ? `Filled ${n} empty field${n === 1 ? "" : "s"} from your document.`
          : "Document saved. Needed fields were already filled.",
      );
    } catch {
      setDocHint(
        "Document saved. Could not read details - enter GSTIN manually if needed.",
      );
    } finally {
      setOcrScanning(false);
    }
  }

  function addFiles(files: FileList | File[]) {
    setDocError("");
    setDocHint("");
    const list = Array.from(files);
    const existing = new Set(docs.map((d) => d.name.toLowerCase()));
    const next = [...docs];
    const accepted: File[] = [];
    let added = 0;

    for (const file of list) {
      if (file.size > 5 * 1024 * 1024) {
        setDocError(`${file.name} exceeds 5MB`);
        continue;
      }
      if (existing.has(file.name.toLowerCase())) {
        setDocError(`${file.name} is already added`);
        continue;
      }
      next.push({
        id: `${Date.now()}-${file.name}`,
        name: file.name,
        sizeLabel: formatSize(file.size),
        dateLabel: todayLabel(),
      });
      existing.add(file.name.toLowerCase());
      accepted.push(file);
      added += 1;
    }

    setDocs(next);
    patch({ documents: next });
    if (added > 0) {
      void applyOcrFromFiles(accepted, gstin);
    }
  }

  function removeDoc(id: string) {
    const next = docs.filter((d) => d.id !== id);
    setDocs(next);
    patch({ documents: next });
    if (next.length === 0) setDocHint("");
  }

  function verifyAadhaar() {
    startTransition(async () => {
      await new Promise((r) => setTimeout(r, 500));
      setAadhaarVerified(true);
      patch({ aadhaarVerified: true, aadhaar: "XXXX-XXXX-XXXX" });
    });
  }

  function verifyGstin() {
    if (!gstValid) {
      setGstError("Enter a valid 15-character GSTIN");
      return;
    }
    setGstError("");
    startTransition(async () => {
      try {
        await lookupGstin(gstin, {
          verified: true,
          source: "From GST registry",
        });
      } catch (e) {
        setGstError(
          e instanceof Error
            ? e.message
            : "Could not verify this GSTIN right now. Try again.",
        );
      }
    });
  }

  function saveAndContinue() {
    patch({
      kycSaved: true,
      documents: docs,
      aadhaarVerified,
      gstin: business?.gstin || gstin || state.gstin,
      gstVerified: gstVerified || state.gstVerified,
      pan: business?.pan || state.pan,
      address: business?.address || state.address,
      state: business?.state || state.state,
      registeredTaxId: registeredTaxId || undefined,
      gstBusiness: business || state.gstBusiness,
    });
    onNext();
  }

  return (
    <div className="w-full max-w-[768px]">
      <h2 className="text-2xl font-semibold tracking-[-0.48px] text-text-title">
        KYC Details
      </h2>
      <p className="mt-2 text-sm font-medium leading-[22px] text-text-body">
        Verify identity and GST. Company documents are optional - upload any
        time.
      </p>

      <div className="mt-5">
        <div className="mb-2 flex items-center justify-between gap-3">
          <p className="text-xs font-medium text-text-muted">
            {isIndia
              ? aadhaarVerified || gstDone
                ? "Ready to save"
                : "Verify Aadhaar or GSTIN to continue"
              : "Enter your tax ID to continue"}
          </p>
          <span className="text-xs font-semibold tabular-nums text-primary">
            {Math.round(progress * 100)}%
          </span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-pill bg-neutral-surface-subtle">
          <div
            className="h-full rounded-pill bg-primary transition-all duration-500 ease-out"
            style={{ width: `${Math.max(progress * 100, 4)}%` }}
          />
        </div>
      </div>

      <div className="mt-8 flex flex-col gap-2xbig">
        {isIndia ? (
          <>
            {/* 1. Optional company documents - single uploader, multiple files */}
            <div className="rounded-xs border border-neutral-border-soft bg-white p-md">
              <div className="mb-md flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-text-title">
                    1. Company documents{" "}
                    <span className="font-normal text-text-muted">(optional)</span>
                  </p>
                  <p className="mt-0.5 text-xs text-text-body">
                    Upload any document. We only pull the details we still need
                    (GSTIN, PAN, company name, address) into empty fields.
                  </p>
                </div>
                <StatusPill
                  ok={hasDocs}
                  okLabel={`${docs.length} uploaded`}
                  pendingLabel="Optional"
                />
              </div>

              <div
                role="button"
                tabIndex={0}
                onClick={() => inputRef.current?.click()}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ")
                    inputRef.current?.click();
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);
                  if (e.dataTransfer.files?.length)
                    addFiles(e.dataTransfer.files);
                }}
                className={`flex cursor-pointer flex-col items-center justify-center rounded-xs border border-dashed px-4 py-7 text-center transition ${
                  dragging
                    ? "border-primary bg-primary-surface-Soft"
                    : "border-primary/40 bg-white hover:border-primary hover:bg-primary-surface-Soft/40"
                }`}
              >
                <p className="text-sm font-medium text-text-title">
                  Drop files here or browse
                </p>
                <p className="mt-1 text-xs text-text-muted">
                  Any file · PDF, JPG, PNG, DOC · max 5MB each · multiple allowed
                </p>
                <span className="mt-3 inline-flex h-9 items-center rounded-xs border border-primary bg-primary px-md text-sm font-medium text-white">
                  {ocrScanning ? "Fetching details…" : "Upload documents"}
                </span>
                <input
                  ref={inputRef}
                  type="file"
                  accept="*/*,.pdf,.png,.jpg,.jpeg,.doc,.docx,.webp,application/pdf,image/*,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  className="hidden"
                  multiple
                  onChange={(e) => {
                    if (e.target.files?.length) addFiles(e.target.files);
                    e.target.value = "";
                  }}
                />
              </div>

              {docError ? (
                <p className="mt-2 text-xs font-medium text-text-error">
                  {docError}
                </p>
              ) : null}
              {docHint ? (
                <p className="mt-2 text-xs font-medium text-primary">{docHint}</p>
              ) : null}

              {docs.length > 0 ? (
                <ul className="mt-3 space-y-2">
                  {docs.map((d) => (
                    <li
                      key={d.id}
                      className="flex items-center gap-3 rounded-xs border border-neutral-border-soft bg-white px-3 py-2"
                    >
                      <Image
                        src={fileIcon(d.name)}
                        alt=""
                        width={28}
                        height={28}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-text-title">
                          {d.name}
                        </p>
                        <p className="text-[11px] text-text-muted">
                          {d.sizeLabel} · {d.dateLabel}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeDoc(d.id)}
                        className="text-xs font-medium text-text-error"
                      >
                        Remove
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>

            {/* 2. Aadhaar */}
            <div className="rounded-xs border border-neutral-border-soft bg-white p-md">
              <div className="mb-md flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-text-title">
                    2. Aadhaar
                  </p>
                  <p className="mt-0.5 text-xs text-text-body">
                    Verify once with DigiLocker - no extra upload needed.
                  </p>
                </div>
                <StatusPill
                  ok={aadhaarVerified}
                  okLabel="Verified"
                  pendingLabel="Pending"
                />
              </div>

              {aadhaarVerified ? (
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex h-10 items-center rounded-xs bg-[#10B981] px-md text-sm font-medium text-white">
                    Verified
                  </span>
                  <span className="font-mono text-sm text-text-body">
                    XXXX-XXXX-XXXX
                  </span>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={pending}
                  onClick={verifyAadhaar}
                  className="inline-flex h-10 items-center justify-center rounded-xs border border-primary bg-primary px-md text-sm font-medium text-white transition hover:opacity-90 disabled:opacity-50"
                >
                  {pending ? "Verifying…" : "Verify with DigiLocker"}
                </button>
              )}
            </div>

            {/* 3. GSTIN - full-width, proper stack */}
            <div className="rounded-xs border border-neutral-border-soft bg-white p-md">
              <div className="mb-md flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-text-title">
                    3. GSTIN
                  </p>
                  <p className="mt-0.5 text-xs text-text-body">
                    {hasGstDetails
                      ? "Review registry details. Change the GSTIN anytime to refresh."
                      : "Paste a real GSTIN or use the demo - details update below."}
                  </p>
                </div>
                <StatusPill
                  ok={gstDone}
                  okLabel={gstVerified ? "Verified" : "Fetched"}
                  pendingLabel="Pending"
                />
              </div>

              <div className="space-y-3">
                <div>
                  <FieldLabel>GSTIN</FieldLabel>
                  <div className="mt-1 flex flex-col gap-sm sm:flex-row">
                    <div className="min-w-0 flex-1">
                      <FieldInput
                        value={gstin}
                        maxLength={15}
                        placeholder="15-character GST number"
                        error={gstError}
                        className="font-mono"
                        onChange={(e) => {
                          setGstin(
                            e.target.value
                              .toUpperCase()
                              .replace(/[^0-9A-Z]/g, "")
                              .slice(0, 15),
                          );
                          setGstError("");
                        }}
                      />
                    </div>
                    <button
                      type="button"
                      disabled={!gstValid || pending}
                      onClick={verifyGstin}
                      className={`h-10 shrink-0 rounded-xs border px-md text-sm font-medium transition ${
                        gstValid
                          ? "border-primary bg-primary text-white hover:opacity-90"
                          : "border-neutral-border-soft bg-neutral-surface-subtle text-text-muted"
                      } disabled:opacity-70`}
                    >
                      {pending
                        ? "Updating…"
                        : hasGstDetails
                          ? "Refresh"
                          : "Verify"}
                    </button>
                  </div>
                  {!hasGstDetails ? (
                    <DemoGstinPicker
                      disabled={pending}
                      onPick={(value) => {
                        setGstin(value);
                        setGstError("");
                        startTransition(async () => {
                          try {
                            await lookupGstin(value, {
                              verified: true,
                              source: "From GST registry",
                            });
                          } catch (e) {
                            setGstError(
                              e instanceof Error
                                ? e.message
                                : "Could not verify this GSTIN right now. Try again.",
                            );
                          }
                        });
                      }}
                    />
                  ) : null}
                </div>

                {hasGstDetails ? (
                  <GstDetailsCard
                    business={business!}
                    verified={gstVerified}
                    source={gstSource}
                  />
                ) : (
                  <div className="rounded-xs border border-dashed border-neutral-border-soft bg-white px-4 py-6 text-center">
                    <p className="text-sm text-text-body">
                      Registry details will appear here after you upload a
                      document or verify a GSTIN.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </>
        ) : (
          <div className="rounded-xs border border-neutral-border-soft bg-white p-md">
            <FieldLabel required>Registered Tax ID</FieldLabel>
            <div className="mt-1">
              <FieldInput
                value={registeredTaxId}
                placeholder="Enter ID Number"
                onChange={(e) => setRegisteredTaxId(e.target.value)}
              />
            </div>
          </div>
        )}
      </div>

      <OnboardingFooter
        showBack
        disableNext={!canContinue}
        onBack={onBack}
        onNext={saveAndContinue}
      />
    </div>
  );
}
