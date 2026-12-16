import React, { useState } from 'react';
import { auth } from '../lib/firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { Clock, ShieldAlert, Sparkles, Mail, Lock } from 'lucide-react';
import { useAuth } from './AuthProvider';
import { MagneticButton } from './transitions';

export function Login() {
  const [error, setError] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const { loginAsDemo } = useAuth();

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (isSignUp) {
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to authenticate');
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
          </div>
        )}

        <form onSubmit={handleEmailAuth} className="mb-6 space-y-4">
          <div className="space-y-1 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Mail size={18} className="text-gray-400" />
            </div>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              required
              className="w-full pl-10 pr-3 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition-all"
            />
          </div>
          <div className="space-y-1 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Lock size={18} className="text-gray-400" />
            </div>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              required
              className="w-full pl-10 pr-3 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition-all"
            />
          </div>
          
          <MagneticButton
            type="submit"
            className="w-full flex items-center justify-center bg-gray-900 hover:bg-gray-800 text-white py-3 rounded-xl font-medium"
          >
            {isSignUp ? 'Create Account' : 'Sign In'}
          </MagneticButton>
        </form>

        <div className="text-center mb-6">
          <button
            type="button"
            onClick={() => setIsSignUp(!isSignUp)}
            className="text-sm text-gray-500 hover:text-emerald-600 font-medium transition-colors"
          >
            {isSignUp ? 'Already have an account? Sign in' : "Don't have an account? Sign up"}
          </button>
        </div>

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
