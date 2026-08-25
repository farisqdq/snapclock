import React, { useState } from 'react';
import { auth, googleProvider } from '../lib/firebase';
import { signInWithPopup } from 'firebase/auth';
import { Clock, ShieldAlert, Sparkles } from 'lucide-react';
import { useAuth } from './AuthProvider';

export function Login() {
  const [error, setError] = useState('');
  const { loginAsDemo } = useAuth();

  const handleGoogleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: any) {
      setError(err.message || 'Failed to login');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 max-w-sm w-full">
        <div className="text-center">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Clock size={32} />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Hours Tracker</h1>
          <p className="text-gray-500 mb-8">Sign in to track your time or manage your team.</p>
        </div>
        
        {error && (
          <div className="bg-rose-50 text-rose-600 p-3 rounded-xl text-sm mb-6 flex flex-col space-y-2">
            <div className="flex items-start space-x-2">
              <ShieldAlert size={16} className="mt-0.5 flex-shrink-0" />
              <span>{error}</span>
            </div>
            {error.includes('auth/unauthorized-domain') && (
              <p className="text-xs text-rose-500 font-medium">
                Tip: Since this preview or custom domain is not yet whitelisted in the Firebase Console, you can use the Sandbox mode below to test all features instantly!
              </p>
            )}
          </div>
        )}

        <button
          onClick={handleGoogleLogin}
          className="w-full flex items-center justify-center space-x-3 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 py-3 rounded-xl font-medium transition-colors mb-6"
        >
          <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google logo" className="w-5 h-5" />
          <span>Continue with Google</span>
        </button>

        <div className="relative flex items-center justify-center mb-6">
          <div className="border-t border-gray-100 w-full"></div>
          <span className="bg-white px-3 text-xs text-gray-400 font-medium uppercase tracking-wider absolute">Or Sandbox Mode</span>
        </div>

        <div className="space-y-3">
          <button
            onClick={() => loginAsDemo('employee')}
            className="w-full flex items-center justify-center space-x-2 bg-emerald-50 hover:bg-emerald-100/80 text-emerald-700 py-3 rounded-xl font-semibold transition-colors border border-emerald-100"
          >
            <Sparkles size={16} />
            <span>Login as Demo Employee</span>
          </button>
          <button
            onClick={() => loginAsDemo('employer')}
            className="w-full flex items-center justify-center space-x-2 bg-blue-50 hover:bg-blue-100/80 text-blue-700 py-3 rounded-xl font-semibold transition-colors border border-blue-100"
          >
            <Sparkles size={16} />
            <span>Login as Demo Employer</span>
          </button>
        </div>
      </div>
    </div>
  );
}
