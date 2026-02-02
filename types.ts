
export type ClassSection = '101' | '102' | '103' | '104';

export interface EvaluationScores {
  interviewee: {
    logicalAnswers: number;
    detailedAnswers: number;
    formalLanguage: number;
    eyeContact: number;
    bodyLanguage: number;
  };
  interviewer2: {
    relatedQuestions: number;
    meaningfulQuestions: number;
    politeQuestions: number;
  };
}

export interface EvaluationRecord {
  id: string;
  timestamp: number;
  section: ClassSection;
  reviewerName: string;
  intervieweeName: string;
  interviewer2Name: string;
  scores: EvaluationScores;
  comments: string;
}

export interface StudentSummary {
  name: string;
  grandAverage: number;
  percentage: number;
  gradeOutOfTwo: number;
  comments: string[];
  totalQuestionsAnswered: number;
}
