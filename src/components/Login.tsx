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
  const [touched, setTouched] = useState({ email: false, password: false });
  const { loginAsDemo } = useAuth();

  const emailErr = !email.trim() ? 'Enter your email address.' : !/^\S+@\S+\.\S+$/.test(email.trim()) ? "That email doesn't look right. It should look like name@example.com." : '';
  const passwordErr = !password ? 'Enter your password.' : isSignUp && password.length < 6 ? 'Use at least 6 characters.' : '';
  const friendly = (err: any) => {
    switch (err?.code) {
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found': return "That email and password don't match. Try again, or create an account.";
      case 'auth/email-already-in-use': return 'An account with this email already exists. Try signing in instead.';
      case 'auth/weak-password': return 'Use at least 6 characters for your password.';
      case 'auth/invalid-email': return "That email doesn't look right.";
      case 'auth/too-many-requests': return 'Too many tries. Wait a minute and try again.';
      case 'auth/network-request-failed': return "Couldn't reach the server. Check your connection and try again.";
      default: return err?.message || 'Failed to authenticate';
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setTouched({ email: true, password: true });
    if (emailErr || passwordErr) return;
    try {
      if (isSignUp) {
        await createUserWithEmailAndPassword(auth, email.trim(), password);
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      }
    } catch (err: any) {
      setError(friendly(err));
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

        <form onSubmit={handleEmailAuth} className="mb-6 space-y-4" noValidate>
          <div>
            <div className={`fl has-prefix ${touched.email && emailErr ? 'invalid' : ''}`}>
              <span className="fl-prefix icon" aria-hidden="true"><Mail size={18} /></span>
              <input
                id="login-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                autoCapitalize="none"
                spellCheck={false}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={() => setTouched(t => ({ ...t, email: true }))}
                placeholder=" "
                required
                aria-invalid={!!(touched.email && emailErr)}
                aria-describedby={touched.email && emailErr ? 'login-email-err' : undefined}
                className="w-full pr-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition-all"
              />
              <label htmlFor="login-email">Email address</label>
            </div>
            {touched.email && emailErr && <p id="login-email-err" className="fl-err">{emailErr}</p>}
          </div>
          <div>
            <div className={`fl has-prefix ${touched.password && passwordErr ? 'invalid' : ''}`}>
              <span className="fl-prefix icon" aria-hidden="true"><Lock size={18} /></span>
              <input
                id="login-password"
                type="password"
                autoComplete={isSignUp ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onBlur={() => setTouched(t => ({ ...t, password: true }))}
                placeholder=" "
                required
                aria-invalid={!!(touched.password && passwordErr)}
                aria-describedby={touched.password && passwordErr ? 'login-password-err' : undefined}
                className="w-full pr-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition-all"
              />
              <label htmlFor="login-password">Password</label>
            </div>
            {touched.password && passwordErr && <p id="login-password-err" className="fl-err">{passwordErr}</p>}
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
