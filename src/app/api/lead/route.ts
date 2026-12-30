import { NextRequest, NextResponse } from "next/server";

export interface LeadRecord {
  id: string;
  name: string;
  mobile: string;
  email: string;
  city: string;
  state: string;
  targetExam: string;
  dob: string;
  isMinor: boolean;
  parentConsentAt: string | null;
  counsellingConsent: boolean;
  consentText: string;
  consentVersion: string;
  consentTimestamp: string;
  consentWithdrawnAt: string | null;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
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
    const verifiedMobile = req.cookies.get("pp_verified_mobile")?.value;
    const mobile = String(body.mobile || "").replace(/\D/g, "");

    if (!verifiedMobile || verifiedMobile !== mobile) {
      return NextResponse.json(
        { error: "Mobile number must be verified via OTP first." },
        { status: 403 }
      );
    }

    const email = String(body.email || "").trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const dob = String(body.dob || "");
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    const isMinor = age < 18;

    if (isMinor && !body.parentConsent) {
      return NextResponse.json(
        { error: "Parent/guardian consent is required for students under 18." },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();
    const lead: LeadRecord = {
      id: `lead_${mobile}`,
      name: String(body.name || "").trim(),
      mobile,
      email,
      city: String(body.city || "").trim(),
      state: String(body.state || "").trim(),
      targetExam: String(body.targetExam || "cat"),
      dob,
      isMinor,
      parentConsentAt: isMinor ? now : null,
      counsellingConsent: Boolean(body.counsellingConsent),
      consentText:
        "I agree to receive exam counselling calls, WhatsApp messages, and emails.",
      consentVersion: "v1.0",
      consentTimestamp: now,
      consentWithdrawnAt: null,
      utmSource: body.utmSource || null,
      utmMedium: body.utmMedium || null,
      utmCampaign: body.utmCampaign || null,
      status: "NEW",
      createdAt: now,
    };

    leadsStore.set(mobile, lead);

    const res = NextResponse.json({ ok: true, lead });
    res.cookies.set("pp_lead_id", lead.id, {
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

export async function PATCH(req: NextRequest) {
  const verifiedMobile = req.cookies.get("pp_verified_mobile")?.value;
  if (!verifiedMobile) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const lead = leadsStore.get(verifiedMobile);
  if (!lead) {
    return NextResponse.json({ error: "Lead not found" }, { status: 404 });
  }
  const { action } = await req.json();
  if (action === "WITHDRAW_CONSENT") {
    lead.counsellingConsent = false;
    lead.consentWithdrawnAt = new Date().toISOString();
    leadsStore.set(verifiedMobile, lead);
    return NextResponse.json({ ok: true, lead });
  }
  if (action === "DELETE_DATA") {
    leadsStore.delete(verifiedMobile);
    const res = NextResponse.json({ ok: true, deleted: true });
    res.cookies.delete("pp_verified_mobile");
    res.cookies.delete("pp_lead_id");
    return res;
  }
  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
