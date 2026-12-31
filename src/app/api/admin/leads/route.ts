import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseServiceClient } from '@/lib/supabase/server';
import { getLeadsStore } from '@/app/api/lead/route';

export async function GET() {
  const memoryLeads = Array.from(getLeadsStore().values()).map((l) => ({
    id: l.id,
    name: l.name,
    mobile: l.mobile,
    email: l.email,
    city: l.location,
    state: '',
    targetExam: l.targetExam || '',
    status: l.status,
    created_at: l.createdAt,
  }));

  try {
    const service = getSupabaseServiceClient();
    const { data, error } = await service
      .from('leads')
      .select('id, name, mobile, email, city, state, utm_source, status, created_at')
      .order('created_at', { ascending: false })
      .limit(200);

    if (!error && data) {
      const mapped = data.map((d) => ({
        ...d,
        targetExam: d.utm_source || '',
      }));
      const seenMobiles = new Set(mapped.map((d) => d.mobile));
      const merged = [
        ...memoryLeads.filter((m) => !seenMobiles.has(m.mobile)),
        ...mapped,
      ].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      return NextResponse.json({ leads: merged });
    }
  } catch (err) {
    const debugError = err instanceof Error ? err.message : 'Supabase query failed';
    return NextResponse.json({ leads: [], debugError });
  }

  return NextResponse.json({ leads: memoryLeads });
}

export async function PATCH(req: NextRequest) {
  const { id, status } = await req.json();
  const allowed = ['NEW', 'CONTACTED', 'INTERESTED', 'CONVERTED'];
  if (!id || !allowed.includes(status)) {
    return NextResponse.json({ error: 'Valid id and status are required' }, { status: 400 });
  }

  try {
    const service = getSupabaseServiceClient();
    const { error } = await service.from('leads').update({ status }).eq('id', id);
    if (!error) {
      return NextResponse.json({ ok: true });
    }
  } catch (err) {
    const debugError = err instanceof Error ? err.message : 'Supabase query failed';
    return NextResponse.json({ leads: [], debugError });
  }

  const store = getLeadsStore();
  const existing = store.get(id);
  if (existing) {
    existing.status = status;
    store.set(id, existing);
  }

  return NextResponse.json({ ok: true });
}
