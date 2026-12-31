import Link from 'next/link';

export default function RefundPolicyPage() {
  return (
    <main className="min-h-screen bg-slate-50 py-14 px-4">
      <div className="max-w-3xl mx-auto bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
        <h1 className="text-3xl font-bold text-slate-900">Refund &amp; Cancellation Policy</h1>
        <p className="text-sm text-slate-500 mt-1">Last updated: December 2026</p>

        <div className="mt-6 space-y-4 text-slate-700 text-sm leading-relaxed">
          <p>
            All mock test series purchases are digital educational products. Please review the
            terms below before completing your payment.
          </p>
          <h2 className="text-lg font-semibold text-slate-900 pt-2">1. Eligibility for Refund</h2>
          <p>
            A full refund may be requested within <strong>48 hours of purchase</strong> only if
            none of the mock tests in the purchased series have been started or attempted.
          </p>
          <h2 className="text-lg font-semibold text-slate-900 pt-2">2. Non-Refundable Cases</h2>
          <p>
            Once any mock test in the series is started, or after 48 hours from the time of
            purchase, the order is non-refundable.
          </p>
          <h2 className="text-lg font-semibold text-slate-900 pt-2">3. Duplicate or Failed Payments</h2>
          <p>
            If your account was debited for a failed or duplicate transaction, the amount is
            automatically refunded by Razorpay to your original payment method within 5–7 business
            days.
          </p>
        </div>

        <div className="mt-8">
          <Link href="/mock-tests" className="text-sm font-semibold text-indigo-600 hover:underline">
            ← Back to Mock Tests
          </Link>
        </div>
      </div>
    </main>
  );
}
