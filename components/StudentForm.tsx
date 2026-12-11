import React, { useState } from 'react';
import { ClassSection, EvaluationRecord, EvaluationScores } from '../types';
import { saveEvaluation } from '../services/db';
import { CheckCircle, AlertCircle } from 'lucide-react';

const SECTIONS: ClassSection[] = ['101', '102', '103', '104'];

export const INITIAL_SCORES: EvaluationScores = {
  interviewee: {
    logicalAnswers: 0,
    detailedAnswers: 0,
    formalLanguage: 0,
    eyeContact: 0,
    bodyLanguage: 0,
  },
  interviewer2: {
    relatedQuestions: 0,
    meaningfulQuestions: 0,
    politeQuestions: 0,
  },
};

const StudentForm: React.FC = () => {
  const [section, setSection] = useState<ClassSection>('101');
  const [reviewerName, setReviewerName] = useState('');
  const [intervieweeName, setIntervieweeName] = useState('');
  const [interviewer2Name, setInterviewer2Name] = useState('');
  const [scores, setScores] = useState<EvaluationScores>(INITIAL_SCORES);
  const [comments, setComments] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleScoreChange = (role: 'interviewee' | 'interviewer2', key: string, value: number) => {
    setScores(prev => ({
      ...prev,
      [role]: {
        ...prev[role],
        [key]: value,
      },
    }));
  };

  const isFormValid = () => {
    const intervieweeFilled = Object.values(scores.interviewee).every(v => (v as number) > 0);
    const interviewer2Filled = Object.values(scores.interviewer2).every(v => (v as number) > 0);
    return (
      reviewerName.trim() !== '' &&
      intervieweeName.trim() !== '' &&
      interviewer2Name.trim() !== '' &&
      intervieweeFilled &&
      interviewer2Filled
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid()) {
      setError('Please fill in all required fields and complete all evaluation ratings.');
      return;
    }

    setError(null);
    setSubmitting(true);

    const record: EvaluationRecord = {
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      section,
      reviewerName,
      intervieweeName,
      interviewer2Name,
      scores,
      comments,
    };

    try {
      await saveEvaluation(record);
      setSubmitted(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.error('Failed to save evaluation:', err);
      setError('Could not submit evaluation to the server. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="max-w-2xl mx-auto text-center py-12 bg-white rounded-2xl shadow-sm border border-slate-200">
        <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Evaluation Submitted!</h2>
        <p className="text-slate-600 mb-6">Thank you for your feedback. Your submission has been securely recorded.</p>
        <button
          onClick={() => {
            setSubmitted(false);
            setReviewerName('');
            setIntervieweeName('');
            setInterviewer2Name('');
            setScores(INITIAL_SCORES);
            setComments('');
            setError(null);
          }}
          className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-indigo-700 transition-colors"
        >
          Submit Another Evaluation
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="bg-indigo-600 px-8 py-6 text-white">
          <h2 className="text-2xl font-bold">Interview Peer Evaluation</h2>
          <p className="text-indigo-100 mt-1">Provide honest and constructive feedback for your teammates.</p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-8">
          {error && (
            <div className="flex items-center gap-2 p-4 bg-red-50 text-red-700 rounded-lg border border-red-100">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <p className="text-sm">{error}</p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-700">Class Section</label>
              <select
                value={section}
                onChange={(e) => setSection(e.target.value as ClassSection)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
              >
                {SECTIONS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-700">Your Name (Reviewer)</label>
              <input
                type="text"
                required
                value={reviewerName}
                onChange={(e) => setReviewerName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-700">Interviewee's Name</label>
              <input
                type="text"
                required
                value={intervieweeName}
                onChange={(e) => setIntervieweeName(e.target.value)}
                placeholder="Who were you interviewing?"
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-700">Second Interviewer's Name</label>
              <input
                type="text"
                required
                value={interviewer2Name}
                onChange={(e) => setInterviewer2Name(e.target.value)}
                placeholder="Who was the other interviewer?"
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
              />
            </div>
          </div>

          <hr className="border-slate-100" />

          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-sm">1</div>
              <h3 className="text-lg font-bold text-slate-800">For Interviewee (5 Questions)</h3>
            </div>
            <div className="bg-slate-50 rounded-xl p-6 border border-slate-100">
              <RatingRow
                label="Logical answers provided?"
                value={scores.interviewee.logicalAnswers}
                onChange={(v) => handleScoreChange('interviewee', 'logicalAnswers', v)}
              />
              <RatingRow
                label="Detailed and complete answers?"
                value={scores.interviewee.detailedAnswers}
                onChange={(v) => handleScoreChange('interviewee', 'detailedAnswers', v)}
              />
              <RatingRow
                label="Used formal and polite language?"
                value={scores.interviewee.formalLanguage}
                onChange={(v) => handleScoreChange('interviewee', 'formalLanguage', v)}
              />
              <RatingRow
                label="Maintained good eye contact?"
                value={scores.interviewee.eyeContact}
                onChange={(v) => handleScoreChange('interviewee', 'eyeContact', v)}
              />
              <RatingRow
                label="Displayed polite body language?"
                value={scores.interviewee.bodyLanguage}
                onChange={(v) => handleScoreChange('interviewee', 'bodyLanguage', v)}
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-sm">2</div>
              <h3 className="text-lg font-bold text-slate-800">For Second Interviewer (3 Questions)</h3>
            </div>
            <div className="bg-slate-50 rounded-xl p-6 border border-slate-100">
              <RatingRow
                label="Questions related to the answers?"
                value={scores.interviewer2.relatedQuestions}
                onChange={(v) => handleScoreChange('interviewer2', 'relatedQuestions', v)}
              />
              <RatingRow
                label="Questions were meaningful/relevant?"
                value={scores.interviewer2.meaningfulQuestions}
                onChange={(v) => handleScoreChange('interviewer2', 'meaningfulQuestions', v)}
              />
              <RatingRow
                label="Questions were asked politely?"
                value={scores.interviewer2.politeQuestions}
                onChange={(v) => handleScoreChange('interviewer2', 'politeQuestions', v)}
              />
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-bold text-slate-800">Additional Comments</h3>
            <textarea
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              rows={4}
              placeholder="Optional: share any other observations about their performance..."
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none transition-all resize-none"
            />
          </div>

          <div className="pt-4">
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-indigo-700 disabled:opacity-50 shadow-lg shadow-indigo-100 transition-all transform hover:-translate-y-1 active:scale-95"
            >
              {submitting ? 'Submitting...' : 'Submit Evaluation'}
            </button>
            <p className="text-center text-slate-500 text-xs mt-4">
              All ratings are on a scale of 1-10 (10 being highest). Results are private and viewed only by the teacher.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export const RatingRow = ({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) => (
  <div className="py-6 border-b border-slate-100 last:border-0">
    <div className="flex flex-col gap-4">
      <label className="text-sm font-medium text-slate-700">{label}</label>
      
      <div className="relative">
        {/* Rating Labels */}
        <div className="flex justify-between px-1 mb-2">
           <span className="text-[10px] font-bold text-red-500 uppercase tracking-wider">Very Poor</span>
           <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider ml-1">Average</span>
           <span className="text-[10px] font-bold text-green-600 uppercase tracking-wider">Very Good</span>
        </div>

        <div className="flex gap-1 justify-between">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(num => (
            <button
              key={num}
              type="button"
              onClick={() => onChange(num)}
              className={`flex-1 aspect-square sm:aspect-auto sm:h-10 rounded-lg text-sm font-bold transition-all border ${
                value === num
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-md transform scale-105 z-10'
                  : 'bg-white text-slate-500 border-slate-200 hover:border-indigo-300 hover:bg-indigo-50'
              }`}
            >
              {num}
            </button>
          ))}
        </div>
      </div>
    </div>
  </div>
);

export default StudentForm;
