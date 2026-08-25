import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, User as FirebaseUser, signOut as firebaseSignOut } from 'firebase/auth';
import { auth } from '../lib/firebase';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: 'employer' | 'employee' | '';
  employerId: string;
}

interface AuthContextType {
  user: any | null;
  profile: UserProfile | null;
  loading: boolean;
  refreshProfile: () => Promise<void>;
  loginAsDemo: (role: 'employer' | 'employee', employerId?: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  loading: true,
  refreshProfile: async () => {},
  loginAsDemo: async () => {},
  logout: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<any | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async (uid: string) => {
    try {
      const res = await fetch(`/api/users/${uid}`);
      if (res.ok) {
        const data = await res.json();
        setProfile(data);
      } else if (res.status === 404) {
        setProfile(null);
      }
    } catch (e) {
      console.error('Error fetching profile:', e);
    }
  };

  const refreshProfile = async () => {
    if (user) {
      await fetchProfile(user.uid);
    }
  };

  const loginAsDemo = async (role: 'employer' | 'employee', employerId?: string) => {
    const isEmp = role === 'employee';
    const uid = isEmp ? 'demo_employee_123' : 'demo_employer_123';
    const email = isEmp ? 'employee@example.com' : 'employer@example.com';
    const displayName = isEmp ? 'Demo Employee' : 'Demo Employer';
    
    const demoUser = {
      uid,
      email,
      displayName,
    };
    
    const demoProfile: UserProfile = {
      uid,
      email,
      displayName,
      role,
      employerId: isEmp ? (employerId || 'demo_employer_123') : uid,
    };

    try {
      // Pre-save the profile to PostgreSQL db
      await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(demoProfile),
      });
    } catch (e) {
      console.error('Error auto-creating demo profile in DB:', e);
    }

    localStorage.setItem('snapclock_demo_user', JSON.stringify({ user: demoUser, profile: demoProfile }));
    setUser(demoUser);
    setProfile(demoProfile);
  };

  const logout = async () => {
    localStorage.removeItem('snapclock_demo_user');
    try {
      await firebaseSignOut(auth);
    } catch (e) {
      console.error('Firebase signOut error:', e);
    }
    setUser(null);
    setProfile(null);
  };

  useEffect(() => {
    // 1. Check for active demo session
    const localDemoUser = localStorage.getItem('snapclock_demo_user');
    if (localDemoUser) {
      try {
        const parsed = JSON.parse(localDemoUser);
        if (parsed && parsed.user) {
          setUser(parsed.user);
          setProfile(parsed.profile);
          setLoading(false);
          return;
        }
      } catch (e) {
        localStorage.removeItem('snapclock_demo_user');
      }
    }

    // 2. Otherwise listen to Firebase auth
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        await fetchProfile(firebaseUser.uid);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return (
    <AuthContext.Provider value={{ user, profile, loading, refreshProfile, loginAsDemo, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
