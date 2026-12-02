"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import type { OnboardingRole } from "@/lib/onboarding.config";
import {
  BUSINESS_STAGES,
  COUNTRIES,
  EMPLOYEE_COUNTS,
  FOUNDING_YEARS,
  FY_YEARS,
  GEOGRAPHIES,
  INVESTOR_TYPES,
  NATURE_OF_ENTITY,
  SERVICE_AREAS,
  STARTUP_SECTORS,
  VENDOR_TYPES,
  type Founder,
} from "@/lib/onboarding.config";
import { useOnboarding } from "@/lib/onboarding-store";
import { DemoGstinPicker } from "../DemoGstinPicker";
import { OnboardingFooter } from "../OnboardingFooter";
import {
  FieldLabel,
  FieldInput,
  MultiSelectChips,
  SelectDropdown,
} from "../FormControls";

function isValidGstinFormat(gstin: string): boolean {
  const g = (gstin || "").toUpperCase().trim();
  // MVP: format check only so demo GSTINs verify without live Surepass checksum quirks
  return /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(g);
}

export function CompanyStep({
  role,
  onNext,
}: {
  role: OnboardingRole;
  onNext: () => void;
}) {
  const { state, patch } = useOnboarding();
  const [companyName, setCompanyName] = useState(state.companyName || "");
  const [entityName, setEntityName] = useState(state.entityName || "");
  const [website, setWebsite] = useState(state.website || "");
  const [country, setCountry] = useState(state.country || "");
  const [city, setCity] = useState(state.city || "");
  const [logoName, setLogoName] = useState(state.logoName || "");
  const [foundingYear, setFoundingYear] = useState(state.foundingYear || "");
  const [serviceAreas, setServiceAreas] = useState<string[]>(
    state.serviceAreas || [],
  );
  const [employees, setEmployees] = useState(state.employees || "");
  const [founders, setFounders] = useState<Founder[]>(
    state.founders?.length
      ? state.founders
      : [{ id: "f1", name: "", designation: "" }],
  );
  const [investorTurnover, setInvestorTurnover] = useState(state.turnover || "");
  const [investorTurnoverYear, setInvestorTurnoverYear] = useState(
    state.turnoverYear || "",
  );
  const [gstin, setGstin] = useState((state.gstin || "").toUpperCase());
  const [gstVerified, setGstVerified] = useState(!!state.gstVerified);
  const [gstError, setGstError] = useState("");
  const [natureOfEntity, setNatureOfEntity] = useState(state.natureOfEntity || "");
  const [startupSector, setStartupSector] = useState(state.startupSector || "");
  const [businessStage, setBusinessStage] = useState(state.businessStage || "");
  const [typeOfInvestor, setTypeOfInvestor] = useState(state.typeOfInvestor || "");
  const [investmentGeography, setInvestmentGeography] = useState<string[]>(
    state.investmentGeography || [],
  );
  const [vendorType, setVendorType] = useState(state.vendorType || "");
  const [verifying, startVerify] = useTransition();
  const [otpOpen, setOtpOpen] = useState(false);
  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState("");
  const [otpClientId, setOtpClientId] = useState<string | null>(null);
  const [phoneMasked, setPhoneMasked] = useState(state.phoneMasked || "•••••••••");
  const [pending, startPending] = useTransition();

  // Keep form in sync when KYC / Documents OCR fills the shared profile store.
  useEffect(() => {
    if (state.gstin && state.gstin !== gstin) setGstin(state.gstin.toUpperCase());
    if (state.companyName && state.companyName !== companyName) {
      setCompanyName(state.companyName);
    }
    if (state.entityName && state.entityName !== entityName) {
      setEntityName(state.entityName);
    }
    if (state.city && state.city !== city) setCity(state.city);
    if (state.website && state.website !== website) setWebsite(state.website);
    if (state.phoneMasked && state.phoneMasked !== phoneMasked) {
      setPhoneMasked(state.phoneMasked);
    }
    if (state.natureOfEntity && state.natureOfEntity !== natureOfEntity) {
      setNatureOfEntity(state.natureOfEntity);
    }
    if (state.foundingYear && state.foundingYear !== foundingYear) {
      setFoundingYear(state.foundingYear);
    }
    if (state.founders?.length) setFounders(state.founders);
    if (typeof state.gstVerified === "boolean") setGstVerified(state.gstVerified);
  }, [
    state.gstin,
    state.companyName,
    state.entityName,
    state.city,
    state.website,
    state.phoneMasked,
    state.natureOfEntity,
    state.foundingYear,
    state.founders,
    state.gstVerified,
  ]);

  const gstFormatError = useMemo(() => {
    if (!gstin) return "";
    if (gstin.length < 15) return "GSTIN must be 15 characters";
    if (!isValidGstinFormat(gstin)) return "Invalid GST";
    return "";
  }, [gstin]);

  const websiteValid =
    website.trim().length > 0 &&
    !/\s/.test(website) &&
    website.includes(".");

  const canContinue = useMemo(() => {
    if (role === "vendor") {
      return !!(entityName.trim() && vendorType);
    }
    if (role === "investor") {
      return !!(
        companyName.trim() &&
        typeOfInvestor &&
        investmentGeography.length
      );
    }
    return !!(
      companyName.trim() &&
      foundingYear &&
      startupSector &&
      businessStage &&
      serviceAreas.length > 0
    );
  }, [
    role,
    companyName,
    entityName,
    foundingYear,
    serviceAreas,
    vendorType,
    typeOfInvestor,
    investmentGeography,
    startupSector,
    businessStage,
  ]);

  function verifyGst(overrideGstin?: string) {
    const id = (overrideGstin ?? gstin).toUpperCase().trim();
    setGstError("");
    if (!overrideGstin && gstFormatError) {
      setGstError(gstFormatError);
      return;
    }
    if (id.length !== 15) {
      setGstError("Enter a valid 15-character GSTIN");
      return;
    }
    startVerify(async () => {
      try {
        const res = await fetch("/api/gstin", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ gstin: id }),
        });
        const data = await res.json();
        if (!data.business) {
          setGstError(
            data.error ||
              "We couldn't verify that GSTIN. Check the number or fill details manually.",
          );
          return;
        }
        const b = data.business;
        setCompanyName(b.tradeName || b.legalName || companyName);
        setEntityName(b.legalName || entityName);
        if (b.city) setCity(b.city);
        if (b.phoneMasked) setPhoneMasked(b.phoneMasked);
        if (Array.isArray(b.promoters) && b.promoters.length > 0) {
          setFounders(
            b.promoters.map((name: string, i: number) => ({
              id: `p${i + 1}`,
              name,
              designation: i === 0 ? "Founder" : "Co-founder",
            })),
          );
        }
        if (role === "startup" && b.businessType) {
          const mapped =
            NATURE_OF_ENTITY.find((n) =>
              n.toLowerCase().includes(String(b.businessType).toLowerCase().split(" ")[0]),
            ) || natureOfEntity;
          if (mapped) setNatureOfEntity(mapped);
        }

        // Init + generate-otp to the GST-registered mobile.
        setOtp("");
        setOtpError("");
        setOtpClientId(null);
        const otpRes = await fetch("/api/otp/init", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ gstin: id, channel: "mobile" }),
        });
        const otpData = await otpRes.json();
        if (!otpData.clientId) {
          setGstError(
            otpData.error ||
              "We couldn't send the verification code. You can continue and verify later.",
          );
          return;
        }
        if (otpData.sendError && !otpData.channel) {
          setGstError(
            otpData.sendError ||
              "We couldn't send the SMS to the GST phone. Try again.",
          );
          return;
        }
        setOtpClientId(otpData.clientId);
        if (otpData.phoneMasked) setPhoneMasked(otpData.phoneMasked);
        setOtpOpen(true);
      } catch {
        setGstError(
          "We couldn't fetch your details right now. Please fill them in, it takes a minute.",
        );
      }
    });
  }

  function confirmOtp() {
    setOtpError("");
    if (!otp.trim()) {
      setOtpError("Enter the verification code to continue.");
      return;
    }
    if (!otpClientId) {
      setOtpError("Start verification again to get a new code.");
      return;
    }
    startPending(async () => {
      const res = await fetch("/api/otp/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientId: otpClientId, otp }),
      });
      const data = await res.json();
      if (!data.verified) {
        setOtpError(data.error || "Verification failed");
        return;
      }
      setGstVerified(true);
      setOtpOpen(false);
    });
  }

  function saveAndContinue() {
    if (!canContinue) return;
    patch({
      companySaved: true,
      companyName,
      entityName,
      website,
      country,
      city,
      logoName: logoName || undefined,
      foundingYear: foundingYear || undefined,
      serviceAreas,
      employees: employees || undefined,
      founders,
      gstin,
      gstVerified,
      phoneMasked,
      natureOfEntity,
      startupSector,
      businessStage,
      typeOfInvestor,
      investmentGeography,
      vendorType,
      ...(role === "investor"
        ? { turnover: investorTurnover, turnoverYear: investorTurnoverYear }
        : {}),
    });
    onNext();
  }

  return (
    <div className="w-full max-w-[768px]">
      <h2 className="text-2xl font-semibold text-text-title tracking-[-0.48px]">
        Tell Us About Your Company
      </h2>
      <p className="mt-2 text-sm font-medium text-text-body leading-[22px]">
        {role === "vendor"
          ? "This helps businesses find the right fit for their needs"
          : "This helps investors and partners quickly understand what you’re building and why it matters."}
      </p>

      <div className="mt-8 flex flex-col gap-2xbig">
        {/* GSTIN */}
        <div className="flex flex-col lg:flex-row gap-2xbig">
          <div className="lg:w-40 shrink-0">
            <FieldLabel>GSTIN</FieldLabel>
          </div>
          <div className="flex-1">
            <div className="flex gap-sm">
              <input
                value={gstin}
                onChange={(e) => {
                  setGstVerified(false);
                  setGstError("");
                  setGstin(
                    e.target.value
                      .toUpperCase()
                      .replace(/[^0-9A-Z]/g, "")
                      .slice(0, 15),
                  );
                }}
                placeholder="Enter GSTIN"
                maxLength={15}
                className={`flex-1 rounded-xs border bg-white px-md py-sm text-sm font-mono outline-none focus:ring-1 ${
                  gstVerified
                    ? "border-[#10B981] ring-1 ring-[#10B981]"
                    : gstError || gstFormatError
                      ? "border-text-error"
                      : "border-neutral-border-soft focus:border-primary focus:ring-primary"
                }`}
              />
              <button
                type="button"
                disabled={verifying || !!gstFormatError || gstin.length < 15 || gstVerified}
                onClick={() => verifyGst()}
                className={`px-md py-sm rounded-xs text-sm font-medium border transition ${
                  gstVerified
                    ? "bg-[#10B981] text-white border-[#10B981]"
                    : !gstFormatError && gstin.length === 15
                      ? "bg-primary text-text-inverse border-primary"
                      : "bg-neutral-surface-subtle text-text-muted border-neutral-border-soft"
                } disabled:opacity-70`}
              >
                {verifying ? "Verifying..." : gstVerified ? "Verified" : "Verify"}
              </button>
            </div>
            {gstError || gstFormatError ? (
              <p className="text-xs font-medium text-text-error mt-1">
                {gstError || gstFormatError}
              </p>
            ) : null}
            {!gstVerified ? (
              <DemoGstinPicker
                disabled={verifying}
                onPick={(value) => {
                  setGstVerified(false);
                  setGstError("");
                  setGstin(value);
                  verifyGst(value);
                }}
              />
            ) : null}
            {gstVerified ? (
              <p className="text-xs font-medium text-[#10B981] mt-1">
                Verified - review auto-filled fields, then complete the rest.
              </p>
            ) : null}
          </div>
        </div>

        <FieldRow label="Logo">
          <label className="inline-flex items-center gap-3 cursor-pointer">
            <span className="inline-flex h-10 items-center rounded-xs border border-neutral-border-soft bg-white px-md text-sm font-medium text-text-title">
              Upload Image
            </span>
            <span className="text-xs text-text-body">
              {logoName || "Max 1MB, 400×400px, JPG & PNG"}
            </span>
            <input
              type="file"
              accept="image/png,image/jpeg"
              className="hidden"
              onChange={(e) => setLogoName(e.target.files?.[0]?.name || "")}
            />
          </label>
        </FieldRow>

        {role === "vendor" ? (
          <FieldRow label="Entity Name" required>
            <FieldInput
              value={entityName}
              onChange={(e) => setEntityName(e.target.value.replace(/^\s+/, ""))}
              placeholder="Enter entity name"
            />
          </FieldRow>
        ) : (
          <FieldRow label={role === "startup" ? "Company" : "Company Name"} required>
            <FieldInput
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value.replace(/^\s+/, ""))}
              placeholder="Enter company name"
            />
          </FieldRow>
        )}

        <FieldRow label={role === "startup" ? "Company Website" : "Website"}>
          <div className="flex rounded-xs border border-neutral-border-soft overflow-hidden focus-within:border-primary focus-within:ring-1 focus-within:ring-primary">
            <span className="px-md py-sm text-sm text-text-muted bg-neutral-surface-subtle border-r border-neutral-border-soft">
              https://
            </span>
            <input
              value={website}
              onChange={(e) => setWebsite(e.target.value.trim())}
              placeholder="Enter website URL"
              className="flex-1 px-md py-sm text-sm outline-none"
            />
          </div>
          {website && !websiteValid ? (
            <p className="text-xs font-medium text-text-error mt-1">
              Enter a valid website (e.g. example.com)
            </p>
          ) : null}
        </FieldRow>

        <FieldRow label="Location">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <SelectDropdown
              value={country}
              options={COUNTRIES.map((c) => c.name)}
              placeholder="Select country"
              onChange={setCountry}
            />
            <FieldInput
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Enter city"
            />
          </div>
        </FieldRow>

        {role === "startup" ? (
          <>
            <FieldRow label="Entity">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <FieldInput
                  value={entityName}
                  onChange={(e) => setEntityName(e.target.value.replace(/^\s+/, ""))}
                  placeholder="Enter entity name"
                />
                <SelectDropdown
                  value={natureOfEntity}
                  options={NATURE_OF_ENTITY}
                  placeholder="Select nature of entity"
                  onChange={setNatureOfEntity}
                />
              </div>
            </FieldRow>
            <FieldRow label="Founding Year" required>
              <SelectDropdown
                value={foundingYear}
                options={FOUNDING_YEARS}
                placeholder="Select Founding Year"
                onChange={setFoundingYear}
              />
            </FieldRow>
            <FieldRow label="Stage & Sector" required>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <SelectDropdown
                  value={businessStage}
                  options={BUSINESS_STAGES}
                  placeholder="Select stage"
                  onChange={setBusinessStage}
                />
                <SelectDropdown
                  value={startupSector}
                  options={STARTUP_SECTORS}
                  placeholder="Select sector"
                  onChange={setStartupSector}
                />
              </div>
            </FieldRow>
            <FieldRow label="Service Area (upto 5)" required>
              <MultiSelectChips
                options={SERVICE_AREAS}
                values={serviceAreas}
                onChange={(next) => setServiceAreas(next.slice(0, 5))}
                placeholder="Select service area"
              />
            </FieldRow>
            <FieldRow label="Number of Employees">
              <SelectDropdown
                value={employees}
                options={EMPLOYEE_COUNTS}
                placeholder="Select number of employees"
                onChange={setEmployees}
              />
            </FieldRow>
            <FieldRow label="Founders">
              <div className="space-y-4">
                {founders.map((fo, i) => (
                  <div key={fo.id} className="space-y-2">
                    <div className="flex items-center gap-3 text-xs text-text-body">
                      <span className="h-10 w-10 rounded-full border border-neutral-border-soft grid place-items-center text-[10px]">
                        {fo.photoName ? "IMG" : "Photo"}
                      </span>
                      <label className="cursor-pointer text-primary font-medium">
                        Upload photo
                        <input
                          type="file"
                          accept="image/png,image/jpeg"
                          className="hidden"
                          onChange={(e) => {
                            const name = e.target.files?.[0]?.name;
                            setFounders((prev) =>
                              prev.map((f) =>
                                f.id === fo.id ? { ...f, photoName: name } : f,
                              ),
                            );
                          }}
                        />
                      </label>
                      {founders.length > 1 ? (
                        <button
                          type="button"
                          className="text-text-error"
                          onClick={() =>
                            setFounders((prev) => prev.filter((f) => f.id !== fo.id))
                          }
                        >
                          Remove
                        </button>
                      ) : null}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <FieldInput
                        value={fo.name}
                        placeholder="Enter name"
                        onChange={(e) =>
                          setFounders((prev) =>
                            prev.map((f, idx) =>
                              idx === i ? { ...f, name: e.target.value } : f,
                            ),
                          )
                        }
                      />
                      <FieldInput
                        value={fo.designation}
                        placeholder="Enter designation"
                        onChange={(e) =>
                          setFounders((prev) =>
                            prev.map((f, idx) =>
                              idx === i
                                ? { ...f, designation: e.target.value }
                                : f,
                            ),
                          )
                        }
                      />
                    </div>
                  </div>
                ))}
                <button
                  type="button"
                  className="text-xs font-semibold text-primary border-b border-dashed border-primary"
                  onClick={() =>
                    setFounders((prev) => [
                      ...prev,
                      { id: `f${Date.now()}`, name: "", designation: "" },
                    ])
                  }
                >
                  Add more founding member
                </button>
              </div>
            </FieldRow>
          </>
        ) : null}

        {role === "investor" ? (
          <>
            <FieldRow label="Type of Investor" required>
              <SelectDropdown
                value={typeOfInvestor}
                options={INVESTOR_TYPES}
                placeholder="Select type of investor"
                onChange={setTypeOfInvestor}
              />
            </FieldRow>
            <FieldRow label="Investment Geography" required>
              <MultiSelectChips
                options={GEOGRAPHIES}
                values={investmentGeography}
                onChange={setInvestmentGeography}
                placeholder="Select investment geography"
              />
            </FieldRow>
            <FieldRow label="Turnover">
              <div className="flex gap-sm">
                <div className="flex flex-1 rounded-xs border border-neutral-border-soft overflow-hidden">
                  <span className="px-md py-sm text-sm bg-neutral-surface-subtle border-r border-neutral-border-soft">
                    $
                  </span>
                  <input
                    value={investorTurnover}
                    onChange={(e) =>
                      setInvestorTurnover(e.target.value.replace(/[^\d.]/g, ""))
                    }
                    placeholder="Enter amount"
                    className="flex-1 px-md py-sm text-sm outline-none"
                  />
                </div>
                <div className="w-40">
                  <SelectDropdown
                    value={investorTurnoverYear}
                    options={FY_YEARS}
                    placeholder="Select year"
                    onChange={setInvestorTurnoverYear}
                  />
                </div>
              </div>
            </FieldRow>
          </>
        ) : null}

        {role === "vendor" ? (
          <FieldRow label="Strategic Partner Type" required>
            <SelectDropdown
              value={vendorType}
              options={VENDOR_TYPES}
              placeholder="Select type of strategic partner"
              onChange={setVendorType}
            />
          </FieldRow>
        ) : null}
      </div>

      <OnboardingFooter
        showBack={false}
        disableNext={!canContinue}
        onNext={saveAndContinue}
      />

      {otpOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="otp-title"
            className="w-[420px] max-w-[calc(100vw-2rem)] rounded-[12px] border border-neutral-border-soft bg-white p-8 shadow-card"
          >
            <h3
              id="otp-title"
              className="text-lg font-semibold text-text-title leading-6"
            >
              Verify you own it
            </h3>
            <p className="mt-2 text-sm font-medium text-text-body leading-[22px]">
              We&apos;ve sent a code to{" "}
              <span className="font-semibold tabular-nums text-text-title">
                {phoneMasked}
              </span>
            </p>

            <div className="mt-6 flex justify-between gap-2">
              {Array.from({ length: 6 }).map((_, i) => (
                <input
                  key={i}
                  value={otp[i] || ""}
                  onChange={(e) => {
                    const digit = e.target.value.replace(/\D/g, "").slice(-1);
                    const chars = otp.padEnd(6, " ").split("");
                    chars[i] = digit || " ";
                    const next = chars.join("").replace(/ /g, "").slice(0, 6);
                    setOtp(next);
                    if (digit && e.target.nextElementSibling instanceof HTMLInputElement) {
                      e.target.nextElementSibling.focus();
                    }
                  }}
                  onKeyDown={(e) => {
                    if (
                      e.key === "Backspace" &&
                      !otp[i] &&
                      e.currentTarget.previousElementSibling instanceof
                        HTMLInputElement
                    ) {
                      e.currentTarget.previousElementSibling.focus();
                    }
                  }}
                  onPaste={(e) => {
                    e.preventDefault();
                    const pasted = e.clipboardData
                      .getData("text")
                      .replace(/\D/g, "")
                      .slice(0, 6);
                    setOtp(pasted);
                  }}
                  inputMode="numeric"
                  autoComplete={i === 0 ? "one-time-code" : "off"}
                  maxLength={1}
                  className="h-12 w-12 shrink-0 rounded-xs border border-neutral-border-soft bg-white text-center text-lg font-semibold text-text-title outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              ))}
            </div>

            {otpError ? (
              <p className="text-xs font-medium text-text-error mt-3">
                {otpError}
              </p>
            ) : (
              <p className="text-xs font-medium text-text-muted mt-3 leading-4">
                Sandbox - any 6-digit code works (e.g. 123456).
              </p>
            )}

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                className="px-4 py-2 rounded-xs border border-neutral-border-subtle bg-white text-sm font-medium text-text-title hover:bg-neutral-surface-subtle"
                onClick={() => {
                  setOtpOpen(false);
                  setGstVerified(false);
                }}
              >
                Do this later
              </button>
              <button
                type="button"
                disabled={pending}
                onClick={confirmOtp}
                className="px-4 py-2 rounded-xs bg-primary text-white text-sm font-medium hover:bg-opacity-90 disabled:opacity-50"
              >
                {pending ? "Verifying…" : "Verify"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function FieldRow({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col lg:flex-row gap-2xbig">
      <div className="lg:w-40 shrink-0 pt-1">
        <FieldLabel required={required}>{label}</FieldLabel>
      </div>
      <div className="flex-1">{children}</div>
    </div>
  );
}
