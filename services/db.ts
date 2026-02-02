
import { EvaluationRecord, ClassSection } from '../types';

const STORAGE_KEY = 'peer_eval_data';

export const saveEvaluation = (record: EvaluationRecord): void => {
  const existing = getAllEvaluations();
  const updated = [...existing, record];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
};

export const updateEvaluation = (updatedRecord: EvaluationRecord): void => {
  const existing = getAllEvaluations();
  const updated = existing.map(r => r.id === updatedRecord.id ? updatedRecord : r);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
};

export const deleteEvaluation = (id: string): void => {
  const existing = getAllEvaluations();
  const updated = existing.filter(r => r.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
};

export const getAllEvaluations = (): EvaluationRecord[] => {
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) return [];
  try {
    return JSON.parse(data);
  } catch {
    return [];
  }
};

export const getEvaluationsBySection = (section: ClassSection): EvaluationRecord[] => {
  return getAllEvaluations().filter(e => e.section === section);
};

export const getUniqueStudentsBySection = (section: ClassSection): string[] => {
  const records = getEvaluationsBySection(section);
  // Use a map to track names by their lowercase version to avoid case duplicates
  // Store the preferred casing (first one encountered) as the value
  const studentMap = new Map<string, string>();
  
  records.forEach(r => {
    if (r.intervieweeName) {
      const trimmed = r.intervieweeName.trim();
      const lower = trimmed.toLowerCase();
      if (!studentMap.has(lower)) studentMap.set(lower, trimmed);
    }
    if (r.interviewer2Name) {
      const trimmed = r.interviewer2Name.trim();
      const lower = trimmed.toLowerCase();
      if (!studentMap.has(lower)) studentMap.set(lower, trimmed);
    }
  });
  
  return Array.from(studentMap.values()).sort((a, b) => a.localeCompare(b));
};
