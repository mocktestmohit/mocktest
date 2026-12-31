import { NextResponse } from 'next/server';
import { getSupabaseServiceClient } from '@/lib/supabase/server';
import { getLeadsStore } from '@/app/api/lead/route';

export async function GET() {
  try {
    const service = getSupabaseServiceClient();
    const { data, error } = await service
      .from('leads')
      .select('id, name, mobile, email, city, state, status, created_at')
      .order('created_at', { ascending: false })
      .limit(200);

    if (!error && data) {
      return NextResponse.json({ leads: data });
    }
  } catch {
    // Fallback to in-memory store
  }

  const memoryLeads = Array.from(getLeadsStore().values()).map((l) => ({
    id: l.id,
    name: l.name,
    mobile: l.mobile,
    email: l.email,
    city: l.location,
    state: '',
    status: l.status,
    created_at: l.createdAt,
  }));

  return NextResponse.json({ leads: memoryLeads });
}
