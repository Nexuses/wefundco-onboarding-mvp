import { NextRequest, NextResponse } from "next/server";
import {
  initGstOtp,
  isSurepassSandbox,
  sendGstOtp,
  type OtpChannel,
} from "@/lib/surepass";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const gstin = String(body.gstin ?? "").trim().toUpperCase();
    const requested = String(body.channel ?? "").trim().toLowerCase();
    const channel: OtpChannel | undefined =
      requested === "email" || requested === "mobile"
        ? (requested as OtpChannel)
        : undefined;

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
          "We couldn't start verification right now. You can continue and verify later.",
        canSkip: true,
      });
    }

    // Optional: send immediately to a chosen channel (Company step / default).
    let sentChannel: OtpChannel | undefined;
    let sendError: string | undefined;
    const preferred: OtpChannel | undefined =
      channel ??
      (result.hasMobile ? "mobile" : result.hasEmail ? "email" : undefined);

    if (preferred) {
      const sent = await sendGstOtp(result.clientId, preferred);
      if (sent.sent) sentChannel = preferred;
      else sendError = sent.error;
    }

    return NextResponse.json({
      clientId: result.clientId,
      phoneMasked: result.phoneMasked,
      emailMasked: result.emailMasked,
      hasMobile: result.hasMobile,
      hasEmail: result.hasEmail,
      channel: sentChannel,
      sendError,
      sandbox: isSurepassSandbox(),
      fallback: Boolean(result.fallback),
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
