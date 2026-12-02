"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useOnboarding } from "@/lib/onboarding-store";
import type { OnboardingData, OnboardingRole } from "@/lib/onboarding.config";
import { buildDescription, type DescPart } from "@/lib/company-description";
import { useProfileLayout } from "./ProfileLayoutContext";

function readText(el: HTMLElement) {
  return (el.innerText || "").replace(/\u00a0/g, " ").trim();
}

/** Inline editable "orange" token. */
function OrangeToken({
  field,
  placeholder,
  value,
  onDraft,
  onCommit,
}: {
  field: string;
  placeholder: string;
  value: string;
  onDraft: (field: string, v: string) => void;
  onCommit: (field: string, v: string) => void;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  // keep the DOM in sync with the store, but never overwrite while typing
  useEffect(() => {
    const el = ref.current;
    if (el && document.activeElement !== el && readText(el) !== value) {
      el.innerText = value;
    }
  }, [value]);

  return (
    <span
      ref={ref}
      role="textbox"
      contentEditable
      suppressContentEditableWarning
      spellCheck={false}
      data-placeholder={placeholder}
      data-empty={value ? "false" : "true"}
      className="token-orange"
      onInput={(e) => {
        const t = readText(e.currentTarget);
        e.currentTarget.dataset.empty = t ? "false" : "true";
        onDraft(field, t);
      }}
      onBlur={(e) => onCommit(field, readText(e.currentTarget))}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          e.currentTarget.blur();
        }
      }}
    />
  );
}

function renderPart(
  part: DescPart,
  key: number,
  onDraft: (f: string, v: string) => void,
  onCommit: (f: string, v: string) => void,
) {
  if (part.kind === "text") return <span key={key}>{part.text}</span>;
  if (part.kind === "grey") {
    return part.value ? (
      <span
        key={key}
        className="rounded bg-slate-100 px-0.5 text-text-sub_title"
        title="Auto-filled from your profile"
      >
        {part.value}
      </span>
    ) : (
      <span key={key} className="text-slate-400">
        [{part.label}]
      </span>
    );
  }
  return (
    <OrangeToken
      key={key}
      field={part.field}
      placeholder={part.placeholder}
      value={part.value}
      onDraft={onDraft}
      onCommit={onCommit}
    />
  );
}

function PanelBody({
  role,
  stickyButton,
}: {
  role: OnboardingRole;
  stickyButton: boolean;
}) {
  const { state, patch } = useOnboarding();
  const layout = useProfileLayout();
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [justSaved, setJustSaved] = useState(false);

  const mode = state.companyDescMode ?? "template";
  const manual = state.companyDescManualText ?? "";

  const built = useMemo(
    () => buildDescription(role, state, draft),
    [role, state, draft],
  );

  const onDraft = (field: string, v: string) =>
    setDraft((d) => ({ ...d, [field]: v }));
  const onCommit = (field: string, v: string) => {
    patch({ [field]: v } as Partial<OnboardingData>);
    setDraft((d) => {
      const { [field]: _omit, ...rest } = d;
      void _omit;
      return rest;
    });
  };

  const canSave = mode === "template" ? built.completed > 0 : !!manual.trim();

  const save = () => {
    if (!canSave) return;
    const text = mode === "template" ? built.text : manual.trim();
    patch({
      ...(draft as Partial<OnboardingData>),
      companyDescSavedText: text,
      companyDescSavedAt: new Date().toISOString(),
    });
    setDraft({});
    setJustSaved(true);
  };

  useEffect(() => {
    if (!justSaved) return;
    const t = setTimeout(() => setJustSaved(false), 2500);
    return () => clearTimeout(t);
  }, [justSaved]);

  const saveButton = (
    <button
      type="button"
      onClick={save}
      disabled={!canSave}
      className="flex items-center gap-3xs px-md py-3xs rounded-xs bg-primary text-text-inverse text-sm font-medium leading-5 hover:bg-opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {justSaved ? "Saved ✓" : "Save Company Description"}
    </button>
  );

  const pct = Math.round((built.completed / Math.max(built.total, 1)) * 100);

  return (
    <div>
      <h3 className="text-lg font-semibold text-text-title">
        Company Description
      </h3>
      <p className="mt-1 text-sm text-text-muted">
        Investors read this first. We pre-filled what we know from your GST
        lookup. Complete the highlighted parts.
      </p>

      <div className="mt-4 flex gap-6 text-sm text-text-body">
        {(
          [
            ["template", "Use template"],
            ["custom", "Write my own"],
          ] as const
        ).map(([val, label]) => (
          <label key={val} className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              className="accent-[#1895B2]"
              checked={mode === val}
              onChange={() => patch({ companyDescMode: val })}
            />
            {label}
          </label>
        ))}
      </div>

      {mode === "template" ? (
        <>
          <div className="mt-4 rounded-lg border border-primary/15 bg-primary-surface-Soft px-4 py-3">
            <div className="flex items-center justify-between text-xs text-text-body">
              <span>
                {built.completed}/{built.total} details completed
              </span>
              <span>{pct}%</span>
            </div>
            <div className="mt-2 h-1.5 w-full rounded-full bg-primary-surface-subtle">
              <div
                className="h-1.5 rounded-full bg-primary transition-all"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          <div className="mt-4 space-y-4 rounded-lg border border-primary/15 bg-primary-surface-Soft px-4 py-3 text-sm leading-7 text-text-body">
            {built.paragraphs.map((parts, i) => (
              <p key={i}>
                {parts.map((part, j) => renderPart(part, j, onDraft, onCommit))}
              </p>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap gap-4 text-xs text-text-muted">
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-3 w-3 rounded bg-primary-surface-subtle" />
              Auto-filled
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-3 w-3 rounded bg-orange-200" />
              Click to edit
            </span>
          </div>
        </>
      ) : (
        <textarea
          value={manual}
          onChange={(e) => patch({ companyDescManualText: e.target.value })}
          rows={12}
          placeholder="Describe your company in your own words…"
          className="mt-4 w-full rounded-lg border border-primary/15 bg-primary-surface-Soft px-4 py-3 text-sm text-text-body outline-none focus:border-primary"
        />
      )}

      {justSaved ? (
        <p className="mt-3 text-sm text-emerald-600">
          Company description saved.
        </p>
      ) : state.companyDescSavedAt ? (
        <p className="mt-3 text-xs text-text-muted">
          Last saved{" "}
          {new Date(state.companyDescSavedAt).toLocaleString(undefined, {
            dateStyle: "medium",
            timeStyle: "short",
          })}
        </p>
      ) : null}

      {stickyButton && layout?.saveEl ? (
        createPortal(saveButton, layout.saveEl)
      ) : !stickyButton ? (
        <div className="mt-4">{saveButton}</div>
      ) : null}
    </div>
  );
}

/** Desktop: sticky right column (Save lives in the footer). */
export function CompanyDescriptionPanel({ role }: { role: OnboardingRole }) {
  return <PanelBody role={role} stickyButton />;
}

/** Mobile: collapsible block under the tabs. */
export function CompanyDescriptionMobile({ role }: { role: OnboardingRole }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-lg border border-neutral-border-soft">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between px-4 py-3 text-sm font-medium text-text-title"
      >
        Company Description
        <span className="text-text-muted">{open ? "−" : "+"}</span>
      </button>
      {open ? (
        <div className="border-t border-neutral-border-soft p-4">
          <PanelBody role={role} stickyButton={false} />
        </div>
      ) : null}
    </div>
  );
}
