"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export function FieldLabel({
  children,
  required,
}: {
  children: ReactNode;
  required?: boolean;
}) {
  return (
    <div className="flex items-center gap-xs pb-2xs relative">
      <label className="text-sm font-normal text-text-title leading-5">
        {children}
      </label>
      {required ? (
        <span className="text-sm font-medium text-text-error leading-5 absolute top-[-3px] -right-2">
          *
        </span>
      ) : null}
    </div>
  );
}

export function FieldInput({
  value,
  onChange,
  placeholder,
  className = "",
  error,
  ...rest
}: React.InputHTMLAttributes<HTMLInputElement> & { error?: string }) {
  return (
    <div className="w-full">
      <input
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`w-full rounded-xs border bg-white px-md py-sm text-sm font-normal text-text-title transition-all outline-none hover:border-primary focus:border-primary focus:ring-1 focus:ring-primary ${
          error ? "border-text-error" : "border-neutral-border-soft"
        } ${className}`}
        {...rest}
      />
      {error ? (
        <p className="text-xs font-medium text-text-error leading-4 mt-1">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function SelectDropdown({
  value,
  options,
  placeholder,
  onChange,
  error,
}: {
  value: string;
  options: string[];
  placeholder: string;
  onChange: (v: string) => void;
  error?: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  return (
    <div className="relative w-full" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`w-full rounded-xs border bg-white px-md py-sm text-sm font-normal text-text-title transition-all flex items-center justify-between hover:border-primary focus:border-primary focus:ring-1 focus:ring-primary ${
          open ? "border-primary ring-1 ring-primary" : "border-neutral-border-soft"
        }`}
      >
        <span className={!value ? "text-text-muted font-normal" : ""}>
          {value || placeholder}
        </span>
        <svg
          className={`w-4 h-4 text-text-title transition-transform ${open ? "rotate-180" : ""}`}
          viewBox="0 0 16 16"
          fill="none"
        >
          <path
            d="M13.3535 6.35378L8.35354 11.3538C8.3071 11.4003 8.25196 11.4372 8.19126 11.4623C8.13056 11.4875 8.0655 11.5004 7.99979 11.5004C7.93408 11.5004 7.86902 11.4875 7.80832 11.4623C7.74762 11.4372 7.69248 11.4003 7.64604 11.3538L2.64604 6.35378C2.55222 6.25996 2.49951 6.13272 2.49951 6.00003C2.49951 5.86735 2.55222 5.7401 2.64604 5.64628C2.73986 5.55246 2.86711 5.49976 2.99979 5.49976C3.13247 5.49976 3.25972 5.55246 3.35354 5.64628L7.99979 10.2932L12.646 5.64628C12.73993 5.55246 12.86711 5.49976 12.9998 5.49976C13.1325 5.49976 13.2597 5.55246 13.3535 5.64628C13.4473 5.7401 13.5 5.86735 13.5 6.00003C13.5 6.13272 13.4473 6.25996 13.3535 6.35378Z"
            fill="currentColor"
          />
        </svg>
      </button>
      {open ? (
        <div className="absolute z-30 mt-1 w-full max-h-56 overflow-auto rounded-xs border border-neutral-border-soft bg-white shadow-lg">
          {options.map((opt) => (
            <button
              key={opt}
              type="button"
              className={`w-full text-left px-md py-sm text-sm ${
                value === opt
                  ? "bg-primary/10 text-primary"
                  : "text-text-title hover:bg-neutral-surface-Hover"
              }`}
              onClick={() => {
                onChange(opt);
                setOpen(false);
              }}
            >
              {opt}
            </button>
          ))}
        </div>
      ) : null}
      {error ? (
        <p className="text-xs font-medium text-text-error leading-4 mt-1">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function ChipToggle({
  selected,
  label,
  onToggle,
  onRemove,
}: {
  selected: boolean;
  label: string;
  onToggle: () => void;
  onRemove?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`inline-flex items-center gap-2xs rounded-[8px] px-sm lg:px-big py-3xs text-sm font-medium border transition ${
        selected
          ? "border-primary-border-subtle bg-primary-surface-Soft text-primary"
          : "border-neutral-border-subtle bg-neutral-surface-subtle text-text-title"
      }`}
    >
      {label}
      {selected && onRemove ? (
        <span
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="text-primary"
        >
          ×
        </span>
      ) : null}
    </button>
  );
}

export function MultiSelectChips({
  options,
  values,
  onChange,
  placeholder,
}: {
  options: string[];
  values: string[];
  onChange: (v: string[]) => void;
  placeholder: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  function toggle(opt: string) {
    if (values.includes(opt)) onChange(values.filter((v) => v !== opt));
    else onChange([...values, opt]);
  }

  return (
    <div className="w-full" ref={ref}>
      <div className="flex flex-wrap gap-2 mb-2">
        {values.map((v) => (
          <span
            key={v}
            className="inline-flex items-center gap-1 bg-primary/10 text-primary text-xs rounded-2xs px-2 py-1"
          >
            {v}
            <button type="button" onClick={() => toggle(v)}>
              ×
            </button>
          </span>
        ))}
      </div>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`w-full rounded-xs border bg-white px-md py-sm text-sm text-left ${
          open ? "border-primary ring-1 ring-primary" : "border-neutral-border-soft"
        }`}
      >
        <span className={values.length ? "text-text-title" : "text-text-muted"}>
          {values.length ? `${values.length} selected` : placeholder}
        </span>
      </button>
      {open ? (
        <div className="mt-1 max-h-56 overflow-auto rounded-xs border border-neutral-border-soft bg-white shadow-lg">
          {options.map((opt) => (
            <label
              key={opt}
              className="flex items-center gap-2 px-md py-sm text-sm hover:bg-neutral-surface-Hover cursor-pointer"
            >
              <input
                type="checkbox"
                checked={values.includes(opt)}
                onChange={() => toggle(opt)}
                className="accent-primary"
              />
              {opt}
            </label>
          ))}
        </div>
      ) : null}
    </div>
  );
}
