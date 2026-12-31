import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseServiceClient } from '@/lib/supabase/server';

export async function GET() {
  const service = getSupabaseServiceClient();
  const { data, error } = await service
    .from('coupons')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ coupons: data || [] });
}

export async function POST(req: NextRequest) {
  const { code, discountType, discountValue, maxUses = null, validUntil = null, adminId = null } =
    await req.json();

  if (!code || !discountType || !discountValue) {
    return NextResponse.json({ error: 'code, discountType, and discountValue are required' }, { status: 400 });
  }

  const service = getSupabaseServiceClient();
  const { data: coupon, error } = await service
    .from('coupons')
    .insert({
      code: String(code).trim().toUpperCase(),
      discount_type: discountType,
      discount_value: Number(discountValue),
      max_uses: maxUses ? Number(maxUses) : null,
      valid_until: validUntil || null,
    })
    .select('*')
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await service.from('admin_audit_logs').insert({
    admin_id: adminId,
    action: 'CREATE_COUPON',
    target_type: 'coupons',
    target_id: coupon.id,
    details_json: { code: coupon.code, discountType, discountValue },
  });

  return NextResponse.json({ ok: true, coupon });
}
