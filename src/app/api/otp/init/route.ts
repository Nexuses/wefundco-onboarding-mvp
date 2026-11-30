import { NextRequest, NextResponse } from "next/server";
import { initGstOtp } from "@/lib/surepass";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const gstin = String(body.gstin ?? "").trim().toUpperCase();

    if (!gstin) {
      return NextResponse.json(
        { error: "A GSTIN is required to send a verification code." },
        { status: 400 },
      );
    }

    const result = await initGstOtp(gstin);
    if (!result.clientId) {
      return NextResponse.json({
        clientId: null,
        error:
          result.error ??
          "We couldn't send the verification code right now. You can continue and verify later.",
        canSkip: true,
      });
    }

    return NextResponse.json({
      clientId: result.clientId,
      phoneMasked: result.phoneMasked,
      // MVP: any OTP is accepted — keep this visible
      demoHint: "any code (e.g. 123456)",
    });
  } catch {
    return NextResponse.json(
      {
        error:
          "We couldn't send the verification code right now. You can continue and verify later.",
        canSkip: true,
      },
      { status: 503 },
    );
  }
}
