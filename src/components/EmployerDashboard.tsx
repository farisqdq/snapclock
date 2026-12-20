import React, { useEffect, useState } from 'react';
import { useAuth } from './AuthProvider';
import { HoldButton } from './transitions';
import { getPunchesForEmployer, deletePunch, Punch } from '../lib/storage';
import { groupPunchesByDay, calculateHours } from '../lib/utils';
import { format } from 'date-fns';
import { Users, LogOut, Copy, Check, X } from 'lucide-react';

export function EmployerDashboard() {
  const { profile, logout } = useAuth();
  const [punches, setPunches] = useState<Punch[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (profile?.uid) {
      getPunchesForEmployer(profile.uid).then(data => {
        setPunches(data);
        setLoading(false);
      });
    }
  }, [profile]);

  const handleCopyId = () => {
    if (profile?.uid) {
      navigator.clipboard.writeText(profile.uid);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDeletePunch = async (id: string | number | undefined) => {
    if (!id) return;
    await deletePunch(id);
    if (profile?.uid) {
      getPunchesForEmployer(profile.uid).then(data => setPunches(data));
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  // Group by employee UID first
  const employeeMap = punches.reduce((acc, punch) => {
    if (!acc[punch.uid]) acc[punch.uid] = [];
    acc[punch.uid].push(punch);
    return acc;
  }, {} as Record<string, Punch[]>);

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <header className="bg-white px-6 pt-12 pb-6 sticky top-0 z-10 border-b border-gray-100 shadow-sm flex justify-between items-center">
        <div className="flex items-center space-x-3">
          <div className="bg-blue-100 p-2 rounded-xl text-blue-600">
            <Users size={24} />
          </div>
          <h1 className="text-2xl font-bold">Team Dashboard</h1>
        </div>
        <button onClick={logout} aria-label="Log out" className="min-w-11 min-h-11 -mr-2 inline-flex items-center justify-center text-gray-400 hover:text-gray-600">
          <LogOut size={24} />
        </button>
      </header>

      <main className="px-4 pt-6 space-y-6">
        <section className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-2">Your Employer ID</h2>
          <p className="text-sm text-gray-500 mb-4">Share this code with your employees so they can link their accounts.</p>
          <div className="flex items-center space-x-2 bg-gray-50 p-3 rounded-xl border border-gray-200">
            <code className="flex-1 font-mono text-gray-800">{profile?.uid}</code>
            <button
              onClick={handleCopyId}
              aria-label={copied ? 'Copied' : 'Copy employer ID'}
              className={`min-w-11 min-h-11 inline-flex items-center justify-center text-gray-500 hover:bg-white rounded-lg border border-transparent hover:border-gray-200 ${copied ? 'confirm-pulse' : ''}`}
            >
              <span key={copied ? 'check' : 'copy'} className="icon-swap">
                {copied ? <Check size={20} className="text-emerald-500" /> : <Copy size={20} />}
              </span>
            </button>
          </div>
        </section>

        <section className="space-y-6">
          <h3 className="font-semibold text-gray-700 px-2">Team Activity</h3>
          
          {Object.entries(employeeMap).map(([uid, empPunches]) => {
            const groupedByDay = groupPunchesByDay(empPunches as Punch[]);
            
            return (
              <div key={uid} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100">
                <div className="bg-gray-50 px-4 py-3 border-b border-gray-100">
                  <h4 className="font-semibold text-gray-700 font-mono text-sm">Employee: {uid.substring(0, 8)}...</h4>
                </div>
                
                <div className="divide-y divide-gray-50">
                  {Object.entries(groupedByDay).map(([dayString, dayPunches]) => {
                    const date = new Date(dayString);
                    const dayHours = calculateHours(dayPunches);
                    
                    return (
                      <div key={dayString} className="p-4">
                        <div className="flex justify-between items-center mb-3">
                          <span className="font-medium text-gray-800">{format(date, 'MMM d, yyyy')}</span>
                          <span className="text-sm font-bold text-gray-600">{dayHours.toFixed(2)}h</span>
                        </div>
                        <div className="space-y-2">
                          {dayPunches.map(punch => (
                            <div key={punch.id} className="flex justify-between text-sm text-gray-500 items-center">
                              <span className="flex items-center space-x-2">
                                {punch.photoDataUrl && <div className="w-6 h-6 rounded bg-gray-200 overflow-hidden"><img src={punch.photoDataUrl} className="w-full h-full object-cover"/></div>}
                                <span>{punch.type === 'in' ? 'Clock In' : 'Clock Out'}</span>
                                {punch.isManualTime && <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-700 text-[10px] uppercase font-bold tracking-wider">Manual</span>}
                              </span>
                              <div className="flex items-center space-x-2">
                                <span>{format(punch.timestamp, 'h:mm a')}</span>
                                <HoldButton
                                  onConfirm={() => handleDeletePunch(punch.id)}
                                  fillClassName="bg-rose-100"
                                  className="text-gray-300 hover:text-rose-500 transition-colors min-w-11 min-h-11 -m-3.5 inline-flex items-center justify-center rounded-full"
                                  title="Press and hold to delete entry"
                                >
                                  <X size={14} />
                                </HoldButton>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {punches.length === 0 && (
            <div className="text-center py-12 px-4 bg-white rounded-2xl border border-gray-100 border-dashed">
              <p className="text-gray-500 font-medium">No team activity yet.</p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
