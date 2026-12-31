import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { getSupabaseServiceClient } from '@/lib/supabase/server';

export async function POST(req: NextRequest) {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!webhookSecret) {
    return NextResponse.json({ error: 'Webhook secret not configured' }, { status: 500 });
  }

  const rawBody = await req.text();
  const signature = req.headers.get('x-razorpay-signature') || '';

  const expectedSig = crypto
    .createHmac('sha256', webhookSecret)
    .update(rawBody)
    .digest('hex');

  if (expectedSig !== signature) {
    return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 400 });
  }

  const event = JSON.parse(rawBody);
  const eventType = event.event as string;
  const payment = event.payload?.payment?.entity;
  const rzpOrderId = payment?.order_id || event.payload?.order?.entity?.id;

  if (!rzpOrderId) {
    return NextResponse.json({ ok: true, ignored: true });
  }

  const service = getSupabaseServiceClient();
  const { data: order } = await service
    .from('orders')
    .select('*, test_series(validity_days)')
    .eq('razorpay_order_id', rzpOrderId)
    .maybeSingle();

  if (!order) {
    return NextResponse.json({ ok: true, orderNotFound: true });
  }

  if (eventType === 'payment.captured' || eventType === 'order.paid') {
    if (order.status === 'PAID') {
      return NextResponse.json({ ok: true, duplicate: true });
    }

    const now = new Date();
    const invoiceNumber = `INV-${now.getFullYear()}-${order.id.slice(0, 8).toUpperCase()}`;

    await service
      .from('orders')
      .update({
        razorpay_payment_id: payment?.id || order.razorpay_payment_id,
        status: 'PAID',
        invoice_number: invoiceNumber,
        paid_at: now.toISOString(),
        updated_at: now.toISOString(),
      })
      .eq('id', order.id);

    const validityDays = order.test_series?.validity_days || 365;
    const expiresAt = new Date(now);
    expiresAt.setDate(expiresAt.getDate() + validityDays);

    await service.from('student_enrolments').upsert(
      {
        student_id: order.student_id,
        series_id: order.series_id,
        order_id: order.id,
        price_paid_paise: order.final_amount_paise,
        expires_at: expiresAt.toISOString(),
        status: 'ACTIVE',
      },
      { onConflict: 'student_id,series_id' }
    );
  } else if (eventType === 'payment.failed') {
    if (order.status !== 'PAID') {
      await service
        .from('orders')
        .update({
          status: 'FAILED',
          failure_reason: payment?.error_description || 'Payment failed',
          updated_at: new Date().toISOString(),
        })
        .eq('id', order.id);
    }
  } else if (eventType === 'payment.authorized') {
    if (order.status === 'CREATED') {
      await service
        .from('orders')
        .update({ status: 'PENDING', updated_at: new Date().toISOString() })
        .eq('id', order.id);
    }
  }

  return NextResponse.json({ ok: true });
}
