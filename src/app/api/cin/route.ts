import { NextRequest, NextResponse } from "next/server";
import { cinDetails, namesMatch } from "@/lib/surepass";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const cin = String(body.cin ?? "").trim();
    const gstLegalName = String(body.gstLegalName ?? "").trim();

    if (!cin) {
      return NextResponse.json(
        { error: "Enter your CIN to continue." },
        { status: 400 },
      );
    }

    if (!gstLegalName) {
      return NextResponse.json(
        { error: "A GST legal name is required to match the CIN." },
        { status: 400 },
      );
    }

    const result = await cinDetails(cin);
    if (!result.companyName) {
      return NextResponse.json({
        matched: false,
        error:
          result.error ??
          "We couldn't find that CIN. Please check it and try again.",
      });
    }

    const matched = namesMatch(result.companyName, gstLegalName);
    if (!matched) {
      return NextResponse.json({
        matched: false,
        companyName: result.companyName,
        error:
          "This CIN belongs to a different company name. Please check it.",
      });
    }

    // In a full build we'd create an MCA documents order here.
    // For the MVP we return a mock order id when the name matches.
    const mcaOrderId = `mca_${Date.now()}`;

    return NextResponse.json({
      matched: true,
      companyName: result.companyName,
      cin: result.cin,
      status: result.status,
      incorporationDate: result.incorporationDate,
      mcaOrderId,
      demo: Boolean(result.demo),
      message:
        "Company name matches. MCA documents will be fetched in the background.",
    });
  } catch {
    return NextResponse.json(
      {
        matched: false,
        error:
          "We couldn't look up that CIN right now. You can continue without documents.",
      },
      { status: 503 },
    );
  }
}
