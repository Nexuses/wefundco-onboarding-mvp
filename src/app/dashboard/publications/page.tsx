"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { DEMO_EVENTS, DEMO_PUBLICATIONS } from "@/lib/demo-hub";

const COUNTRY_OPTIONS = [
  { code: "IN", label: "India" },
  { code: "AE", label: "UAE" },
  { code: "GB", label: "United Kingdom" },
  { code: "US", label: "United States" },
  { code: "SG", label: "Singapore" },
];

const CATEGORY_OPTIONS = [
  { value: "technology", label: "Technology" },
  { value: "business", label: "Business" },
  { value: "politics", label: "Politics" },
  { value: "breaking", label: "Breaking" },
];

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      className={`h-4 w-4 text-text-sub_title transition-transform ${open ? "rotate-180" : ""}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg className="h-3 w-3 text-white" viewBox="0 0 12 12" fill="none" aria-hidden>
      <path
        d="M10 3L4.5 8.5L2 6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function PublicationsPage() {
  const [showCountry, setShowCountry] = useState(false);
  const [showCategory, setShowCategory] = useState(false);
  const [selectedCountries, setSelectedCountries] = useState<string[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const countryRef = useRef<HTMLDivElement>(null);
  const categoryRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      const target = e.target as Node;
      if (countryRef.current && !countryRef.current.contains(target)) {
        setShowCountry(false);
      }
      if (categoryRef.current && !categoryRef.current.contains(target)) {
        setShowCategory(false);
      }
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const publications = useMemo(() => {
    return DEMO_PUBLICATIONS.filter((pub) => {
      const countryOk =
        selectedCountries.length === 0 ||
        selectedCountries.includes(pub.countryCode);
      const categoryOk =
        selectedCategories.length === 0 ||
        selectedCategories.includes(pub.category);
      return countryOk && categoryOk;
    });
  }, [selectedCountries, selectedCategories]);

  function toggleCountry(code: string) {
    setSelectedCountries((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  }

  function toggleCategory(value: string) {
    setSelectedCategories((prev) =>
      prev.includes(value) ? prev.filter((c) => c !== value) : [...prev, value]
    );
  }

  return (
    <DashboardShell
      right={
        <div>
          <h3 className="text-sm font-semibold text-text-title">
            Upcoming events
          </h3>
          <ul className="mt-3 space-y-3">
            {DEMO_EVENTS.slice(0, 3).map((e) => (
              <li key={e.id} className="text-sm text-text-body">
                <p className="font-medium text-text-title">{e.name}</p>
                <p className="mt-0.5 text-xs text-text-muted">{e.dateLabel}</p>
              </li>
            ))}
          </ul>
        </div>
      }
    >
      <div className="mb-2">
        <h1 className="text-[28px] font-semibold leading-9 tracking-[-0.56px] text-text-title">
          Publications
        </h1>
        <p className="text-sm font-medium leading-[22px] text-text-body">
          Browse the latest articles, news, and reports on business, finance,
          and investment.
        </p>
      </div>

      <div className="flex flex-col gap-[10px] pb-3 pt-2 sm:flex-row sm:items-center">
        <div className="flex flex-1 items-center gap-2">
          <div ref={countryRef} className="relative shrink-0">
            <button
              type="button"
              onClick={() => {
                setShowCountry((v) => !v);
                setShowCategory(false);
              }}
              className={`inline-flex h-8 items-center gap-2 rounded-lg border bg-white px-4 text-xs transition-colors hover:border-neutral-border-subtle hover:text-text-sub_title ${
                showCountry || selectedCountries.length
                  ? "border-neutral-border-subtle font-medium text-text-title"
                  : "border-neutral-border-soft font-normal text-text-body"
              }`}
            >
              <span>Country</span>
              {selectedCountries.length ? (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#F59E0B] px-1 text-xs font-semibold text-white">
                  {selectedCountries.length}
                </span>
              ) : null}
              <Chevron open={showCountry} />
            </button>
            {showCountry ? (
              <div className="absolute z-50 mt-2 w-[200px] overflow-hidden rounded-lg border border-neutral-border-soft bg-white shadow-lg">
                <div className="max-h-64 overflow-auto p-2">
                  {COUNTRY_OPTIONS.map((c) => {
                    const on = selectedCountries.includes(c.code);
                    return (
                      <button
                        key={c.code}
                        type="button"
                        onClick={() => toggleCountry(c.code)}
                        className="flex w-full items-center gap-2 rounded-md px-3 py-1.5 text-left text-xs transition-colors hover:bg-neutral-surface-Hover"
                      >
                        <span
                          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-all ${
                            on
                              ? "border-primary bg-primary"
                              : "border-neutral-border-subtle bg-white"
                          }`}
                        >
                          {on ? <CheckIcon /> : null}
                        </span>
                        <span className="flex-1 text-text-body">{c.label}</span>
                        <span className="text-[10px] font-semibold uppercase text-text-muted">
                          {c.code}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </div>

          <div ref={categoryRef} className="relative shrink-0">
            <button
              type="button"
              onClick={() => {
                setShowCategory((v) => !v);
                setShowCountry(false);
              }}
              className={`inline-flex h-8 items-center gap-2 rounded-lg border bg-white px-4 text-xs transition-colors hover:border-neutral-border-subtle hover:text-text-sub_title ${
                showCategory || selectedCategories.length
                  ? "border-neutral-border-subtle font-medium text-text-title"
                  : "border-neutral-border-soft font-normal text-text-body"
              }`}
            >
              <span>Category</span>
              {selectedCategories.length ? (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#F59E0B] px-1 text-xs font-semibold text-white">
                  {selectedCategories.length}
                </span>
              ) : null}
              <Chevron open={showCategory} />
            </button>
            {showCategory ? (
              <div className="absolute z-50 mt-2 w-[200px] overflow-hidden rounded-lg border border-neutral-border-soft bg-white shadow-lg">
                <div className="max-h-64 overflow-auto p-2">
                  {CATEGORY_OPTIONS.map((cat) => {
                    const on = selectedCategories.includes(cat.value);
                    return (
                      <button
                        key={cat.value}
                        type="button"
                        onClick={() => toggleCategory(cat.value)}
                        className="flex w-full items-center gap-2 rounded-md px-3 py-1.5 text-left text-xs transition-colors hover:bg-neutral-surface-Hover"
                      >
                        <span
                          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-all ${
                            on
                              ? "border-primary bg-primary"
                              : "border-neutral-border-subtle bg-white"
                          }`}
                        >
                          {on ? <CheckIcon /> : null}
                        </span>
                        <span className="flex-1 text-text-body">{cat.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </div>
        </div>

        {selectedCountries.length || selectedCategories.length ? (
          <button
            type="button"
            onClick={() => {
              setSelectedCountries([]);
              setSelectedCategories([]);
            }}
            className="inline-flex items-center gap-1 p-3 text-sm font-medium text-[#64758D] transition-colors hover:text-text-title"
          >
            Clear Filters
          </button>
        ) : null}
      </div>

      {publications.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <p className="mb-1 font-medium text-text-title">No publications found</p>
          <p className="text-xs text-text-sub_title">
            Try adjusting your filters or check back later.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-3 pb-5">
          {publications.map((pub) => {
            const desc =
              pub.description.length > 150
                ? `${pub.description.slice(0, 150)}...`
                : pub.description;
            return (
              <li
                key={pub.id}
                className="flex items-start overflow-hidden rounded-md border border-neutral-border-soft bg-white shadow-[0px_3px_4px_0px_rgba(0,0,0,0.03)] transition-all duration-200 hover:border-neutral-border-subtle"
              >
                <div className="flex shrink-0 items-start self-stretch py-3 pl-3 pr-0 lg:p-3">
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-md bg-neutral-surface-subtle xl:h-[112px] xl:w-[112px]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={pub.image}
                      alt=""
                      className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                    />
                  </div>
                </div>

                <div className="flex min-w-0 flex-1 flex-col gap-4 px-3 py-4">
                  <div className="flex flex-col gap-2">
                    <p
                      className="truncate text-base font-semibold leading-6 text-text-title"
                      title={pub.title}
                    >
                      {pub.title}
                    </p>

                    <div className="flex flex-wrap items-center gap-3">
                      <div className="flex shrink-0 items-center gap-1">
                        <svg width="17" height="16" viewBox="0 0 17 16" fill="none" aria-hidden>
                          <path
                            d="M16.1735 14.6896C14.9836 12.6326 13.15 11.1576 11.0102 10.4584C12.0686 9.82826 12.891 8.86812 13.351 7.7254C13.8109 6.58268 13.8831 5.32056 13.5563 4.13287C13.2296 2.94518 12.522 1.89759 11.5422 1.15097C10.5624 0.404356 9.36466 0 8.13284 0C6.90102 0 5.70325 0.404356 4.72349 1.15097C3.74372 1.89759 3.03612 2.94518 2.70936 4.13287C2.3826 5.32056 2.45474 6.58268 2.91471 7.7254C3.37467 8.86812 4.19703 9.82826 5.2555 10.4584C3.11565 11.1568 1.28206 12.6318 0.0922159 14.6896C0.0485822 14.7608 0.0196403 14.8399 0.0070978 14.9225C-0.00544473 15.005 -0.00133381 15.0892 0.019188 15.1701C0.0397098 15.251 0.0762269 15.3269 0.126585 15.3935C0.176942 15.46 0.24012 15.5158 0.312392 15.5576C0.384663 15.5993 0.464563 15.6262 0.547378 15.6365C0.630193 15.6469 0.714246 15.6406 0.794576 15.6179C0.874907 15.5953 0.949888 15.5568 1.0151 15.5047C1.08031 15.4526 1.13442 15.388 1.17425 15.3146C2.64612 12.7709 5.24768 11.2521 8.13284 11.2521C11.018 11.2521 13.6196 12.7709 15.0914 15.3146C15.1313 15.388 15.1854 15.4526 15.2506 15.5047C15.3158 15.5568 15.3908 15.5953 15.4711 15.6179C15.5514 15.6406 15.6355 15.6469 15.7183 15.6365C15.8011 15.6262 15.881 15.5993 15.9533 15.5576C16.0256 15.5158 16.0887 15.46 16.1391 15.3935C16.1895 15.3269 16.226 15.251 16.2465 15.1701C16.267 15.0892 16.2711 15.005 16.2586 14.9225C16.246 14.8399 16.2171 14.7608 16.1735 14.6896ZM3.75784 5.62713C3.75784 4.76183 4.01443 3.91597 4.49516 3.19651C4.97589 2.47704 5.65917 1.91629 6.4586 1.58515C7.25803 1.25402 8.13769 1.16738 8.98636 1.33619C9.83503 1.505 10.6146 1.92168 11.2264 2.53353C11.8383 3.14539 12.255 3.92494 12.4238 4.77361C12.5926 5.62227 12.5059 6.50194 12.1748 7.30137C11.8437 8.10079 11.2829 8.78407 10.5635 9.26481C9.844 9.74554 8.99813 10.0021 8.13284 10.0021C6.9729 10.0009 5.86082 9.53955 5.04062 8.71935C4.22042 7.89914 3.75908 6.78707 3.75784 5.62713Z"
                            fill="#64758D"
                          />
                        </svg>
                        <span className="whitespace-nowrap text-xs font-medium capitalize leading-4 text-text-body">
                          {pub.creator}
                        </span>
                      </div>

                      <span className="h-1 w-1 shrink-0 rounded-full bg-neutral-border-subtle" />

                      <div className="flex shrink-0 items-center gap-1">
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
                          <rect
                            x="2.5"
                            y="4.375"
                            width="15"
                            height="13.125"
                            rx="1.5"
                            stroke="#64758D"
                            strokeWidth="1.25"
                          />
                          <path d="M2.5 8.125H17.5" stroke="#64758D" strokeWidth="1.25" />
                          <path
                            d="M6.25 2.5V5"
                            stroke="#64758D"
                            strokeWidth="1.25"
                            strokeLinecap="round"
                          />
                          <path
                            d="M13.75 2.5V5"
                            stroke="#64758D"
                            strokeWidth="1.25"
                            strokeLinecap="round"
                          />
                          <circle cx="10" cy="12.5" r="1.25" fill="#64758D" />
                        </svg>
                        <span className="whitespace-nowrap text-xs font-medium leading-4 text-text-body">
                          {pub.date}
                        </span>
                      </div>

                      <span className="h-1 w-1 shrink-0 rounded-full bg-neutral-border-subtle" />

                      <div className="flex shrink-0 items-center gap-1">
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
                          <path
                            d="M19.3086 16.5953L14.9336 7.84531C14.8817 7.74151 14.8019 7.65422 14.7032 7.59321C14.6044 7.5322 14.4907 7.49989 14.3746 7.49989C14.2586 7.49989 14.1448 7.5322 14.0461 7.59321C13.9473 7.65422 13.8675 7.74151 13.8156 7.84531L12.1195 11.2383C10.7901 11.1635 9.51093 10.7043 8.4375 9.91641C9.69694 8.57145 10.46 6.83719 10.6008 5H12.5C12.6658 5 12.8247 4.93415 12.9419 4.81694C13.0592 4.69973 13.125 4.54076 13.125 4.375C13.125 4.20924 13.0592 4.05027 12.9419 3.93306C12.8247 3.81585 12.6658 3.75 12.5 3.75H8.125V2.5C8.125 2.33424 8.05915 2.17527 7.94194 2.05806C7.82473 1.94085 7.66576 1.875 7.5 1.875C7.33424 1.875 7.17527 1.94085 7.05806 2.05806C6.94085 2.17527 6.875 2.33424 6.875 2.5V3.75H2.5C2.33424 3.75 2.17527 3.81585 2.05806 3.93306C1.94085 4.05027 1.875 4.20924 1.875 4.375C1.875 4.54076 1.94085 4.69973 2.05806 4.81694C2.17527 4.93415 2.33424 5 2.5 5H9.34609C9.20689 6.53176 8.55668 7.97222 7.5 9.08984C6.84153 8.39505 6.33588 7.57005 6.01562 6.66797C5.98929 6.58926 5.94755 6.51659 5.89282 6.45419C5.8381 6.39179 5.7715 6.34092 5.69691 6.30453C5.62231 6.26815 5.54122 6.24699 5.45836 6.24228C5.3755 6.23758 5.29253 6.24942 5.2143 6.27713C5.13606 6.30483 5.06413 6.34784 5.00269 6.40364C4.94126 6.45944 4.89156 6.52692 4.85648 6.60214C4.8214 6.67736 4.80166 6.75881 4.7984 6.84174C4.79514 6.92467 4.80843 7.00742 4.8375 7.08516C5.21037 8.13974 5.79771 9.10562 6.5625 9.92188C5.38497 10.7872 3.96127 11.2526 2.5 11.25C2.33424 11.25 2.17527 11.3158 2.05806 11.4331C1.94085 11.5503 1.875 11.7092 1.875 11.875C1.875 12.0408 1.94085 12.1997 2.05806 12.3169C2.17527 12.4342 2.33424 12.5 2.5 12.5C4.31296 12.502 6.07396 11.8945 7.5 10.775C8.66373 11.6843 10.0529 12.2598 11.5188 12.4398L9.44062 16.5953C9.4039 16.6687 9.38198 16.7486 9.37614 16.8305C9.3703 16.9124 9.38064 16.9946 9.40658 17.0725C9.45896 17.2298 9.57167 17.3598 9.71992 17.434C9.86817 17.5082 10.0398 17.5204 10.1971 17.468C10.3544 17.4157 10.4844 17.3029 10.5586 17.1547L11.6359 15H17.1133L18.1906 17.1547C18.2426 17.2585 18.3224 17.3458 18.4212 17.4068C18.52 17.4678 18.6339 17.5001 18.75 17.5C18.8565 17.4999 18.9613 17.4727 19.0543 17.4207C19.1473 17.3688 19.2255 17.294 19.2815 17.2034C19.3374 17.1127 19.3693 17.0093 19.374 16.9029C19.3788 16.7964 19.3563 16.6906 19.3086 16.5953ZM12.2609 13.75L14.375 9.52266L16.4883 13.75H12.2609Z"
                            fill="#64758D"
                          />
                        </svg>
                        <span className="whitespace-nowrap text-xs font-medium leading-4 text-text-body">
                          {pub.language}
                        </span>
                      </div>

                      <span className="h-1 w-1 shrink-0 rounded-full bg-neutral-border-subtle" />

                      <div className="flex shrink-0 items-center gap-1">
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
                          <circle
                            cx="10"
                            cy="10"
                            r="7.5"
                            stroke="#64758D"
                            strokeWidth="1.25"
                          />
                          <path d="M2.5 10H17.5" stroke="#64758D" strokeWidth="1.25" />
                          <path
                            d="M10 2.5C10 2.5 7.5 5.625 7.5 10C7.5 14.375 10 17.5 10 17.5"
                            stroke="#64758D"
                            strokeWidth="1.25"
                          />
                          <path
                            d="M10 2.5C10 2.5 12.5 5.625 12.5 10C12.5 14.375 10 17.5 10 17.5"
                            stroke="#64758D"
                            strokeWidth="1.25"
                          />
                        </svg>
                        <span
                          className="max-w-[120px] truncate text-xs font-medium capitalize leading-4 text-text-body"
                          title={pub.country}
                        >
                          {pub.country}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1">
                    <p className="line-clamp-2 text-xs leading-5 text-text-sub_title">
                      {desc}
                    </p>
                    <a
                      href={pub.url}
                      className="inline-flex items-center gap-1 self-start border-b border-dashed border-secondary-border text-sm font-semibold leading-5 text-secondary"
                    >
                      <span>View</span>
                      <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden>
                        <path
                          d="M16.25 7.5V3.75H12.5"
                          stroke="#1453AF"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M11.25 8.75L16.25 3.75"
                          stroke="#1453AF"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                        />
                        <path
                          d="M13.75 11.25V15.625C13.75 15.9702 13.4702 16.25 13.125 16.25H4.375C4.02982 16.25 3.75 15.9702 3.75 15.625V6.875C3.75 6.52982 4.02982 6.25 4.375 6.25H8.75"
                          stroke="#1453AF"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                        />
                      </svg>
                    </a>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </DashboardShell>
  );
}
