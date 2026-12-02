import { NextRequest, NextResponse } from "next/server";
import { gstinAdvanced } from "@/lib/surepass";
import { extractPanFromGstin } from "@/lib/types";
import { findDuplicate } from "@/lib/store";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const gstin = String(body.gstin ?? "").trim().toUpperCase();

    if (!gstin) {
      return NextResponse.json(
        { error: "A GSTIN is required." },
        { status: 400 },
      );
    }

    const { business, error, fromCache, demo } = await gstinAdvanced(gstin);
    if (!business) {
      return NextResponse.json({
        business: null,
        error:
          error ??
          "We couldn't find that GSTIN. Check the number, or fill in your details.",
        canManual: true,
      });
    }

    const pan = business.pan || extractPanFromGstin(business.gstin);
    const duplicate = findDuplicate(business.gstin, pan);

    return NextResponse.json({
      business,
      fromCache: Boolean(fromCache),
      demo: Boolean(demo),
      duplicate: duplicate
        ? {
            legalName: duplicate.legalName,
            tradeName: duplicate.tradeName,
            gstin: duplicate.gstin,
          }
        : null,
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
