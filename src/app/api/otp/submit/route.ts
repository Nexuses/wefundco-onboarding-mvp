import { NextRequest, NextResponse } from "next/server";
import { submitGstOtp } from "@/lib/surepass";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const clientId = String(body.clientId ?? "").trim();
    const otp = String(body.otp ?? "").trim();

    if (!otp) {
      return NextResponse.json(
        { error: "Enter the verification code to continue." },
        { status: 400 },
      );
    }

    // MVP: clientId optional — serverless instances may not share in-memory sessions
    const result = await submitGstOtp(clientId || "mvp", otp);
    if (!result.verified) {
      return NextResponse.json({
        verified: false,
        error: result.error ?? "That code doesn't match. Check the SMS and try again.",
        canSkip: true,
      });
    }

    return NextResponse.json({ verified: true });
  } catch {
    return NextResponse.json(
      {
        verified: false,
        error:
          "We couldn't verify that code right now. You can continue and try again later.",
        canSkip: true,
      },
      { status: 503 },
    );
  }
}
