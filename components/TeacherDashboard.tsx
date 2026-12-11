import React, { useState, useMemo, useEffect } from 'react';
import { ClassSection, EvaluationRecord, StudentSummary } from '../types';
import { getEvaluationsBySection, getUniqueStudentsBySection } from '../services/db';
import { Filter, User, BarChart3, MessageSquare, GraduationCap } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

const TeacherDashboard: React.FC = () => {
  const [selectedSection, setSelectedSection] = useState<ClassSection>('101');
  const [selectedStudent, setSelectedStudent] = useState<string>('');
  const [students, setStudents] = useState<string[]>([]);
  const [sectionRecords, setSectionRecords] = useState<EvaluationRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let active = true;
    setLoading(true);

    Promise.all([
      getUniqueStudentsBySection(selectedSection),
      getEvaluationsBySection(selectedSection),
    ])
      .then(([uniqueStudents, records]) => {
        if (!active) return;
        setStudents(uniqueStudents);
        setSectionRecords(records);
      })
      .catch((err) => {
        console.error('Failed to load teacher dashboard data:', err);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedSection]);

  const summary = useMemo((): StudentSummary | null => {
    if (!selectedStudent) return null;

    const scoresPool: number[] = [];
    const comments: string[] = [];
    const searchName = selectedStudent.trim().toLowerCase();

    sectionRecords.forEach(r => {
      const interviewee = r.intervieweeName.trim().toLowerCase();
      const interviewer2 = r.interviewer2Name.trim().toLowerCase();

      // Check if student was interviewee (Case Insensitive)
      if (interviewee === searchName) {
        scoresPool.push(...Object.values(r.scores.interviewee));
        if (r.comments) comments.push(r.comments);
      }

      // Check if student was 2nd interviewer (Case Insensitive)
      if (interviewer2 === searchName) {
        scoresPool.push(...Object.values(r.scores.interviewer2));
        // Avoid duplicate comments if they comment on both roles in same form
        if (r.comments && interviewee !== searchName) {
          comments.push(r.comments);
        }
      }
    });

    if (scoresPool.length === 0) return null;

    const total = scoresPool.reduce((acc, curr) => acc + curr, 0);
    const avg = total / scoresPool.length;
    const grade = (avg / 10) * 2;

    return {
      name: selectedStudent,
      grandAverage: parseFloat(avg.toFixed(2)),
      percentage: parseFloat(((avg / 10) * 100).toFixed(1)),
      gradeOutOfTwo: parseFloat(grade.toFixed(2)),
      comments: Array.from(new Set(comments)), // Deduplicate
      totalQuestionsAnswered: scoresPool.length,
    };
  }, [selectedStudent, sectionRecords]);

  const chartData = useMemo(() => {
    if (!summary) return [];
    return [
      { name: 'Achieved', value: summary.percentage },
      { name: 'Remaining', value: 100 - summary.percentage },
    ];
  }, [summary]);

  return (
    <div className="space-y-8">
      {/* Filters */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <div className="flex flex-col md:flex-row gap-6 items-end">
          <div className="flex-1 space-y-2">
            <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
              <Filter className="w-4 h-4" /> Class Section
            </label>
            <div className="flex gap-2">
              {(['101', '102', '103', '104'] as ClassSection[]).map(s => (
                <button
                  key={s}
                  onClick={() => {
                    setSelectedSection(s);
                    setSelectedStudent('');
                  }}
                  className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                    selectedSection === s
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-[2] space-y-2 w-full">
            <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
              <User className="w-4 h-4" /> Select Student
            </label>
            <select
              value={selectedStudent}
              disabled={loading}
              onChange={(e) => setSelectedStudent(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none disabled:opacity-60"
            >
              <option value="">{loading ? 'Loading students...' : '-- Choose a student --'}</option>
              {students.map(name => (
                <option key={name} value={name}>{name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {summary ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Grade Card */}
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-3xl font-bold text-slate-900">{summary.name}</h3>
                  <p className="text-slate-500">Performance Summary for Section {selectedSection}</p>
                </div>
                <div className="bg-indigo-50 px-4 py-2 rounded-lg border border-indigo-100">
                  <span className="text-indigo-700 font-bold text-sm">
                    {summary.totalQuestionsAnswered} Ratings Received
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="bg-slate-50 p-6 rounded-xl border border-slate-100">
                  <p className="text-sm text-slate-500 mb-1">Grand Average</p>
                  <p className="text-3xl font-black text-indigo-600">{summary.grandAverage}/10</p>
                </div>
                <div className="bg-slate-50 p-6 rounded-xl border border-slate-100">
                  <p className="text-sm text-slate-500 mb-1">Percentage</p>
                  <p className="text-3xl font-black text-slate-800">{summary.percentage}%</p>
                </div>
                <div className="bg-indigo-600 p-6 rounded-xl text-white shadow-lg shadow-indigo-100">
                  <p className="text-sm text-indigo-100 mb-1">Grade (Final)</p>
                  <p className="text-3xl font-black">{summary.gradeOutOfTwo}/2.0</p>
                </div>
              </div>
            </div>

            {/* Comments */}
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
              <div className="flex items-center gap-2 mb-6">
                <MessageSquare className="w-5 h-5 text-indigo-600" />
                <h4 className="text-xl font-bold text-slate-900">Qualitative Feedback</h4>
              </div>

              {summary.comments.length > 0 ? (
                <div className="space-y-4">
                  {summary.comments.map((comment, idx) => (
                    <div key={idx} className="p-4 bg-slate-50 border-l-4 border-indigo-500 rounded-r-lg italic text-slate-700">
                      "{comment}"
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-400 italic">No comments provided for this student.</p>
              )}
            </div>
          </div>

          {/* Visualization Column */}
          <div className="space-y-8">
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 h-full">
              <div className="flex items-center gap-2 mb-4">
                <BarChart3 className="w-5 h-5 text-indigo-600" />
                <h4 className="text-lg font-bold text-slate-900">Performance Chart</h4>
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      <Cell fill="#4f46e5" />
                      <Cell fill="#f1f5f9" />
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="text-center">
                <p className="text-slate-500 text-sm">Visual score representation</p>
                <p className="text-2xl font-bold text-slate-900 mt-1">{summary.percentage}%</p>
              </div>

              <div className="mt-8 pt-8 border-t border-slate-100">
                <div className="flex items-center gap-2 mb-4">
                  <GraduationCap className="w-5 h-5 text-indigo-600" />
                  <h4 className="text-lg font-bold text-slate-900">Grading Key</h4>
                </div>
                <ul className="text-xs space-y-2 text-slate-600">
                  <li className="flex justify-between"><span>Avg 9-10:</span> <span className="font-bold">1.8 - 2.0</span></li>
                  <li className="flex justify-between"><span>Avg 7-8:</span> <span className="font-bold">1.4 - 1.7</span></li>
                  <li className="flex justify-between"><span>Avg 5-6:</span> <span className="font-bold">1.0 - 1.3</span></li>
                  <li className="flex justify-between"><span>Below 5:</span> <span className="font-bold">&lt; 1.0</span></li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white py-20 px-4 rounded-2xl shadow-sm border border-slate-200 text-center">
          <div className="max-w-md mx-auto">
            <User className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-slate-800 mb-2">
              {loading ? 'Loading Evaluations...' : 'No Data Selected'}
            </h3>
            <p className="text-slate-500">
              {loading
                ? 'Fetching records from Supabase...'
                : 'Select a class section and then choose a student from the dropdown to see their aggregated performance metrics and peer comments.'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherDashboard;
