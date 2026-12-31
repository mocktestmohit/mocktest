import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { getStudentSession } from '@/lib/student-auth';
import { getSupabaseServiceClient } from '@/lib/supabase/server';

export async function POST(req: NextRequest) {
  const session = await getStudentSession();
  if (!session) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = await req.json();
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return NextResponse.json({ error: 'Missing payment verification fields' }, { status: 400 });
  }

  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keySecret) {
    return NextResponse.json({ error: 'Razorpay secret not configured' }, { status: 500 });
  }

  const expectedSig = crypto
    .createHmac('sha256', keySecret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  if (expectedSig !== razorpay_signature) {
    return NextResponse.json({ error: 'Invalid payment signature' }, { status: 400 });
  }

  const service = getSupabaseServiceClient();
  const { data: order } = await service
    .from('orders')
    .select('*, test_series(validity_days)')
    .eq('razorpay_order_id', razorpay_order_id)
    .eq('student_id', session.userId)
    .maybeSingle();

  if (!order) {
    return NextResponse.json({ error: 'Order not found' }, { status: 404 });
  }

  if (order.status === 'PAID') {
    return NextResponse.json({ ok: true, alreadyPaid: true, orderId: order.id });
  }

  const now = new Date();
  const invoiceNumber = `INV-${now.getFullYear()}-${order.id.slice(0, 8).toUpperCase()}`;

  await service
    .from('orders')
    .update({
      razorpay_payment_id,
      razorpay_signature,
      status: 'PAID',
      invoice_number: invoiceNumber,
      paid_at: now.toISOString(),
      updated_at: now.toISOString(),
    })
    .eq('id', order.id);

  if (order.coupon_id) {
    const { data: c } = await service
      .from('coupons')
      .select('used_count')
      .eq('id', order.coupon_id)
      .maybeSingle();
    if (c) {
      await service
        .from('coupons')
        .update({ used_count: (c.used_count || 0) + 1 })
        .eq('id', order.coupon_id);
    }
  }

  const validityDays = order.test_series?.validity_days || 365;
  const expiresAt = new Date(now);
  expiresAt.setDate(expiresAt.getDate() + validityDays);

  await service.from('student_enrolments').upsert(
    {
      student_id: session.userId,
      series_id: order.series_id,
      order_id: order.id,
      price_paid_paise: order.final_amount_paise,
      expires_at: expiresAt.toISOString(),
      status: 'ACTIVE',
    },
    { onConflict: 'student_id,series_id' }
  );

  return NextResponse.json({ ok: true, orderId: order.id, invoiceNumber });
}
