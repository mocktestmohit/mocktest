import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServiceClient } from "@/lib/supabase/server";

export interface LeadRecord {
  id: string;
  name: string;
  mobile: string;
  email: string;
  location: string;
  targetExam: string;
  status: "NEW" | "CONTACTED" | "INTERESTED" | "CONVERTED";
  createdAt: string;
}

const globalForLeads = globalThis as unknown as {
  __ppLeadsStore?: Map<string, LeadRecord>;
};

const leadsStore =
  globalForLeads.__ppLeadsStore ?? new Map<string, LeadRecord>();
globalForLeads.__ppLeadsStore = leadsStore;

export function getLeadsStore() {
  return leadsStore;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const mobile = String(body.mobile || body.number || "").replace(/\D/g, "").slice(-10);
    const email = String(body.email || "").trim().toLowerCase();
    const location = String(body.location || body.city || "").trim();
    const targetExam = String(body.targetExam || "").trim();

    if (!name || mobile.length !== 10 || !email || !location) {
      return NextResponse.json(
        { error: "Name, 10-digit mobile number, email, and location are required." },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();
    const lead: LeadRecord = {
      id: `lead_${mobile}`,
      name,
      mobile,
      email,
      location,
      targetExam,
      status: "NEW",
      createdAt: now,
    };
    leadsStore.set(lead.id, lead);

    // Also persist to Supabase `leads` table
    try {
      const service = getSupabaseServiceClient();
      await service.from("leads").upsert(
        {
          name,
          mobile,
          email,
          city: location,
          state: location,
          dob: "2000-01-01",
          is_minor: false,
          counselling_consent: true,
          utm_source: targetExam || null,
          consent_text: "Submitted via mock test lead gate",
          consent_version: "v1.0",
          consent_timestamp: now,
        },
        { onConflict: "mobile" }
      );
    } catch {
      // Fallback to in-memory store if Supabase is unavailable
    }

    const res = NextResponse.json({ ok: true, leadId: lead.id, lead });
    res.cookies.set("pp_lead_id", lead.id, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}
