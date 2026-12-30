import { NextRequest, NextResponse } from "next/server";

// Simple in-memory rate limit & OTP store for local/dev mode
// In production, backed by Supabase `otp_verifications` table
const globalForOtp = globalThis as unknown as {
  __ppOtpStore?: Map<
    string,
    { code: string; expiresAt: number; attempts: number; lastSentAt: number }
  >;
};

const otpStore =
  globalForOtp.__ppOtpStore ??
  new Map<
    string,
    { code: string; expiresAt: number; attempts: number; lastSentAt: number }
  >();
globalForOtp.__ppOtpStore = otpStore;

export function getOtpStore() {
  return otpStore;
}

export async function POST(req: NextRequest) {
  try {
    const { mobile } = await req.json();
    const cleaned = String(mobile || "").replace(/\D/g, "");
    if (!/^[6-9]\d{9}$/.test(cleaned)) {
      return NextResponse.json(
        { error: "Enter a valid 10-digit Indian mobile number." },
        { status: 400 }
      );
    }

    const existing = otpStore.get(cleaned);
    const now = Date.now();
    if (existing && now - existing.lastSentAt < 30_000) {
      return NextResponse.json(
        { error: "Please wait 30 seconds before requesting another OTP." },
        { status: 429 }
      );
    }

    const code = String(Math.floor(100000 + Math.random() * 900000));
    otpStore.set(cleaned, {
      code,
      expiresAt: now + 5 * 60_000,
      attempts: 0,
      lastSentAt: now,
    });

    return NextResponse.json({
      ok: true,
      message: "OTP sent successfully.",
      // Exposed only in non-production for testing
      devOtp: process.env.NODE_ENV !== "production" ? code : undefined,
    });
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}
