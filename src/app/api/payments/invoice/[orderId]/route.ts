import { NextRequest, NextResponse } from 'next/server';
import { getStudentSession } from '@/lib/student-auth';
import { getSupabaseServiceClient } from '@/lib/supabase/server';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ orderId: string }> }
) {
  const session = await getStudentSession();
  if (!session) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  const { orderId } = await context.params;
  const service = getSupabaseServiceClient();

  const { data: order } = await service
    .from('orders')
    .select('*, test_series(title)')
    .eq('id', orderId)
    .eq('student_id', session.userId)
    .maybeSingle();

  if (!order || order.status !== 'PAID') {
    return NextResponse.json({ error: 'Paid invoice not found' }, { status: 404 });
  }

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Invoice ${order.invoice_number}</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 720px; margin: 40px auto; color: #0f172a; padding: 0 20px; }
    .header { display: flex; justify-content: space-between; border-bottom: 2px solid #e2e8f0; padding-bottom: 16px; }
    table { width: 100%; border-collapse: collapse; margin-top: 24px; }
    th, td { text-align: left; padding: 12px; border-bottom: 1px solid #e2e8f0; }
    .total { font-weight: 700; font-size: 1.1rem; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <h1>Payment Invoice</h1>
      <p>Invoice #: <strong>${order.invoice_number}</strong></p>
      <p>Date: ${new Date(order.paid_at || order.created_at).toLocaleDateString('en-IN')}</p>
    </div>
    <div style="text-align:right">
      <p><strong>Billed To:</strong></p>
      <p>${session.profile.name}</p>
      <p>${session.profile.email}</p>
      <p>${session.profile.city}, ${session.profile.state}</p>
    </div>
  </div>
  <table>
    <thead>
      <tr><th>Description</th><th>Amount (INR)</th></tr>
    </thead>
    <tbody>
      <tr><td>${order.test_series?.title || 'Mock Test Series'}</td><td>₹${(order.amount_paise / 100).toFixed(2)}</td></tr>
      ${order.discount_paise > 0 ? `<tr><td>Coupon Discount</td><td>-₹${(order.discount_paise / 100).toFixed(2)}</td></tr>` : ''}
      <tr class="total"><td>Total Paid (Razorpay ID: ${order.razorpay_payment_id || 'N/A'})</td><td>₹${(order.final_amount_paise / 100).toFixed(2)}</td></tr>
    </tbody>
  </table>
</body>
</html>`;

  return new NextResponse(html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Disposition': `attachment; filename="${order.invoice_number || 'invoice'}.html"`,
    },
  });
}
