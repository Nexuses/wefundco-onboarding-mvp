import {
  profileFromGstBusiness,
  type OnboardingData,
} from "@/lib/onboarding.config";
import {
  countOcrFields,
  fillEmptyFields,
  ocrDocuments,
  type OcrFields,
} from "@/lib/doc-ocr";
import type { GstBusiness } from "@/lib/types";

export type DocOcrResult = {
  fields: OcrFields;
  filled: Partial<Record<string, string>>;
  business?: GstBusiness;
  message: string;
  patch: Partial<OnboardingData>;
};

/**
 * Read uploaded docs and build a store patch for empty (or soft no-GST) fields.
 * If a GSTIN is found, also fetch registry details and merge them in.
 */
export async function applyDocOcrToProfile(
  files: File[],
  state: OnboardingData,
): Promise<DocOcrResult> {
  const fields = await ocrDocuments(files);
  if (countOcrFields(fields) === 0) {
    return {
      fields,
      filled: {},
      message:
        "Document saved. No GST or company details found - fill them below if needed.",
      patch: {},
    };
  }

  // Basic no-GST signup name is soft - document / registry should replace it.
  const softBasics = Boolean(state.noGst && !state.gstVerified);
  const currentGstin = (state.gstin || "").trim();

  const filled = fillEmptyFields(
    {
      gstin: currentGstin || undefined,
      pan: state.pan,
      cin: state.cin,
      legalName: softBasics
        ? undefined
        : state.entityName || state.companyName,
      tradeName: softBasics ? undefined : state.companyName,
      address: state.address,
      email: state.email,
      phone: state.phoneMasked,
      aadhaar: state.aadhaar,
      city: state.city,
      state: state.state,
    },
    fields,
    softBasics
      ? ["legalName", "tradeName", "address", "city", "state"]
      : [],
  );

  let business: GstBusiness | undefined;
  let message = "";
  const patch: Partial<OnboardingData> = {};

  const gstinToFetch = (filled.gstin || fields.gstin || "").toUpperCase();

  if (gstinToFetch && (!currentGstin || softBasics)) {
    try {
      const res = await fetch("/api/gstin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gstin: gstinToFetch }),
      });
      const data = await res.json();
      if (data.business) {
        business = data.business as GstBusiness;
        Object.assign(patch, profileFromGstBusiness(business));
        patch.gstVerified = false;
        patch.noGst = false;
        message =
          "Pulled details from your document. Review and save when ready.";
        return {
          fields,
          filled: { ...filled, gstin: gstinToFetch },
          business,
          message,
          patch,
        };
      }
    } catch {
      // Fall through to partial OCR patch.
    }
  }

  if (filled.gstin) patch.gstin = filled.gstin.toUpperCase();
  if (filled.pan) patch.pan = filled.pan;
  if (filled.cin) patch.cin = filled.cin;
  if (filled.legalName) {
    patch.entityName = filled.legalName;
    if (!patch.companyName) patch.companyName = filled.legalName;
  }
  if (filled.tradeName) patch.companyName = filled.tradeName;
  if (filled.address) patch.address = filled.address;
  if (filled.email) patch.email = filled.email;
  if (filled.phone) patch.phoneMasked = filled.phone;
  if (filled.aadhaar) patch.aadhaar = filled.aadhaar;
  if (filled.city) patch.city = filled.city;
  if (filled.state) patch.state = filled.state;
  if (gstinToFetch || filled.legalName || filled.tradeName) {
    patch.noGst = false;
  }

  if (
    !business &&
    (gstinToFetch || filled.legalName || filled.tradeName || filled.pan)
  ) {
    business = {
      gstin: gstinToFetch || currentGstin || "",
      legalName: filled.legalName || filled.tradeName || state.entityName || "",
      tradeName: filled.tradeName || filled.legalName || state.companyName || "",
      businessType: "Other",
      city: filled.city || state.city || "",
      state: filled.state || state.state || "",
      pan: filled.pan || (gstinToFetch ? gstinToFetch.slice(2, 12) : state.pan || ""),
      status: "From document",
      phoneMasked: filled.phone || state.phoneMasked || "",
      emailMasked: filled.email || state.email,
      address: filled.address || state.address,
      cin: filled.cin || state.cin,
    };
    patch.gstBusiness = business;
  }

  const n = countOcrFields(filled);
  message =
    n > 0
      ? `Filled ${n} field${n === 1 ? "" : "s"} from your document.`
      : gstinToFetch
        ? `Found GSTIN ${gstinToFetch}. Verify it to load full details.`
        : "Document saved. Needed fields were already filled.";

  return { fields, filled, business, message, patch };
}
