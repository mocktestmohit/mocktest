export type QuestionType =
  | "SINGLE_CORRECT"
  | "MULTIPLE_CORRECT"
  | "NUMERICAL"
  | "PASSAGE";

export interface SampleQuestion {
  id: string;
  sectionName: string;
  type: QuestionType;
  passageTitle?: string;
  passageText?: string;
  prompt: string;
  options?: { id: string; text: string }[];
  correctAnswer: string | string[]; // Never sent to client before submission
  explanation: string; // Never sent to client before submission
  marksPositive: number;
  marksNegative: number;
  marksPartial?: number;
}

export type SanitizedQuestion = Omit<
  SampleQuestion,
  "correctAnswer" | "explanation"
>;

// Clearly labelled original sample questions written for demonstration
export const SAMPLE_QUESTIONS: SampleQuestion[] = [
  {
    id: "q1",
    sectionName: "VARC",
    type: "PASSAGE",
    passageTitle: "Sample Passage — Urban Microclimates",
    passageText:
      "Urban areas often experience higher temperatures than surrounding rural landscapes, a phenomenon known as the urban heat island effect. Increasing tree canopy cover and using reflective roofing materials can measurably reduce peak afternoon surface temperatures.",
    prompt:
      "According to the sample passage, which two interventions help reduce peak afternoon surface temperatures in cities?",
    options: [
      { id: "A", text: "Expanding asphalt roads and glass facades" },
      { id: "B", text: "Increasing tree canopy cover and reflective roofing" },
      { id: "C", text: "Reducing public transit and increasing parking lots" },
      { id: "D", text: "Replacing parks with commercial complexes" },
    ],
    correctAnswer: "B",
    explanation:
      "The passage explicitly states that increasing tree canopy cover and using reflective roofing materials reduce peak afternoon surface temperatures.",
    marksPositive: 3,
    marksNegative: 1,
  },
  {
    id: "q2",
    sectionName: "DILR",
    type: "SINGLE_CORRECT",
    prompt:
      "In a sample survey of 100 students, 60 like Mathematics, 50 like Physics, and 20 like neither. How many students like both Mathematics and Physics?",
    options: [
      { id: "A", text: "20" },
      { id: "B", text: "30" },
      { id: "C", text: "40" },
      { id: "D", text: "10" },
    ],
    correctAnswer: "B",
    explanation:
      "Students liking at least one = 100 - 20 = 80. Both = 60 + 50 - 80 = 30.",
    marksPositive: 3,
    marksNegative: 1,
  },
  {
    id: "q3",
    sectionName: "QA",
    type: "NUMERICAL",
    prompt:
      "Sample Question: Solve for the positive root of $x^2 - 5x + 6 = 0$ that is greater than $2$.",
    correctAnswer: "3",
    explanation:
      "Factoring gives $(x - 2)(x - 3) = 0$, so the roots are $2$ and $3$. The root greater than $2$ is $3$.",
    marksPositive: 3,
    marksNegative: 0,
  },
  {
    id: "q4",
    sectionName: "QA",
    type: "MULTIPLE_CORRECT",
    prompt:
      "Sample Question: Which of the following values of $x$ satisfy $x^2 - 9 = 0$? (Select all that apply)",
    options: [
      { id: "A", text: "$-3$" },
      { id: "B", text: "$0$" },
      { id: "C", text: "$3$" },
      { id: "D", text: "$9$" },
    ],
    correctAnswer: ["A", "C"],
    explanation: "$x^2 = 9$ gives $x = 3$ and $x = -3$.",
    marksPositive: 4,
    marksNegative: 1,
    marksPartial: 2,
  },
  {
    id: "q5",
    sectionName: "QA",
    type: "SINGLE_CORRECT",
    prompt:
      "Sample Question: Evaluate the definite integral $\\int_0^1 3x^2 \\, dx$.",
    options: [
      { id: "A", text: "$0$" },
      { id: "B", text: "$1$" },
      { id: "C", text: "$2$" },
      { id: "D", text: "$3$" },
    ],
    correctAnswer: "B",
    explanation:
      "The antiderivative of $3x^2$ is $x^3$. Evaluating from $0$ to $1$ gives $1^3 - 0^3 = 1$.",
    marksPositive: 3,
    marksNegative: 1,
  },
];

