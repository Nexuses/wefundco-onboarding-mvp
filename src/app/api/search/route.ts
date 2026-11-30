import { NextRequest, NextResponse } from "next/server";
import { nameToGstin, gstinAdvanced } from "@/lib/surepass";
import { isGstinFormat, extractPanFromGstin } from "@/lib/types";
import { findDuplicate, recordConsent } from "@/lib/store";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const query = String(body.query ?? "").trim();
    const consent = Boolean(body.consent);

    if (!query) {
      return NextResponse.json(
        { error: "Enter your GSTIN or company name to continue." },
        { status: 400 },
      );
    }

    if (!consent) {
      return NextResponse.json(
        {
          error:
            "Please agree to us fetching and storing your business details to continue.",
        },
        { status: 400 },
      );
    }

    const consentRecord = recordConsent(query);

    // Direct GSTIN lookup
    if (isGstinFormat(query) || (query.length === 15 && /^[0-9A-Z]+$/i.test(query))) {
      const { business, error, fromCache } = await gstinAdvanced(query);
      if (!business) {
        return NextResponse.json({
          mode: "gstin",
          business: null,
          error:
            error ??
            "We couldn't find that GSTIN. Check the number, or fill in your details.",
          consentId: consentRecord.id,
          canManual: true,
        });
      }

      const pan = business.pan || extractPanFromGstin(business.gstin);
      const duplicate = findDuplicate(business.gstin, pan);

      return NextResponse.json({
        mode: "gstin",
        business,
        fromCache: Boolean(fromCache),
        consentId: consentRecord.id,
        duplicate: duplicate
          ? {
              legalName: duplicate.legalName,
              tradeName: duplicate.tradeName,
              gstin: duplicate.gstin,
            }
          : null,
      });
    }

    // Name search
    const { matches, error } = await nameToGstin(query);
    return NextResponse.json({
      mode: "name",
      matches,
      error,
      consentId: consentRecord.id,
      canManual: true,
    });
  } catch {
    return NextResponse.json(
      {
        error:
          "We couldn't fetch your details right now. Please fill them in, it takes a minute.",
        canManual: true,
      },
      { status: 503 },
    );
  }
}
