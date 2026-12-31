import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseServiceClient } from '@/lib/supabase/server';

export async function GET() {
  const service = getSupabaseServiceClient();
  const { data, error } = await service
    .from('test_series')
    .select('*, exams(name, slug), test_series_mocks(sequence_order, mock_test_id, mock_tests(title, slug))')
    .order('created_at', { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ series: data || [] });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const {
    examId,
    title,
    slug,
    description,
    isFree = true,
    pricePaise = 0,
    offerPricePaise = null,
    validityDays = 365,
    defaultMaxReattempts = 1,
    isPublished = false,
    mockIds = [],
    adminId = null,
  } = body;

  if (!examId || !title || !slug) {
    return NextResponse.json({ error: 'examId, title, and slug are required' }, { status: 400 });
  }

  const service = getSupabaseServiceClient();
  const { data: series, error } = await service
    .from('test_series')
    .insert({
      exam_id: examId,
      title,
      slug,
      description,
      is_free: Boolean(isFree),
      price_paise: Number(pricePaise),
      offer_price_paise: offerPricePaise !== null ? Number(offerPricePaise) : null,
      validity_days: Number(validityDays),
      default_max_reattempts: Number(defaultMaxReattempts),
      is_published: Boolean(isPublished),
    })
    .select('*')
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  if (Array.isArray(mockIds) && mockIds.length > 0) {
    const rows = mockIds.slice(0, 10).map((mockTestId: string, idx: number) => ({
      series_id: series.id,
      mock_test_id: mockTestId,
      sequence_order: idx + 1,
    }));
    await service.from('test_series_mocks').insert(rows);
  }

  await service.from('admin_audit_logs').insert({
    admin_id: adminId,
    action: 'CREATE_SERIES',
    target_type: 'test_series',
    target_id: series.id,
    details_json: { title, slug, isFree, pricePaise, mockCount: mockIds.length },
  });

  return NextResponse.json({ ok: true, series });
}
