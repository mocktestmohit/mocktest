import Link from 'next/link';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { XatCalculatorClient } from './XatCalculatorClient';

const breadcrumbJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    {
      '@type': 'ListItem',
      position: 1,
      name: 'Home',
      item: 'https://testpicker.online/',
    },
    {
      '@type': 'ListItem',
      position: 2,
      name: 'Calculators',
      item: 'https://testpicker.online/calculators',
    },
    {
      '@type': 'ListItem',
      position: 3,
      name: 'XAT Score Calculator 2027',
      item: 'https://testpicker.online/calculators/xat-score-calculator',
    },
  ],
};

const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'What is the XAT 12 unattempted questions rule?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'In Part 1, you can leave up to 12 questions unattempted without any penalty. Beyond 12 blanks, 0.10 marks are deducted for each additional unattempted question.',
      },
    },
    {
      '@type': 'Question',
      name: 'Is GK included in the Part 1 raw score?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'No. GK has no negative marking and is shown separately from your Part 1 score.',
      },
    },
    {
      '@type': 'Question',
      name: 'How is the XAT 2027 score calculated?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Part 1 awards +1 for each correct answer, -0.25 for each wrong answer, and -0.10 per unattempted question after the first 12 blanks. GK awards +1 per correct answer with no negative marking.',
      },
    },
  ],
};

export default function XatScoreCalculatorPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <Navbar />
      <main className="flex-1 bg-[#F8F9FC] px-4 py-10 sm:px-6">
        <div className="mx-auto max-w-3xl space-y-8">
          <div className="rounded-2xl border border-[#E8EAF2] bg-white p-6 sm:p-8 shadow-sm">
            <Link
              href="/calculators"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#4F46E5] hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> All Calculators
            </Link>

            <h1 className="mt-3 font-heading text-2xl font-extrabold text-[#0B1020] sm:text-3xl">
              XAT Score Calculator 2027
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#475569]">
              Use this free <strong>XAT score calculator 2027</strong> to check your raw marks instantly. It applies
              the XAT 2027 marking scheme for Part 1 (including the 12-question unattempted rule) and shows your GK score
              separately.
            </p>

            <div className="mt-4 rounded-xl border border-indigo-100 bg-indigo-50/60 p-4 text-xs leading-relaxed text-[#0B1020]">
              <strong>Quick Summary (XAT 2027 Marking):</strong> Part 1 gives <strong>+1</strong> per correct answer,{' '}
              <strong>-0.25</strong> per wrong answer, and <strong>-0.10</strong> per unattempted question after the
              first <strong>12 blanks</strong>. General Knowledge (GK) has <strong>no negative marking</strong> and is
              scored separately.
            </div>

            <div className="mt-6">
              <XatCalculatorClient />
            </div>
          </div>

          {/* How to Calculate */}
          <section className="rounded-2xl border border-[#E8EAF2] bg-white p-6 sm:p-8 shadow-sm space-y-4">
            <h2 className="font-heading text-xl font-bold text-[#0B1020]">
              How to Calculate XAT Score 2027
            </h2>
            <ol className="list-decimal space-y-2 pl-5 text-sm text-[#475569]">
              <li>Count your correct and wrong answers in <strong>Part 1</strong> (VALR, DM, and QA &amp; DI).</li>
              <li>Enter those numbers into the XAT marks calculator 2027 above to see your Part 1 raw score.</li>
              <li>Count your correct and wrong answers in <strong>General Knowledge (GK)</strong> and enter them separately.</li>
              <li>Review your Part 1 score (with any unattempted penalty beyond 12 blanks) and your GK score.</li>
            </ol>
          </section>

          {/* Marking Scheme Table */}
          <section className="rounded-2xl border border-[#E8EAF2] bg-white p-6 sm:p-8 shadow-sm space-y-4">
            <h2 className="font-heading text-xl font-bold text-[#0B1020]">
              XAT 2027 Marking Scheme
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <th className="py-2.5 pr-4">Section</th>
                    <th className="py-2.5 pr-4">Correct</th>
                    <th className="py-2.5 pr-4">Wrong</th>
                    <th className="py-2.5">Unattempted</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[#475569]">
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-[#0B1020]">Part 1 (VALR, DM, QA &amp; DI)</td>
                    <td className="py-3 pr-4 text-emerald-700 font-semibold">+1.00</td>
                    <td className="py-3 pr-4 text-rose-600 font-semibold">-0.25</td>
                    <td className="py-3">-0.10 per question after first 12 blanks</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-[#0B1020]">General Knowledge (GK)</td>
                    <td className="py-3 pr-4 text-emerald-700 font-semibold">+1.00</td>
                    <td className="py-3 pr-4">0 (No negative marking)</td>
                    <td className="py-3">0 (No penalty)</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* Worked Example */}
          <section className="rounded-2xl border border-[#E8EAF2] bg-white p-6 sm:p-8 shadow-sm space-y-3">
            <h2 className="font-heading text-xl font-bold text-[#0B1020]">
              Worked Example: XAT 12 Unattempted Questions Rule
            </h2>
            <p className="text-sm leading-relaxed text-[#475569]">
              Suppose Part 1 has 75 questions and you get <strong>50 correct</strong> and <strong>10 wrong</strong>:
            </p>
            <ul className="list-disc space-y-1.5 pl-5 text-sm text-[#475569]">
              <li>Unattempted questions = 75 &minus; 50 &minus; 10 = <strong>15 blanks</strong>.</li>
              <li>First 12 blanks have 0 penalty; remaining 3 blanks incur 3 &times; 0.10 = <strong>-0.30</strong>.</li>
              <li>Wrong answer penalty = 10 &times; 0.25 = <strong>-2.50</strong>.</li>
              <li><strong>Part 1 Raw Score</strong> = 50 &minus; 2.50 &minus; 0.30 = <strong>47.20</strong>.</li>
            </ul>
          </section>

          {/* FAQs */}
          <section className="rounded-2xl border border-[#E8EAF2] bg-white p-6 sm:p-8 shadow-sm space-y-4">
            <h2 className="font-heading text-xl font-bold text-[#0B1020]">
              Frequently Asked Questions — XAT Score Calculator 2027
            </h2>
            <div className="space-y-4 text-sm">
              <div>
                <h3 className="font-semibold text-[#0B1020]">What is the XAT 12 unattempted questions rule?</h3>
                <p className="mt-1 text-[#475569]">
                  In Part 1, you can leave up to 12 questions unattempted without any penalty. Beyond 12 blanks,
                  0.10 marks are deducted for each additional unattempted question.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-[#0B1020]">Is GK included in the Part 1 raw score?</h3>
                <p className="mt-1 text-[#475569]">
                  No. GK has no negative marking and is shown separately from your Part 1 score.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-[#0B1020]">Do I need to sign in to use this calculator?</h3>
                <p className="mt-1 text-[#475569]">
                  No. Your score is calculated instantly in your browser without any login, email, or phone number.
                </p>
              </div>
            </div>
          </section>

          {/* Footer metadata */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-2 text-xs text-slate-500">
            <span>Last updated: January 2, 2027</span>
            <a
              href="https://xatonline.in"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-[#4F46E5] hover:underline"
            >
              Official XLRI XAT Website <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
