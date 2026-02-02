
import React, { useState } from 'react';
import { Lock, AlertCircle, ShieldAlert } from 'lucide-react';

interface LoginProps {
  role: 'teacher' | 'admin';
  onAuth: (success: boolean) => void;
}

const Login: React.FC<LoginProps> = ({ role, onAuth }) => {
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const correctPasscode = role === 'teacher' ? '20082526' : '2008admin';
    if (passcode === correctPasscode) {
      onAuth(true);
    } else {
      setError(true);
      setPasscode('');
    }
  };

  return (
    <div className="max-w-md mx-auto py-12">
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 text-center">
        <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 ${
          role === 'admin' ? 'bg-slate-100' : 'bg-indigo-50'
        }`}>
          {role === 'admin' ? (
            <ShieldAlert className="w-8 h-8 text-slate-800" />
          ) : (
            <Lock className="w-8 h-8 text-indigo-600" />
          )}
        </div>
        <h2 className="text-2xl font-bold text-slate-800 mb-2">
          {role === 'admin' ? 'Admin Login' : 'Teacher Login'}
        </h2>
        <p className="text-slate-500 mb-8">
          {role === 'admin' 
            ? 'Access raw data management and moderation tools.' 
            : 'Access protected class results and grading dashboard.'}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <input
              type="password"
              value={passcode}
              onChange={(e) => {
                setPasscode(e.target.value);
                setError(false);
              }}
              placeholder="Enter Access Passcode"
              className={`w-full bg-slate-50 border ${
                error ? 'border-red-300 ring-1 ring-red-100' : 'border-slate-200'
              } rounded-lg px-4 py-3 text-center text-lg outline-none focus:ring-2 focus:ring-indigo-500 transition-all`}
              autoFocus
            />
          </div>

          {error && (
            <div className="flex items-center justify-center gap-2 text-red-600 text-sm font-medium">
              <AlertCircle className="w-4 h-4" />
              <span>Incorrect passcode. Please try again.</span>
            </div>
          )}

          <button
            type="submit"
            className={`w-full text-white py-3 rounded-lg font-bold transition-all ${
              role === 'admin' ? 'bg-slate-900 hover:bg-slate-800' : 'bg-indigo-600 hover:bg-indigo-700'
            }`}
          >
            Access Portal
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
