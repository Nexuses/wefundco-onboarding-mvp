"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { applyDocOcrToProfile } from "@/lib/apply-doc-ocr";
import type { UploadedDoc } from "@/lib/onboarding.config";
import { useOnboarding } from "@/lib/onboarding-store";
import { OnboardingFooter } from "../OnboardingFooter";

function formatSize(bytes: number): string {
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) return `${mb.toFixed(1)} MB`;
  const kb = bytes / 1024;
  return `${Math.max(1, Math.round(kb))} KB`;
}

function fileIcon(name: string): string {
  const n = name.toLowerCase();
  if (n.endsWith(".pdf")) return "/images/file-icons/pdf.svg";
  if (n.endsWith(".doc") || n.endsWith(".docx")) return "/images/file-icons/doc.svg";
  if (n.endsWith(".png") || n.endsWith(".jpg") || n.endsWith(".jpeg"))
    return "/images/file-icons/image.svg";
  if (n.endsWith(".svg")) return "/images/file-icons/svg.svg";
  return "/images/file-icons/file.svg";
}

function todayLabel() {
  return new Date().toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function DocumentsStep({
  onBack,
  onNext,
  title = "Documents",
  subtitle = "Add documents to strengthen your profile and build trust with matches.",
}: {
  onBack: () => void;
  onNext: () => void;
  title?: string;
  subtitle?: string;
}) {
  const { state, patch } = useOnboarding();
  const [docs, setDocs] = useState<UploadedDoc[]>(state.documents || []);
  const [error, setError] = useState("");
  const [hint, setHint] = useState("");
  const [scanning, setScanning] = useState(false);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function runOcr(files: File[]) {
    if (!files.length) return;
    setScanning(true);
    setHint("Reading document for company / GST details…");
    try {
      const result = await applyDocOcrToProfile(files, state);
      if (Object.keys(result.patch).length > 0) {
        patch(result.patch);
      }
      setHint(result.message);
    } catch {
      setHint(
        "Document saved. Could not read details automatically - update KYC or Company manually.",
      );
    } finally {
      setScanning(false);
    }
  }

  function addFiles(files: FileList | File[]) {
    setError("");
    setHint("");
    const list = Array.from(files);
    const existing = new Set(docs.map((d) => d.name.toLowerCase()));
    const next: UploadedDoc[] = [...docs];
    const accepted: File[] = [];

    for (const file of list) {
      if (file.size > 5 * 1024 * 1024) {
        setError(`${file.name} exceeds 5MB`);
        continue;
      }
      if (existing.has(file.name.toLowerCase())) {
        setError(`${file.name} is already added`);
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
    }
    setDocs(next);
    patch({ documents: next });
    if (accepted.length > 0) void runOcr(accepted);
  }

  function removeDoc(id: string) {
    const next = docs.filter((d) => d.id !== id);
    setDocs(next);
    patch({ documents: next });
    if (next.length === 0) setHint("");
  }

  return (
    <div className="w-full max-w-[768px]">
      <h2 className="text-2xl font-semibold text-text-title tracking-[-0.48px]">
        {title}
      </h2>
      <p className="mt-2 text-sm font-medium text-text-body leading-[22px]">
        {subtitle} Empty GST / company fields autofill from the file when we can
        read them.
      </p>

      <div className="mt-8 space-y-3">
        <div className="text-sm text-text-title font-medium">Upload Documents</div>
        <div
          role="button"
          tabIndex={0}
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            if (e.dataTransfer.files?.length) addFiles(e.dataTransfer.files);
          }}
          className={`relative border border-dashed rounded-lg px-5 py-4 cursor-pointer hover:border-primary transition ${
            dragging
              ? "border-primary bg-primary/5"
              : "border-neutral-border-soft bg-neutral-surface-Hover"
          }`}
        >
          <div className="flex items-start gap-3">
            <Image
              src="/images/upload-icon.svg"
              alt=""
              width={28}
              height={28}
              className="mt-0.5"
            />
            <div className="text-left">
              <div className="text-sm font-medium text-text-title">
                {scanning
                  ? "Fetching details from document…"
                  : "Drop files here or click to upload."}
              </div>
              <div className="mt-0.5 text-xs text-text-body">
                Any document · PDF, JPG, PNG or DOC (max. 5MB)
              </div>
            </div>
          </div>
          <input
            ref={inputRef}
            type="file"
            multiple
            className="hidden"
            accept=".doc,.docx,.pdf,.jpg,.jpeg,.png,.svg,image/*,application/pdf"
            onChange={(e) => {
              if (e.target.files?.length) addFiles(e.target.files);
              e.target.value = "";
            }}
          />
        </div>
        {error ? <p className="text-xs text-red-600">{error}</p> : null}
        {hint ? (
          <p className="text-xs font-medium text-primary">{hint}</p>
        ) : null}
      </div>

      <div className="mt-4 space-y-4">
        {docs.map((d) => (
          <div key={d.id} className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-md flex items-center justify-center">
              <Image src={fileIcon(d.name)} alt="" width={32} height={32} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm text-text-title font-medium truncate">
                {d.name}
              </div>
              <div className="text-xs text-text-body mt-0.5">
                {d.sizeLabel} <span className="mx-1">•</span> {d.dateLabel}
              </div>
            </div>
            <button
              type="button"
              className="w-9 h-9 rounded-lg grid place-items-center hover:bg-neutral-surface-Hover transition"
              onClick={() => removeDoc(d.id)}
              title="Delete"
            >
              <Image src="/images/trash.svg" alt="" width={16} height={16} />
            </button>
          </div>
        ))}
      </div>

      <OnboardingFooter
        showBack
        nextLabel="Save & Continue"
        onBack={onBack}
        onNext={() => {
          patch({ documents: docs });
          onNext();
        }}
      />
    </div>
  );
}
