import { NextRequest, NextResponse } from "next/server";
import { signatoryDetails } from "@/lib/surepass";

/** Demo Corporate Signatory Details by CIN (directors + DIN + designation). */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const cin = String(body.cin ?? "").trim();

    if (!cin) {
      return NextResponse.json(
        { error: "Enter a CIN to look up signatories." },
        { status: 400 },
      );
    }

    const result = await signatoryDetails(cin);
    if (!result.directors.length) {
      return NextResponse.json({
        cin: result.cin,
        directors: [],
        demo: true,
        error: result.error ?? "No signatories found for that CIN.",
      });
    }

    return NextResponse.json({
      cin: result.cin,
      directors: result.directors,
      demo: Boolean(result.demo),
    });
  } catch {
    return NextResponse.json(
      {
        directors: [],
        error: "We couldn't look up signatories right now.",
      },
      { status: 503 },
    );
  }
}
