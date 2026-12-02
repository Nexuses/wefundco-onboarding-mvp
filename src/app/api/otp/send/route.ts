import { NextRequest, NextResponse } from "next/server";
import { isSurepassSandbox, sendGstOtp, type OtpChannel } from "@/lib/surepass";

/** Resend / switch channel: generate-otp for mobile or email. */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const clientId = String(body.clientId ?? "").trim();
    const channel = String(body.channel ?? "").trim().toLowerCase();

    if (!clientId) {
      return NextResponse.json(
        { error: "Start verification again to get a new code." },
        { status: 400 },
      );
    }
    if (channel !== "mobile" && channel !== "email") {
      return NextResponse.json(
        { error: "Choose phone or email to receive the code." },
        { status: 400 },
      );
    }

    const result = await sendGstOtp(clientId, channel as OtpChannel);
    if (!result.sent) {
      return NextResponse.json({
        sent: false,
        error:
          result.error ??
          "We couldn't send the code. Try the other option or continue later.",
        canSkip: true,
      });
    }

    return NextResponse.json({
      sent: true,
      channel: result.channel,
      sandbox: isSurepassSandbox(),
    });
  } catch {
    return NextResponse.json(
      {
        sent: false,
        error:
          "We couldn't send the verification code right now. You can continue and verify later.",
        canSkip: true,
      },
      { status: 503 },
    );
  }
}
