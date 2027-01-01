export type ExamCategorySlug =
  | "management"
  | "ug-pg"
  | "engineering"
  | "medical"
  | "law";

export interface ExamSection {
  name: string;
  questions: number;
  durationMin: number | null;
}

export interface ExamMockSummary {
  slug: string;
  title: string;
  questions: number;
  durationMin: number;
  isFree: boolean;
}

export interface ExamInfo {
  slug: string;
  name: string;
  category: ExamCategorySlug;
  categoryName: string;
  shortDescription: string;
  overview: string;
  totalQuestions: number;
  totalDurationMin: number;
  markingSummary: string;
  calculatorEnabled: boolean;
  sectionalTimeLock: boolean;
  templateStatus: "DRAFT" | "VERIFIED";
  patternLastVerifiedAt: string;
  officialSourceUrl: string;
  sections: ExamSection[];
  rules: string[];
  availableMocks: ExamMockSummary[];
}

export const EXAM_CATEGORIES: {
  slug: ExamCategorySlug;
  name: string;
  description: string;
}[] = [
  {
    slug: "management",
    name: "Management",
    description: "CMAT 2027, Feb MAT, MAH MBA CET, CUET PG & SRCC GBO",
  },
];

function makeExam(
  slug: string,
  name: string,
  category: ExamCategorySlug,
  categoryName: string,
  shortDescription: string,
  totalQuestions: number,
  totalDurationMin: number,
  markingSummary: string,
  sections: ExamSection[],
  officialSourceUrl: string,
  options?: {
    calculatorEnabled?: boolean;
    sectionalTimeLock?: boolean;
  }
): ExamInfo {
  return {
    slug,
    name,
    category,
    categoryName,
    shortDescription,
    overview: `${name} is a premier ${categoryName.toLowerCase()} entrance examination in India. Practice with our realistic computer-based mock test interface designed to mirror actual exam conditions, including server-synced timers, question palettes, and detailed post-test analytics.`,
    totalQuestions,
    totalDurationMin,
    markingSummary,
    calculatorEnabled: options?.calculatorEnabled ?? false,
    sectionalTimeLock: options?.sectionalTimeLock ?? false,
    templateStatus: "VERIFIED",
    patternLastVerifiedAt: "2027-01-01",
    officialSourceUrl,
    sections,
    rules: [
      "The test runs in fullscreen mode where supported by your browser.",
      "Switching tabs, minimising the browser, or exiting fullscreen will immediately cancel your attempt.",
      "Do not refresh or close the tab; your timer is controlled by the server.",
      "Use the Question Palette to track Answered, Not Answered, and Marked for Review questions.",
    ],
    availableMocks: [
      {
        slug: `${slug}-free-mock-1`,
        title: `${name} Full-Length Free Mock 1`,
        questions: totalQuestions,
        durationMin: totalDurationMin,
        isFree: true,
      },
    ],
  };
}

export const EXAMS: ExamInfo[] = [
  // Phase 1: Management Mock Tests Only
  makeExam(
    "cmat",
    "CMAT 2027",
    "management",
    "Management",
    "Common Management Admission Test conducted by NTA.",
    100,
    180,
    "+4 for correct, -1 for wrong",
    [
      { name: "Quantitative Techniques & DI", questions: 20, durationMin: null },
      { name: "Logical Reasoning", questions: 20, durationMin: null },
      { name: "Language Comprehension", questions: 20, durationMin: null },
      { name: "General Awareness", questions: 20, durationMin: null },
      { name: "Innovation & Entrepreneurship", questions: 20, durationMin: null },
    ],
    "https://exams.nta.ac.in/CMAT/"
  ),
  makeExam(
    "mat",
    "Feb MAT",
    "management",
    "Management",
    "Management Aptitude Test by AIMA.",
    150,
    120,
    "+1 for correct, -0.25 for wrong",
    [
      { name: "Language Comprehension", questions: 30, durationMin: null },
      { name: "Intelligence & Critical Reasoning", questions: 30, durationMin: null },
      { name: "Mathematical Skills", questions: 30, durationMin: null },
      { name: "Data Analysis & Sufficiency", questions: 30, durationMin: null },
      { name: "Economic & Business Environment", questions: 30, durationMin: null },
    ],
    "https://mat.aima.in"
  ),
  makeExam(
    "mah-mba-cet",
    "MAH MBA CET",
    "management",
    "Management",
    "Maharashtra MBA/MMS Common Entrance Test.",
    150,
    120,
    "+1 for correct, no negative marking",
    [
      { name: "Logical Reasoning", questions: 60, durationMin: null },
      { name: "Abstract Reasoning", questions: 10, durationMin: null },
      { name: "Quantitative Aptitude", questions: 40, durationMin: null },
      { name: "Verbal Ability & RC", questions: 40, durationMin: null },
    ],
    "https://cetcell.mahacet.org"
  ),
  makeExam(
    "cuet-pg",
    "CUET PG",
    "management",
    "Management",
    "Common University Entrance Test for Postgraduate Management programmes.",
    75,
    105,
    "+4 for correct, -1 for wrong",
    [
      { name: "Domain Knowledge", questions: 75, durationMin: 105 },
    ],
    "https://exams.nta.ac.in/CUET-PG/"
  ),
  makeExam(
    "srcc-gbo",
    "SRCC GBO",
    "management",
    "Management",
    "Shri Ram College of Commerce Global Business Operations.",
    160,
    120,
    "+4 for correct, -1 for wrong",
    [
      { name: "English Comprehension & Language", questions: 40, durationMin: null },
      { name: "Quantitative Ability", questions: 40, durationMin: null },
      { name: "Logical Ability", questions: 40, durationMin: null },
      { name: "Data Interpretation", questions: 40, durationMin: null },
    ],
    "https://www.srcc.edu"
  ),
];

export function getExamBySlug(slug: string): ExamInfo | undefined {
  return EXAMS.find((e) => e.slug === slug);
}

export function getExamsByCategory(category: ExamCategorySlug): ExamInfo[] {
  return EXAMS.filter((e) => e.category === category);
}
