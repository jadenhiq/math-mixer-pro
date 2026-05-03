export type Difficulty = "basic" | "applied" | "advanced";

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  basic: "기본",
  applied: "응용",
  advanced: "심화",
};

export interface ConditionInput {
  grade: string;
  concept: string;
  difficulty: Difficulty;
}

export interface Topic {
  title: string;
  summary: string;
  tags: string[];
  // Present on grade-only suggestions so we can auto-fill the concept input
  // when the user jumps straight from a grade chip to problem generation.
  concept?: string;
  // Client-assigned stable id for persisted grade-topic lists.
  id?: string;
}

export interface ProblemText {
  passage: string;
  question: string;
  answer: string;
  explanation: string;
  imagePrompt: string;
}

export interface StoredProblem {
  id: string;
  createdAt: number;
  title: string;
  condition: ConditionInput;
  topic: Topic;
  problem: ProblemText;
  imageData: string | null;
  folderId: string | null;
  tags: string[];
}

export interface SharedProblem {
  id: string;
  createdAt: number;
  updatedAt: number;
  title: string;
  condition: ConditionInput;
  topic: Topic;
  problem: ProblemText;
  imageData: string | null;
  sourceProblemId: string | null;
}

export interface ShareAttempt {
  id: string;
  shareId: string;
  studentName: string;
  answer: string;
  isCorrect: boolean;
  score: number;
  maxScore: number;
  seconds: number;
  submittedAt: number;
}

export interface RankedShareAttempt extends ShareAttempt {
  rank: number;
}

export interface Folder {
  id: string;
  name: string;
  createdAt: number;
}

export interface Settings {
  geminiApiKey: string;
  textModel: string;
  imageModel: string;
}
