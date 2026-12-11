import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { EvaluationRecord, ClassSection } from '../types';
import { getAllEvaluations, deleteEvaluation, updateEvaluation } from '../services/db';
import { Trash2, Edit3, Save, X, Search, Filter, AlertTriangle } from 'lucide-react';

const AdminPortal: React.FC = () => {
  const [records, setRecords] = useState<EvaluationRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<EvaluationRecord | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSection, setFilterSection] = useState<ClassSection | 'all'>('all');

  const refreshRecords = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAllEvaluations();
      setRecords(data);
    } catch (err) {
      console.error('Failed to load evaluations:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshRecords();
  }, [refreshRecords]);

  const filteredRecords = useMemo(() => {
    return records.filter(r => {
      const matchSearch =
        r.reviewerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.intervieweeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.interviewer2Name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchSection = filterSection === 'all' || r.section === filterSection;
      return matchSearch && matchSection;
    }).sort((a, b) => b.timestamp - a.timestamp);
  }, [records, searchTerm, filterSection]);

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this record? This action cannot be undone.')) {
      try {
        await deleteEvaluation(id);
        await refreshRecords();
      } catch (err) {
        console.error('Failed to delete evaluation:', err);
        alert('Could not delete record.');
      }
    }
  };

  const startEditing = (record: EvaluationRecord) => {
    setEditingId(record.id);
    setEditForm({ ...record });
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditForm(null);
  };

  const saveEdit = async () => {
    if (editForm) {
      try {
        await updateEvaluation(editForm);
        await refreshRecords();
        cancelEditing();
      } catch (err) {
        console.error('Failed to update evaluation:', err);
        alert('Could not save changes.');
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-lg">
        <div className="flex items-center gap-3 mb-2">
          <AlertTriangle className="w-6 h-6 text-yellow-400" />
          <h2 className="text-2xl font-bold">Admin Data Management</h2>
        </div>
        <p className="text-slate-400 text-sm">Review, edit, and moderate all student-submitted evaluations. All changes are final.</p>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col md:flex-row gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search names..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={filterSection}
            onChange={(e) => setFilterSection(e.target.value as ClassSection | 'all')}
            className="bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 outline-none"
          >
            <option value="all">All Sections</option>
            <option value="101">101</option>
            <option value="102">102</option>
            <option value="103">103</option>
            <option value="104">104</option>
          </select>
        </div>
        <div className="bg-slate-100 px-4 py-2 rounded-lg text-slate-600 font-bold text-sm flex items-center">
          Total: {filteredRecords.length} Records
        </div>
      </div>

      {/* Main Content */}
      {editingId && editForm ? (
        <div className="bg-white p-8 rounded-2xl shadow-xl border-2 border-indigo-500 animate-in fade-in slide-in-from-top-4">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-slate-900">Editing Record</h3>
            <div className="flex gap-2">
              <button onClick={cancelEditing} className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg flex items-center gap-1">
                <X className="w-4 h-4" /> Cancel
              </button>
              <button onClick={saveEdit} className="px-6 py-2 bg-indigo-600 text-white rounded-lg flex items-center gap-2 font-bold hover:bg-indigo-700">
                <Save className="w-4 h-4" /> Save Changes
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400">Section</label>
              <select
                value={editForm.section}
                onChange={e => setEditForm({ ...editForm, section: e.target.value as ClassSection })}
                className="w-full border rounded p-2"
              >
                <option value="101">101</option>
                <option value="102">102</option>
                <option value="103">103</option>
                <option value="104">104</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400">Reviewer</label>
              <input
                type="text"
                value={editForm.reviewerName}
                onChange={e => setEditForm({ ...editForm, reviewerName: e.target.value })}
                className="w-full border rounded p-2"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400">Interviewee</label>
              <input
                type="text"
                value={editForm.intervieweeName}
                onChange={e => setEditForm({ ...editForm, intervieweeName: e.target.value })}
                className="w-full border rounded p-2"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400">2nd Interviewer</label>
              <input
                type="text"
                value={editForm.interviewer2Name}
                onChange={e => setEditForm({ ...editForm, interviewer2Name: e.target.value })}
                className="w-full border rounded p-2"
              />
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="font-bold border-b pb-2">Interviewee Scores</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {Object.keys(editForm.scores.interviewee).map((key) => (
                <div key={key} className="flex flex-col gap-1">
                  <span className="text-xs text-slate-500 capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                  <input
                    type="number" min="1" max="10"
                    value={editForm.scores.interviewee[key as keyof typeof editForm.scores.interviewee]}
                    onChange={e => {
                      const val = parseInt(e.target.value) || 0;
                      setEditForm({
                        ...editForm,
                        scores: {
                          ...editForm.scores,
                          interviewee: { ...editForm.scores.interviewee, [key]: val }
                        }
                      });
                    }}
                    className="border rounded p-1 w-20"
                  />
                </div>
              ))}
            </div>

            <h4 className="font-bold border-b pb-2 mt-6">2nd Interviewer Scores</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {Object.keys(editForm.scores.interviewer2).map((key) => (
                <div key={key} className="flex flex-col gap-1">
                  <span className="text-xs text-slate-500 capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                  <input
                    type="number" min="1" max="10"
                    value={editForm.scores.interviewer2[key as keyof typeof editForm.scores.interviewer2]}
                    onChange={e => {
                      const val = parseInt(e.target.value) || 0;
                      setEditForm({
                        ...editForm,
                        scores: {
                          ...editForm.scores,
                          interviewer2: { ...editForm.scores.interviewer2, [key]: val }
                        }
                      });
                    }}
                    className="border rounded p-1 w-20"
                  />
                </div>
              ))}
            </div>

            <div className="mt-6">
              <label className="block text-sm font-bold text-slate-700 mb-2">Comments</label>
              <textarea
                value={editForm.comments}
                onChange={e => setEditForm({ ...editForm, comments: e.target.value })}
                className="w-full border rounded p-3 h-24 italic"
              />
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Section</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Participants</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Avg Score</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Comment</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-20 text-center text-slate-400 italic">
                      Loading evaluations from Supabase...
                    </td>
                  </tr>
                ) : filteredRecords.length > 0 ? filteredRecords.map((r) => {
                  const allScores = [...Object.values(r.scores.interviewee), ...Object.values(r.scores.interviewer2)] as number[];
                  const avg = (allScores.reduce((a, b) => a + b, 0) / allScores.length).toFixed(1);

                  return (
                    <tr key={r.id} className="hover:bg-slate-50 transition-colors group">
                      <td className="px-6 py-4">
                        <span className="px-2 py-1 bg-slate-200 rounded text-xs font-bold">{r.section}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-1">
                          <p className="text-xs text-slate-400">Rev: <span className="text-slate-900 font-medium">{r.reviewerName}</span></p>
                          <p className="text-xs text-slate-400">I-ee: <span className="text-slate-900 font-medium">{r.intervieweeName}</span></p>
                          <p className="text-xs text-slate-400">Int2: <span className="text-slate-900 font-medium">{r.interviewer2Name}</span></p>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-bold text-indigo-600">{avg}/10</td>
                      <td className="px-6 py-4 max-w-xs">
                        <p className="text-sm text-slate-600 truncate italic" title={r.comments}>{r.comments || '-'}</p>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => startEditing(r)}
                            className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(r.id)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                }) : (
                  <tr>
                    <td colSpan={5} className="px-6 py-20 text-center text-slate-400 italic">
                      No records found matching your criteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPortal;
