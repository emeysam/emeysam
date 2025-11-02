
export interface QuestionOption {
  id: string; // 'A', 'B', 'C', etc.
  text: string;
  description: string;
}

export interface Question {
  id: string; // 'Q1', 'Q2', etc.
  section: string;
  text: string;
  options: QuestionOption[];
}

export type Answers = Record<string, string>; // e.g., { Q1: 'A', Q2: 'C' }

export interface ContradictionRule {
  id: string; // 'R1', 'R2', etc.
  score: number;
  condition: (answers: Answers) => boolean;
  explanation: string;
}

export interface FoundContradiction {
    id: string;
    score: number;
    explanation: string;
}

export interface School {
  name: string;
  description: string;
  alignment: Record<string, string | string[]>;
}

export interface SchoolBranch {
    branchName: string;
    schools: School[];
}


export interface SchoolMatch {
    branchName: string;
    schoolName: string;
    schoolDescription: string;
    score: number;
    maxScore: number;
}

export interface Result {
    totalPenalty: number;
    coherentPercentage: number;
    contradictoryPercentage: number;
    noPositionPercentage: number;
    foundContradictions: FoundContradiction[];
    schoolMatches: SchoolMatch[];
}