import { MAT_MOCK_1_QUESTIONS } from "./mat-mock-1-questions";
import { MAT_MOCK_2_QUESTIONS } from "./mat-mock-2-questions";
import { MAT_MOCK_3_QUESTIONS } from "./mat-mock-3-questions";
import { MAT_MOCK_4_QUESTIONS } from "./mat-mock-4-questions";
import { MAT_MOCK_5_QUESTIONS } from "./mat-mock-5-questions";
import { MAT_MOCK_6_QUESTIONS } from "./mat-mock-6-questions";
import { MAT_MOCK_7_QUESTIONS } from "./mat-mock-7-questions";
import { MAT_MOCK_8_QUESTIONS } from "./mat-mock-8-questions";
import { MAT_MOCK_9_QUESTIONS } from "./mat-mock-9-questions";
import { MAT_MOCK_10_QUESTIONS } from "./mat-mock-10-questions";
import { CMAT_MOCK_1_QUESTIONS } from "./cmat-mock-1-questions";
import { CMAT_MOCK_2_QUESTIONS } from "./cmat-mock-2-questions";
import { CMAT_MOCK_3_QUESTIONS } from "./cmat-mock-3-questions";
import { CMAT_MOCK_4_QUESTIONS } from "./cmat-mock-4-questions";
import { CMAT_MOCK_5_QUESTIONS } from "./cmat-mock-5-questions";
import { CMAT_MOCK_6_QUESTIONS } from "./cmat-mock-6-questions";
import { CMAT_MOCK_7_QUESTIONS } from "./cmat-mock-7-questions";
import { CMAT_MOCK_8_QUESTIONS } from "./cmat-mock-8-questions";
import { CMAT_MOCK_9_QUESTIONS } from "./cmat-mock-9-questions";
import { CMAT_MOCK_10_QUESTIONS } from "./cmat-mock-10-questions";
import { CUET_PG_MOCK_1_QUESTIONS } from "./cuet-pg-mock-1-questions";
import { CUET_PG_MOCK_2_QUESTIONS } from "./cuet-pg-mock-2-questions";
import { CUET_PG_MOCK_3_QUESTIONS } from "./cuet-pg-mock-3-questions";
import { CUET_PG_MOCK_4_QUESTIONS } from "./cuet-pg-mock-4-questions";
import { CUET_PG_MOCK_5_QUESTIONS } from "./cuet-pg-mock-5-questions";
import { CUET_PG_MOCK_6_QUESTIONS } from "./cuet-pg-mock-6-questions";
import { CUET_PG_MOCK_7_QUESTIONS } from "./cuet-pg-mock-7-questions";
import { CUET_PG_MOCK_8_QUESTIONS } from "./cuet-pg-mock-8-questions";
import { CUET_PG_MOCK_9_QUESTIONS } from "./cuet-pg-mock-9-questions";
import { CUET_PG_MOCK_10_QUESTIONS } from "./cuet-pg-mock-10-questions";
import { SRCC_GBO_MOCK_1_QUESTIONS } from "./srcc-gbo-mock-1-questions";
import { SRCC_GBO_MOCK_2_QUESTIONS } from "./srcc-gbo-mock-2-questions";
import { SRCC_GBO_MOCK_3_QUESTIONS } from "./srcc-gbo-mock-3-questions";
import { SRCC_GBO_MOCK_4_QUESTIONS } from "./srcc-gbo-mock-4-questions";
import { SRCC_GBO_MOCK_5_QUESTIONS } from "./srcc-gbo-mock-5-questions";
import { SRCC_GBO_MOCK_6_QUESTIONS } from "./srcc-gbo-mock-6-questions";
import { SRCC_GBO_MOCK_7_QUESTIONS } from "./srcc-gbo-mock-7-questions";
import { SRCC_GBO_MOCK_8_QUESTIONS } from "./srcc-gbo-mock-8-questions";
import { SRCC_GBO_MOCK_9_QUESTIONS } from "./srcc-gbo-mock-9-questions";
import { SRCC_GBO_MOCK_10_QUESTIONS } from "./srcc-gbo-mock-10-questions";

