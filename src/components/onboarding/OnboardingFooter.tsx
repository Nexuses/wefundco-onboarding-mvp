"use client";

import { createPortal } from "react-dom";
import { useProfileLayout } from "@/components/profile/ProfileLayoutContext";

export function OnboardingFooter({
  showBack,
  nextLabel = "Save & Continue",
  disableNext,
  onBack,
  onNext,
}: {
  showBack?: boolean;
  nextLabel?: string;
  disableNext?: boolean;
  onBack?: () => void;
  onNext?: () => void;
}) {
  const profile = useProfileLayout();
  // Inside the profile shell: Previous/Next live in the sticky footer.
  const backVisible = profile ? !profile.isFirst : showBack;
  const handleBack = profile ? profile.onPrev : onBack;

  const buttons = (
    <>
        {backVisible ? (
          <button
            type="button"
            className="flex items-center gap-3xs px-md py-3xs rounded-xs border border-neutral-border-subtle bg-white text-text-title text-sm font-medium leading-5 hover:bg-neutral-surface-subtle transition-colors"
            onClick={handleBack}
          >
            <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
              <path
                d="M13.9999 7.99979C13.9999 8.1324 13.9472 8.25958 13.8535 8.35334C13.7597 8.44711 13.6325 8.49979 13.4999 8.49979H3.70678L7.35366 12.146C7.40011 12.1925 7.43696 12.2476 7.4621 12.3083C7.48724 12.369 7.50018 12.4341 7.50018 12.4998C7.50018 12.5655 7.48724 12.6305 7.4621 12.6912C7.43696 12.7519 7.40011 12.8071 7.35366 12.8535C7.3072 12.9 7.25205 12.9368 7.19135 12.962C7.13066 12.9871 7.0656 13.0001 6.99991 13.0001C6.93421 13.0001 6.86915 12.9871 6.80846 12.962C6.74776 12.9368 6.69261 12.9 6.64615 12.8535L2.14615 8.35354C2.09967 8.3071 2.06279 8.25196 2.03763 8.19126C2.01246 8.13056 1.99951 8.0655 1.99951 7.99979C1.99951 7.93408 2.01246 7.86902 2.03763 7.80832C2.06279 7.74762 2.09967 7.69248 2.14615 7.64604L6.64615 3.14604C6.73997 3.05222 6.86722 2.99951 6.99991 2.99951C7.13259 2.99951 7.25984 3.05222 7.35366 3.14604C7.44748 3.23986 7.50018 3.36711 7.50018 3.49979C7.50018 3.63247 7.44748 3.75972 7.35366 3.85354L3.70678 7.49979H13.4999C13.6325 7.49979 13.7597 7.55247 13.8535 7.64624C13.9472 7.74 13.9999 7.86718 13.9999 7.99979Z"
                fill="#3C495D"
              />
            </svg>
            <span>{profile ? "Previous" : "Back"}</span>
          </button>
        ) : (
          <div />
        )}

        <button
          type="button"
          disabled={disableNext || nextLabel === "Please wait"}
          onClick={onNext}
          className="flex items-center gap-3xs px-md py-3xs rounded-xs bg-primary text-text-inverse text-sm font-medium leading-5 hover:bg-opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span>{nextLabel}</span>
          {nextLabel !== "Please wait" ? (
            <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
              <path
                d="M13.8538 8.35354L9.35375 12.8535C9.25993 12.9474 9.13268 13.0001 9 13.0001C8.86732 13.0001 8.74007 12.9474 8.64625 12.8535C8.55243 12.7597 8.49972 12.6325 8.49972 12.4998C8.49972 12.3671 8.55243 12.2399 8.64625 12.146L12.2931 8.49979H2.5C2.36739 8.49979 2.24021 8.44711 2.14645 8.35334C2.05268 8.25958 2 8.1324 2 7.99979C2 7.86718 2.05268 7.74 2.14645 7.64624C2.24021 7.55247 2.36739 7.49979 2.5 7.49979H12.2931L8.64625 3.85354C8.55243 3.75972 8.49972 3.63247 8.49972 3.49979C8.49972 3.36711 8.55243 3.23986 8.64625 3.14604C8.74007 3.05222 8.86732 2.99951 9 2.99951C9.13268 2.99951 9.25993 3.05222 9.35375 3.14604L13.8538 7.64604C13.9002 7.69248 13.9371 7.74762 13.9623 7.80832C13.9874 7.86902 14.0004 7.93408 14.0004 7.99979C14.0004 8.0655 13.9874 8.13056 13.9623 8.19126C13.9371 8.25196 13.9002 8.3071 13.8538 8.35354Z"
                fill="white"
              />
            </svg>
          ) : null}
        </button>
    </>
  );

  if (profile) {
    return profile.footerEl ? createPortal(buttons, profile.footerEl) : null;
  }

  return (
    <div className="mt-14 pb-10">
      <div className="border-t border-[#E6EEF3] pt-6 flex items-center justify-between">
        {buttons}
      </div>
    </div>
  );
}
