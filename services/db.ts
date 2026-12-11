import { supabase } from './supabaseClient';
import { EvaluationRecord, ClassSection } from '../types';

type EvaluationRow = {
  id: number | string;
  created_at?: string;
  section: number | string;
  reviewer: string;
  interviewee: string;
  second_interviewer: string;
  interviewee_logical_answers: number;
  interviewee_detailed_answers: number;
  interviewee_formal_language: number;
  interviewee_eye_contact: number;
  interviewee_body_language: number;
  interviewer2_related_questions: number;
  interviewer2_meaningful_questions: number;
  interviewer2_polite_questions: number;
  comments: string | null;
};

function toRow(record: EvaluationRecord) {
  return {
    section: Number(record.section),
    reviewer: record.reviewerName.trim(),
    interviewee: record.intervieweeName.trim(),
    second_interviewer: record.interviewer2Name.trim(),
    interviewee_logical_answers: Number(record.scores.interviewee.logicalAnswers),
    interviewee_detailed_answers: Number(record.scores.interviewee.detailedAnswers),
    interviewee_formal_language: Number(record.scores.interviewee.formalLanguage),
    interviewee_eye_contact: Number(record.scores.interviewee.eyeContact),
    interviewee_body_language: Number(record.scores.interviewee.bodyLanguage),
    interviewer2_related_questions: Number(record.scores.interviewer2.relatedQuestions),
    interviewer2_meaningful_questions: Number(record.scores.interviewer2.meaningfulQuestions),
    interviewer2_polite_questions: Number(record.scores.interviewer2.politeQuestions),
    comments: record.comments?.trim() ? record.comments.trim() : null,
  };
}

function fromRow(row: EvaluationRow): EvaluationRecord {
  const parsedTime = row.created_at ? Date.parse(row.created_at) : Date.now();
  return {
    id: String(row.id),
    timestamp: Number.isNaN(parsedTime) ? Date.now() : parsedTime,
    section: String(row.section) as ClassSection,
    reviewerName: row.reviewer ?? '',
    intervieweeName: row.interviewee ?? '',
    interviewer2Name: row.second_interviewer ?? '',
    scores: {
      interviewee: {
        logicalAnswers: Number(row.interviewee_logical_answers ?? 0),
        detailedAnswers: Number(row.interviewee_detailed_answers ?? 0),
        formalLanguage: Number(row.interviewee_formal_language ?? 0),
        eyeContact: Number(row.interviewee_eye_contact ?? 0),
        bodyLanguage: Number(row.interviewee_body_language ?? 0),
      },
      interviewer2: {
        relatedQuestions: Number(row.interviewer2_related_questions ?? 0),
        meaningfulQuestions: Number(row.interviewer2_meaningful_questions ?? 0),
        politeQuestions: Number(row.interviewer2_polite_questions ?? 0),
      },
    },
    comments: row.comments ?? '',
  };
}

export const saveEvaluation = async (record: EvaluationRecord): Promise<EvaluationRecord> => {
  const { data, error } = await supabase
    .from('evaluations')
    .insert([toRow(record)])
    .select()
    .single();

  if (error) throw error;
  return fromRow(data as EvaluationRow);
};

export const updateEvaluation = async (updatedRecord: EvaluationRecord): Promise<void> => {
  const numericId = Number(updatedRecord.id);
  const { error } = await supabase
    .from('evaluations')
    .update(toRow(updatedRecord))
    .eq('id', Number.isNaN(numericId) ? updatedRecord.id : numericId);

  if (error) throw error;
};

export const deleteEvaluation = async (id: string): Promise<void> => {
  const numericId = Number(id);
  const { error } = await supabase
    .from('evaluations')
    .delete()
    .eq('id', Number.isNaN(numericId) ? id : numericId);

  if (error) throw error;
};

export const getAllEvaluations = async (): Promise<EvaluationRecord[]> => {
  const { data, error } = await supabase
    .from('evaluations')
    .select('*')
    .order('created_at', { ascending: true });

  if (error) {
    console.error('Failed to fetch evaluations:', error);
    return [];
  }

  return (data as EvaluationRow[] ?? []).map(fromRow);
};

export const getEvaluationsBySection = async (section: ClassSection): Promise<EvaluationRecord[]> => {
  const { data, error } = await supabase
    .from('evaluations')
    .select('*')
    .eq('section', Number(section))
    .order('created_at', { ascending: true });

  if (error) {
    console.error('Failed to fetch evaluations by section:', error);
    return [];
  }

  return (data as EvaluationRow[] ?? []).map(fromRow);
};

export const getUniqueStudentsBySection = async (section: ClassSection): Promise<string[]> => {
  const records = await getEvaluationsBySection(section);
  const studentMap = new Map<string, string>();

  records.forEach((r) => {
    if (r.intervieweeName) {
      const trimmed = r.intervieweeName.trim();
      const lower = trimmed.toLowerCase();
      if (trimmed && !studentMap.has(lower)) studentMap.set(lower, trimmed);
    }
    if (r.interviewer2Name) {
      const trimmed = r.interviewer2Name.trim();
      const lower = trimmed.toLowerCase();
      if (trimmed && !studentMap.has(lower)) studentMap.set(lower, trimmed);
    }
  });

  return Array.from(studentMap.values()).sort((a, b) => a.localeCompare(b));
};
