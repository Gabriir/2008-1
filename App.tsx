
import React, { useState } from 'react';
import StudentForm from './components/StudentForm';
import TeacherDashboard from './components/TeacherDashboard';
import AdminPortal from './components/AdminPortal';
import Login from './components/Login';
import { LayoutDashboard, UserCheck, ShieldCheck } from 'lucide-react';

type ViewMode = 'student' | 'teacher_login' | 'teacher_dashboard' | 'admin_login' | 'admin_portal';

const App: React.FC = () => {
  const [view, setView] = useState<ViewMode>('student');

  const handleAuth = (success: boolean) => {
    if (success) {
      if (view === 'teacher_login') setView('teacher_dashboard');
      if (view === 'admin_login') setView('admin_portal');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => setView('student')}>
              <div className="bg-indigo-600 p-2 rounded-lg">
                <UserCheck className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-xl font-bold text-slate-800 hidden sm:block">
                Peer Eval <span className="text-indigo-600">Pro</span>
              </h1>
            </div>

            <nav className="flex gap-1 sm:gap-2">
              <button
                onClick={() => setView('student')}
                className={`px-3 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors ${
                  view === 'student'
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Student
              </button>
              <button
                onClick={() => setView(view === 'teacher_dashboard' ? 'teacher_dashboard' : 'teacher_login')}
                className={`px-3 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors flex items-center gap-1.5 ${
                  view.startsWith('teacher')
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                Teacher
              </button>
              <button
                onClick={() => setView(view === 'admin_portal' ? 'admin_portal' : 'admin_login')}
                className={`px-3 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors flex items-center gap-1.5 ${
                  view.startsWith('admin')
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                Admin
              </button>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        {view === 'student' && <StudentForm />}
        {view === 'teacher_login' && <Login role="teacher" onAuth={handleAuth} />}
        {view === 'teacher_dashboard' && <TeacherDashboard />}
        {view === 'admin_login' && <Login role="admin" onAuth={handleAuth} />}
        {view === 'admin_portal' && <AdminPortal />}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-6">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <p className="text-slate-500 text-sm">
            © {new Date().getFullYear()} Class Interview Activity System. For internal class use only.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;
