import { NextRequest, NextResponse } from "next/server";
import { extractPanFromGstin } from "@/lib/types";
import { findDuplicate, registerUser } from "@/lib/store";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const details = body.details ?? {};
    const gstVerified = Boolean(body.gstVerified);
    const claimMode = Boolean(body.claimMode);

    const gstin = String(details.gstin ?? "").trim().toUpperCase();
    const pan =
      String(details.pan ?? "").trim().toUpperCase() ||
      (gstin ? extractPanFromGstin(gstin) : "");
    const legalName = String(details.legalName ?? "").trim();
    const tradeName = String(details.tradeName ?? "").trim();

    if (!legalName && !tradeName) {
      return NextResponse.json(
        { error: "Enter your business name to continue." },
        { status: 400 },
      );
    }

    if (gstin && !claimMode) {
      const dup = findDuplicate(gstin, pan);
      if (dup) {
        return NextResponse.json(
          {
            error: "This business is already on WeFundCo.",
            duplicate: true,
          },
          { status: 409 },
        );
      }
    }

    const user = {
      id: `usr_${Date.now()}`,
      gstin: gstin || `NOGST_${Date.now()}`,
      pan: pan || "UNKNOWN",
      legalName: legalName || tradeName,
      tradeName: tradeName || legalName,
      email: String(details.contactEmail ?? "") || undefined,
      createdAt: new Date().toISOString(),
    };

    // In claim mode with verified OTP, replace the locked account conceptually
    if (!(gstin && !claimMode && findDuplicate(gstin, pan))) {
      registerUser(user);
    }

    return NextResponse.json({
      success: true,
      userId: user.id,
      gstVerified,
      message: gstVerified
        ? "You're in — GST verified."
        : "You're in. Verify your GST anytime from the dashboard.",
    });
  } catch {
    return NextResponse.json(
      { error: "Something went wrong saving your profile. Please try again." },
      { status: 500 },
    );
  }
}
