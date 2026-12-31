import { NextRequest, NextResponse } from 'next/server';
import { getStudentSession } from '@/lib/student-auth';
import { getSupabaseServiceClient } from '@/lib/supabase/server';

export async function POST(req: NextRequest) {
  const session = await getStudentSession();
  if (!session) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  const { seriesId, couponCode } = await req.json();
  if (!seriesId) {
    return NextResponse.json({ error: 'seriesId is required' }, { status: 400 });
  }

  const service = getSupabaseServiceClient();
  const { data: series } = await service
    .from('test_series')
    .select('id, title, is_free, is_published, price_paise, offer_price_paise')
    .eq('id', seriesId)
    .maybeSingle();

  if (!series || !series.is_published) {
    return NextResponse.json({ error: 'Test series not found' }, { status: 404 });
  }
  if (series.is_free) {
    return NextResponse.json({ error: 'This series is free. Use Enrol Free.' }, { status: 400 });
  }

  const baseAmount = series.offer_price_paise ?? series.price_paise;
  let discountPaise = 0;
  let couponId: string | null = null;

  if (couponCode) {
    const { data: coupon } = await service
      .from('coupons')
      .select('*')
      .eq('code', String(couponCode).trim().toUpperCase())
      .eq('is_active', true)
      .maybeSingle();

    if (!coupon) {
      return NextResponse.json({ error: 'Invalid or inactive coupon code.' }, { status: 400 });
    }
    const now = new Date();
    if (coupon.valid_from && new Date(coupon.valid_from) > now) {
      return NextResponse.json({ error: 'Coupon is not active yet.' }, { status: 400 });
    }
    if (coupon.valid_until && new Date(coupon.valid_until) < now) {
      return NextResponse.json({ error: 'Coupon has expired.' }, { status: 400 });
    }
    if (coupon.max_uses !== null && coupon.used_count >= coupon.max_uses) {
      return NextResponse.json({ error: 'Coupon usage limit reached.' }, { status: 400 });
    }

    couponId = coupon.id;
    discountPaise =
      coupon.discount_type === 'PERCENT'
        ? Math.floor((baseAmount * coupon.discount_value) / 100)
        : coupon.discount_value;
    discountPaise = Math.min(discountPaise, baseAmount);
  }

  const finalAmount = Math.max(100, baseAmount - discountPaise); // Razorpay minimum 100 paise (₹1)

  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    return NextResponse.json(
      { error: 'Razorpay test keys are not configured on the server.' },
      { status: 500 }
    );
  }

  const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
  const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${authHeader}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      amount: finalAmount,
      currency: 'INR',
      receipt: `rcpt_${session.userId.slice(0, 8)}_${Date.now()}`,
      notes: {
        student_id: session.userId,
        series_id: series.id,
      },
    }),
  });

  const rzpOrder = await rzpRes.json();
  if (!rzpRes.ok || !rzpOrder.id) {
    return NextResponse.json(
      { error: rzpOrder?.error?.description || 'Failed to create Razorpay order' },
      { status: 502 }
    );
  }

  const { data: order, error: orderErr } = await service
    .from('orders')
    .insert({
      student_id: session.userId,
      series_id: series.id,
      coupon_id: couponId,
      amount_paise: baseAmount,
      discount_paise: discountPaise,
      final_amount_paise: finalAmount,
      razorpay_order_id: rzpOrder.id,
      status: 'CREATED',
    })
    .select('id')
    .single();

  if (orderErr) {
    return NextResponse.json({ error: orderErr.message }, { status: 500 });
  }

  return NextResponse.json({
    orderId: order.id,
    razorpayOrderId: rzpOrder.id,
    amountPaise: finalAmount,
    keyId,
    isMinor: session.profile.is_minor,
  });
}
