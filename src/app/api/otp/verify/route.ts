import { NextRequest, NextResponse } from "next/server";
import { getOtpStore } from "../send/route";

export async function POST(req: NextRequest) {
  try {
    const { mobile, otp } = await req.json();
    const cleaned = String(mobile || "").replace(/\D/g, "");
    const record = getOtpStore().get(cleaned);

    if (!record) {
      return NextResponse.json(
        { error: "No OTP found. Please request a new one." },
        { status: 400 }
      );
    }

    if (Date.now() > record.expiresAt) {
      getOtpStore().delete(cleaned);
      return NextResponse.json(
        { error: "OTP expired. Please request a new one." },
        { status: 400 }
      );
    }

    if (record.attempts >= 5) {
      return NextResponse.json(
        { error: "Too many failed attempts. Request a new OTP." },
        { status: 429 }
      );
    }

    if (record.code !== String(otp || "").trim()) {
      record.attempts += 1;
      return NextResponse.json({ error: "Incorrect OTP." }, { status: 400 });
    }

    getOtpStore().delete(cleaned);

    const res = NextResponse.json({ ok: true, verified: true, mobile: cleaned });
    res.cookies.set("pp_verified_mobile", cleaned, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}