export function getQuestionsForMock(mockSlug?: string): SampleQuestion[] {
  if (mockSlug === "cuet-pg-mock-1" || mockSlug === "cuet-pg-free-mock-1") {
    return CUET_PG_MOCK_1_QUESTIONS;
  }
  if (mockSlug === "cuet-pg-mock-2" || mockSlug === "cuet-pg-free-mock-2") {
    return CUET_PG_MOCK_2_QUESTIONS;
  }
  if (mockSlug === "cuet-pg-mock-3" || mockSlug === "cuet-pg-free-mock-3") {
    return CUET_PG_MOCK_3_QUESTIONS;
  }
  if (mockSlug === "cuet-pg-mock-4" || mockSlug === "cuet-pg-free-mock-4") {
    return CUET_PG_MOCK_4_QUESTIONS;
  }
  if (mockSlug === "cuet-pg-mock-5" || mockSlug === "cuet-pg-free-mock-5") {
    return CUET_PG_MOCK_5_QUESTIONS;
  }
  if (mockSlug === "cuet-pg-mock-6" || mockSlug === "cuet-pg-free-mock-6") {
    return CUET_PG_MOCK_6_QUESTIONS;
  }
  if (mockSlug === "cuet-pg-mock-7" || mockSlug === "cuet-pg-free-mock-7") {
    return CUET_PG_MOCK_7_QUESTIONS;
  }
  if (mockSlug === "cuet-pg-mock-8" || mockSlug === "cuet-pg-free-mock-8") {
    return CUET_PG_MOCK_8_QUESTIONS;
  }
  if (mockSlug === "cuet-pg-mock-9" || mockSlug === "cuet-pg-free-mock-9") {
    return CUET_PG_MOCK_9_QUESTIONS;
  }
  if (mockSlug === "cuet-pg-mock-10" || mockSlug === "cuet-pg-free-mock-10") {
    return CUET_PG_MOCK_10_QUESTIONS;
  }
  if (mockSlug === "srcc-gbo-mock-1" || mockSlug === "srcc-gbo-free-mock-1") {
    return SRCC_GBO_MOCK_1_QUESTIONS;
  }
  if (mockSlug === "srcc-gbo-mock-2" || mockSlug === "srcc-gbo-free-mock-2") {
    return SRCC_GBO_MOCK_2_QUESTIONS;
  }
  if (mockSlug === "srcc-gbo-mock-3" || mockSlug === "srcc-gbo-free-mock-3") {
    return SRCC_GBO_MOCK_3_QUESTIONS;
  }
  if (mockSlug === "srcc-gbo-mock-4" || mockSlug === "srcc-gbo-free-mock-4") {
    return SRCC_GBO_MOCK_4_QUESTIONS;
  }
  if (mockSlug === "srcc-gbo-mock-5" || mockSlug === "srcc-gbo-free-mock-5") {
    return SRCC_GBO_MOCK_5_QUESTIONS;
  }
  if (mockSlug === "srcc-gbo-mock-6" || mockSlug === "srcc-gbo-free-mock-6") {
    return SRCC_GBO_MOCK_6_QUESTIONS;
  }
  if (mockSlug === "srcc-gbo-mock-7" || mockSlug === "srcc-gbo-free-mock-7") {
    return SRCC_GBO_MOCK_7_QUESTIONS;
  }
  if (mockSlug === "srcc-gbo-mock-8" || mockSlug === "srcc-gbo-free-mock-8") {
    return SRCC_GBO_MOCK_8_QUESTIONS;
  }
  if (mockSlug === "srcc-gbo-mock-9" || mockSlug === "srcc-gbo-free-mock-9") {
    return SRCC_GBO_MOCK_9_QUESTIONS;
  }
  if (mockSlug === "srcc-gbo-mock-10" || mockSlug === "srcc-gbo-free-mock-10") {
    return SRCC_GBO_MOCK_10_QUESTIONS;
  }
  if (mockSlug === "cmat-mock-1" || mockSlug === "cmat-free-mock-1") {
    return CMAT_MOCK_1_QUESTIONS;
  }
  if (mockSlug === "cmat-mock-2" || mockSlug === "cmat-free-mock-2") {
    return CMAT_MOCK_2_QUESTIONS;
  }
  if (mockSlug === "cmat-mock-3" || mockSlug === "cmat-free-mock-3") {
    return CMAT_MOCK_3_QUESTIONS;
  }
  if (mockSlug === "cmat-mock-4" || mockSlug === "cmat-free-mock-4") {
    return CMAT_MOCK_4_QUESTIONS;
  }
  if (mockSlug === "cmat-mock-5" || mockSlug === "cmat-free-mock-5") {
    return CMAT_MOCK_5_QUESTIONS;
  }
  if (mockSlug === "cmat-mock-6" || mockSlug === "cmat-free-mock-6") {
    return CMAT_MOCK_6_QUESTIONS;
  }
  if (mockSlug === "cmat-mock-7" || mockSlug === "cmat-free-mock-7") {
    return CMAT_MOCK_7_QUESTIONS;
  }
  if (mockSlug === "cmat-mock-8" || mockSlug === "cmat-free-mock-8") {
    return CMAT_MOCK_8_QUESTIONS;
  }
  if (mockSlug === "cmat-mock-9" || mockSlug === "cmat-free-mock-9") {
    return CMAT_MOCK_9_QUESTIONS;
  }
  if (mockSlug === "cmat-mock-10" || mockSlug === "cmat-free-mock-10") {
    return CMAT_MOCK_10_QUESTIONS;
  }
  if (mockSlug === "mat-mock-1" || mockSlug === "feb-mat-free-mock-1") {
    return MAT_MOCK_1_QUESTIONS;
  }
  if (mockSlug === "mat-mock-2" || mockSlug === "feb-mat-free-mock-2") {
    return MAT_MOCK_2_QUESTIONS;
  }
  if (mockSlug === "mat-mock-3" || mockSlug === "feb-mat-free-mock-3") {
    return MAT_MOCK_3_QUESTIONS;
  }
  if (mockSlug === "mat-mock-4" || mockSlug === "feb-mat-free-mock-4") {
    return MAT_MOCK_4_QUESTIONS;
  }
  if (mockSlug === "mat-mock-5" || mockSlug === "feb-mat-free-mock-5") {
    return MAT_MOCK_5_QUESTIONS;
  }
  if (mockSlug === "mat-mock-6" || mockSlug === "feb-mat-free-mock-6") {
    return MAT_MOCK_6_QUESTIONS;
  }
  if (mockSlug === "mat-mock-7" || mockSlug === "feb-mat-free-mock-7") {
    return MAT_MOCK_7_QUESTIONS;
  }
  if (mockSlug === "mat-mock-8" || mockSlug === "feb-mat-free-mock-8") {
    return MAT_MOCK_8_QUESTIONS;
  }
  if (mockSlug === "mat-mock-9" || mockSlug === "feb-mat-free-mock-9") {
    return MAT_MOCK_9_QUESTIONS;
  }
  if (mockSlug === "mat-mock-10" || mockSlug === "feb-mat-free-mock-10") {
    return MAT_MOCK_10_QUESTIONS;
  }
  return SAMPLE_QUESTIONS;
}

export function getSanitizedQuestions(mockSlug?: string): SanitizedQuestion[] {
  return getQuestionsForMock(mockSlug).map(
    ({ correctAnswer: _c, explanation: _e, ...rest }) => rest
  );
}
