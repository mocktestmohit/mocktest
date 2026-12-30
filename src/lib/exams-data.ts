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
    description: "CAT, NMAT, SNAP, CMAT, MAT, ATMA, SRCC GBO & MAH MBA CET",
  },
  {
    slug: "ug-pg",
    name: "Undergraduate / Postgraduate",
    description: "MAH CET UG, IPU CET, CUET UG & CUET PG",
  },
  {
    slug: "engineering",
    name: "Engineering",
    description: "JEE Main, JEE Advanced, BITSAT, SRMJEEE & VITEEE",
  },
  {
    slug: "medical",
    name: "Medical",
    description: "NEET UG & NEET PG",
  },
  {
    slug: "law",
    name: "Law",
    description: "CLAT UG & CLAT PG",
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
    templateStatus: "DRAFT",
    patternLastVerifiedAt: "2026-01-15",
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
  // Management
  makeExam(
    "cat",
    "CAT",
    "management",
    "Management",
    "Common Admission Test for IIMs and top B-schools.",
    66,
    120,
    "+3 for correct, -1 for MCQ wrong, 0 for TITA",
    [
      { name: "VARC", questions: 24, durationMin: 40 },
      { name: "DILR", questions: 20, durationMin: 40 },
      { name: "QA", questions: 22, durationMin: 40 },
    ],
    "https://iimcat.ac.in",
    { calculatorEnabled: true, sectionalTimeLock: true }
  ),
  makeExam(
    "nmat",
    "NMAT",
    "management",
    "Management",
    "NMIMS Management Aptitude Test with sectional timing.",
    108,
    120,
    "+3 for correct, no negative marking",
    [
      { name: "Language Skills", questions: 36, durationMin: 28 },
      { name: "Quantitative Skills", questions: 36, durationMin: 52 },
      { name: "Logical Reasoning", questions: 36, durationMin: 40 },
    ],
    "https://www.mba.com/exams/nmat",
    { sectionalTimeLock: true }
  ),
  makeExam(
    "snap",
    "SNAP",
    "management",
    "Management",
    "Symbiosis National Aptitude Test for SIU institutes.",
    60,
    60,
    "+1 for correct, -0.25 for wrong",
    [
      { name: "General English", questions: 15, durationMin: null },
      { name: "Analytical & Logical Reasoning", questions: 25, durationMin: null },
      { name: "Quantitative, DI & DS", questions: 20, durationMin: null },
    ],
    "https://www.snaptest.org"
  ),
  makeExam(
    "cmat",
    "CMAT",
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
    "MAT",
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
    "atma",
    "ATMA",
    "management",
    "Management",
    "AIMS Test for Management Admissions.",
    180,
    180,
    "+1 for correct, -0.25 for wrong",
    [
      { name: "Analytical Reasoning I & II", questions: 60, durationMin: 60 },
      { name: "Quantitative Skills I & II", questions: 60, durationMin: 60 },
      { name: "Verbal Skills I & II", questions: 60, durationMin: 60 },
    ],
    "https://www.atmaaims.com",
    { sectionalTimeLock: true }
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
  makeExam(
    "mah-mba-cet",
    "MAH MBA CET",
    "management",
    "Management",
    "Maharashtra MBA/MMS Common Entrance Test.",
    200,
    150,
    "+1 for correct, no negative marking",
    [
      { name: "Logical Reasoning", questions: 75, durationMin: null },
      { name: "Abstract Reasoning", questions: 25, durationMin: null },
      { name: "Quantitative Aptitude", questions: 50, durationMin: null },
      { name: "Verbal Ability & RC", questions: 50, durationMin: null },
    ],
    "https://cetcell.mahacet.org"
  ),

  // Undergraduate / Postgraduate
  makeExam(
    "mah-cet-ug",
    "MAH CET UG",
    "ug-pg",
    "Undergraduate / Postgraduate",
    "Maharashtra Undergraduate Common Entrance Test (BBA/BMS/BCA).",
    100,
    90,
    "+1 for correct, no negative marking",
    [
      { name: "English Language", questions: 40, durationMin: null },
      { name: "Reasoning (Verbal & Arithmetic)", questions: 30, durationMin: null },
      { name: "General Knowledge & Awareness", questions: 15, durationMin: null },
      { name: "Computer Basics", questions: 15, durationMin: null },
    ],
    "https://cetcell.mahacet.org"
  ),
  makeExam(
    "ipu-cet",
    "IPU CET",
    "ug-pg",
    "Undergraduate / Postgraduate",
    "Guru Gobind Singh Indraprastha University Common Entrance Test.",
    100,
    150,
    "+4 for correct, -1 for wrong",
    [
      { name: "English Language & Comprehension", questions: 25, durationMin: null },
      { name: "General Awareness", questions: 25, durationMin: null },
      { name: "Logical & Analytical Ability", questions: 25, durationMin: null },
      { name: "Aptitude / Domain", questions: 25, durationMin: null },
    ],
    "https://ipu.ac.in"
  ),
  makeExam(
    "cuet-ug",
    "CUET UG",
    "ug-pg",
    "Undergraduate / Postgraduate",
    "Common University Entrance Test for Central Universities (UG).",
    50,
    60,
    "+5 for correct, -1 for wrong",
    [
      { name: "Language / Domain / General Test", questions: 50, durationMin: 60 },
    ],
    "https://exams.nta.ac.in/CUET-UG/"
  ),
  makeExam(
    "cuet-pg",
    "CUET PG",
    "ug-pg",
    "Undergraduate / Postgraduate",
    "Common University Entrance Test for Postgraduate programmes.",
    75,
    105,
    "+4 for correct, -1 for wrong",
    [
      { name: "Domain Knowledge", questions: 75, durationMin: 105 },
    ],
    "https://exams.nta.ac.in/CUET-PG/"
  ),

  // Engineering
  makeExam(
    "jee-main",
    "JEE Main",
    "engineering",
    "Engineering",
    "Joint Entrance Examination (Main) for NITs, IIITs, and GFTIs.",
    75,
    180,
    "+4 for correct, -1 for wrong",
    [
      { name: "Physics", questions: 25, durationMin: null },
      { name: "Chemistry", questions: 25, durationMin: null },
      { name: "Mathematics", questions: 25, durationMin: null },
    ],
    "https://jeemain.nta.nic.in"
  ),
  makeExam(
    "jee-advanced",
    "JEE Advanced",
    "engineering",
    "Engineering",
    "Joint Entrance Examination (Advanced) for IIT admissions.",
    54,
    180,
    "Variable marking (Single, Multiple, Numerical)",
    [
      { name: "Physics", questions: 18, durationMin: null },
      { name: "Chemistry", questions: 18, durationMin: null },
      { name: "Mathematics", questions: 18, durationMin: null },
    ],
    "https://jeeadv.ac.in"
  ),
  makeExam(
    "bitsat",
    "BITSAT",
    "engineering",
    "Engineering",
    "BITS Admission Test for Pilani, Goa, and Hyderabad campuses.",
    130,
    180,
    "+3 for correct, -1 for wrong",
    [
      { name: "Physics", questions: 30, durationMin: null },
      { name: "Chemistry", questions: 30, durationMin: null },
      { name: "English & Logical Reasoning", questions: 30, durationMin: null },
      { name: "Mathematics", questions: 40, durationMin: null },
    ],
    "https://www.bitsadmission.com"
  ),
  makeExam(
    "srmjeee",
    "SRMJEEE",
    "engineering",
    "Engineering",
    "SRM Joint Engineering Entrance Examination.",
    125,
    150,
    "+1 for correct, no negative marking",
    [
      { name: "Physics", questions: 35, durationMin: null },
      { name: "Chemistry", questions: 35, durationMin: null },
      { name: "Mathematics", questions: 40, durationMin: null },
      { name: "English & Aptitude", questions: 15, durationMin: null },
    ],
    "https://www.srmist.edu.in"
  ),
  makeExam(
    "viteee",
    "VITEEE",
    "engineering",
    "Engineering",
    "Vellore Institute of Technology Engineering Entrance Exam.",
    125,
    150,
    "+1 for correct, no negative marking",
    [
      { name: "Mathematics", questions: 40, durationMin: null },
      { name: "Physics", questions: 35, durationMin: null },
      { name: "Chemistry", questions: 35, durationMin: null },
      { name: "Aptitude & English", questions: 15, durationMin: null },
    ],
    "https://viteee.vit.ac.in"
  ),

  // Medical
  makeExam(
    "neet-ug",
    "NEET UG",
    "medical",
    "Medical",
    "National Eligibility cum Entrance Test for MBBS/BDS.",
    180,
    180,
    "+4 for correct, -1 for wrong",
    [
      { name: "Physics", questions: 45, durationMin: null },
      { name: "Chemistry", questions: 45, durationMin: null },
      { name: "Biology (Botany & Zoology)", questions: 90, durationMin: null },
    ],
    "https://neet.nta.nic.in"
  ),
  makeExam(
    "neet-pg",
    "NEET PG",
    "medical",
    "Medical",
    "National Eligibility cum Entrance Test for MD/MS/PG Diploma.",
    200,
    210,
    "+4 for correct, -1 for wrong",
    [
      { name: "Pre-Clinical, Para-Clinical & Clinical", questions: 200, durationMin: 210 },
    ],
    "https://natboard.edu.in",
    { sectionalTimeLock: true }
  ),

  // Law
  makeExam(
    "clat-ug",
    "CLAT UG",
    "law",
    "Law",
    "Common Law Admission Test for National Law Universities (UG).",
    120,
    120,
    "+1 for correct, -0.25 for wrong",
    [
      { name: "English Language", questions: 24, durationMin: null },
      { name: "Current Affairs & GK", questions: 30, durationMin: null },
      { name: "Legal Reasoning", questions: 30, durationMin: null },
      { name: "Logical Reasoning", questions: 24, durationMin: null },
      { name: "Quantitative Techniques", questions: 12, durationMin: null },
    ],
    "https://consortiumofnlus.ac.in"
  ),
  makeExam(
    "clat-pg",
    "CLAT PG",
    "law",
    "Law",
    "Common Law Admission Test for LLM programmes at NLUs.",
    120,
    120,
    "+1 for correct, -0.25 for wrong",
    [
      { name: "Constitutional & Other Law Areas", questions: 120, durationMin: 120 },
    ],
    "https://consortiumofnlus.ac.in"
  ),
];

export function getExamBySlug(slug: string): ExamInfo | undefined {
  return EXAMS.find((e) => e.slug === slug);
}

export function getExamsByCategory(category: ExamCategorySlug): ExamInfo[] {
  return EXAMS.filter((e) => e.category === category);
}
