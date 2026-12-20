import React, { useState } from 'react';
import { useAuth } from './AuthProvider';
import { saveUserProfile } from '../lib/storage';
import { Building2, UserCircle } from 'lucide-react';

export function RoleSelection() {
  const { user, refreshProfile } = useAuth();
  const [role, setRole] = useState<'employer' | 'employee' | null>(null);
  const [employerId, setEmployerId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [idTouched, setIdTouched] = useState(false);
  const idErr = role === 'employee' && !employerId.trim() ? 'Enter the Employer ID your employer gave you.' : '';

  const handleSubmit = async () => {
    if (!role || !user) return;
    if (idErr) {
      setIdTouched(true);
      return;
    }

    setLoading(true);
    setError('');

    try {
      await saveUserProfile(user.uid, {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        role: role,
        employerId: role === 'employee' ? employerId.trim() : user.uid,
      });
      await refreshProfile();
    } catch (err: any) {
      setError(err.message || 'Failed to save profile');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 max-w-sm w-full">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">Complete Setup</h2>
        
        <div className="space-y-4 mb-8">
          <button
            onClick={() => setRole('employee')}
            className={`w-full flex items-center p-4 rounded-2xl border-2 transition-all ${
              role === 'employee' ? 'border-emerald-500 bg-emerald-50' : 'border-gray-100 bg-white hover:border-emerald-200'
            }`}
          >
            <div className={`p-2 rounded-xl mr-4 ${role === 'employee' ? 'bg-emerald-500 text-white' : 'bg-gray-100 text-gray-500'}`}>
              <UserCircle size={24} />
            </div>
            <div className="text-left">
              <div className="font-semibold text-gray-900">I am an Employee</div>
              <div className="text-sm text-gray-500">I need to track my hours</div>
            </div>
          </button>

          <button
            onClick={() => setRole('employer')}
            className={`w-full flex items-center p-4 rounded-2xl border-2 transition-all ${
              role === 'employer' ? 'border-emerald-500 bg-emerald-50' : 'border-gray-100 bg-white hover:border-emerald-200'
            }`}
          >
            <div className={`p-2 rounded-xl mr-4 ${role === 'employer' ? 'bg-emerald-500 text-white' : 'bg-gray-100 text-gray-500'}`}>
              <Building2 size={24} />
            </div>
            <div className="text-left">
              <div className="font-semibold text-gray-900">I am an Employer</div>
              <div className="text-sm text-gray-500">I manage team members</div>
            </div>
          </button>
        </div>

        {role === 'employee' && (
          <div className="mb-8">
            <div className={`fl ${idTouched && idErr ? 'invalid' : ''}`}>
              <input
                id="employer-id"
                type="text"
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                value={employerId}
                onChange={(e) => setEmployerId(e.target.value)}
                onBlur={() => setIdTouched(true)}
                placeholder=" "
                aria-invalid={!!(idTouched && idErr)}
                aria-describedby="employer-id-help"
                className="w-full px-4 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <label htmlFor="employer-id">Employer ID</label>
            </div>
            {idTouched && idErr ? <p id="employer-id-help" className="fl-err">{idErr}</p> : <p id="employer-id-help" className="fl-hint">Ask your employer for their ID.</p>}
          </div>
        )}

        {error && <div className="text-rose-500 text-sm mb-4 text-center">{error}</div>}

        <button
          onClick={handleSubmit}
          disabled={!role || loading}
          aria-disabled={!role || loading}
          className="w-full bg-emerald-500 text-white py-4 rounded-xl font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-emerald-600 transition-colors"
        >
          {loading ? 'Saving...' : 'Continue'}
        </button>
      </div>
    </div>
  );
}
