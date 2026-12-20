import React, { useEffect, useState } from 'react';
import { CameraInput } from './CameraInput';
import { getPunchesForEmployee, addPunch, deletePunch, Punch, PunchType } from '../lib/storage';
import { groupPunchesByDay, calculateHours } from '../lib/utils';
import { format, isToday } from 'date-fns';
import { Clock, History, Camera as CameraIcon, LogOut, Calendar, X } from 'lucide-react';
import { useAuth } from './AuthProvider';
import { HoldButton } from './transitions';

export function EmployeeDashboard() {
  const { profile, logout } = useAuth();
  const [punches, setPunches] = useState<Punch[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Custom time modal state
  const [showCustomTimeModal, setShowCustomTimeModal] = useState(false);
  const [customTimeType, setCustomTimeType] = useState<PunchType>('in');
  const [customTime, setCustomTime] = useState('');
  const [customDate, setCustomDate] = useState('');

  const [isScanning, setIsScanning] = useState(false);
  const [pulse, setPulse] = useState(0); // bumps on a successful save -> one confirm ring

  useEffect(() => {
    loadPunches();
  }, [profile]);

  const loadPunches = async () => {
    if (!profile) return;
    const data = await getPunchesForEmployee(profile.uid);
    setPunches(data);
    setLoading(false);
  };

  const handleCapture = async (dataUrl: string) => {
    if (!profile) return;
    setIsScanning(true);
    
    try {
      const res = await fetch('/api/scan-timesheet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: dataUrl })
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || 'Failed to scan timesheet');
      }

      if (data.entries && data.entries.length > 0) {
        for (const entry of data.entries) {
          if (!entry.date) continue;
          
          if (entry.clockIn) {
            const dtIn = new Date(`${entry.date}T${entry.clockIn}`);
            if (!isNaN(dtIn.getTime())) {
              await addPunch({
                uid: profile.uid,
                employerId: profile.employerId,
                type: 'in',
                timestamp: dtIn.getTime(),
                photoDataUrl: dataUrl,
                isManualTime: true
              });
            }
          }
          if (entry.clockOut) {
            const dtOut = new Date(`${entry.date}T${entry.clockOut}`);
            if (!isNaN(dtOut.getTime())) {
              await addPunch({
                uid: profile.uid,
                employerId: profile.employerId,
                type: 'out',
                timestamp: dtOut.getTime(),
                photoDataUrl: dataUrl,
                isManualTime: true
              });
            }
          }
        }
        await loadPunches();
        setPulse(p => p + 1);
      } else {
        alert("No time entries could be found on that timesheet.");
      }
    } catch (err: any) {
      alert(err.message || 'Error parsing timesheet');
    } finally {
      setIsScanning(false);
    }
  };

  const handleManualPunch = async (type: PunchType) => {
    if (!profile) return;
    const newPunch: Punch = {
      uid: profile.uid,
      employerId: profile.employerId,
      type,
      timestamp: Date.now(),
    };
    // Optimistic: show the new state right away, then sync.
    setPunches(prev => [newPunch, ...prev]);
    setPulse(p => p + 1);
    try {
      await addPunch(newPunch);
    } finally {
      await loadPunches();
    }
  };

  const submitCustomTime = async () => {
    if (!profile || !customTime || !customDate) return;
    
    const dateTimeString = `${customDate}T${customTime}`;
    const timestamp = new Date(dateTimeString).getTime();

    const newPunch: Punch = {
      uid: profile.uid,
      employerId: profile.employerId,
      type: customTimeType,
      timestamp,
      isManualTime: true
    };

    setShowCustomTimeModal(false);
    await addPunch(newPunch);
    setPulse(p => p + 1);
    await loadPunches();
  };

  const handleDeletePunch = async (id: string | number | undefined) => {
    if (!id) return;
    await deletePunch(id);
    await loadPunches();
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-50"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div></div>;
  }

  const latestPunch = punches[0];
  const isCurrentlyClockedIn = latestPunch?.type === 'in';
  const groupedPunches = groupPunchesByDay(punches);
  const todayKey = Object.keys(groupedPunches).find(key => isToday(new Date(key)));
  const todaysPunches = todayKey ? groupedPunches[todayKey] : [];
  
  let todayHours = calculateHours(todaysPunches);
  
  if (isCurrentlyClockedIn && latestPunch && isToday(new Date(latestPunch.timestamp))) {
    const runningTime = (Date.now() - latestPunch.timestamp) / (1000 * 60 * 60);
    todayHours += runningTime;
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 pb-20">
      <header className="bg-white px-6 pt-12 pb-6 sticky top-0 z-10 border-b border-gray-100 shadow-sm flex justify-between items-center">
        <div className="flex items-center space-x-3">
          <div className="bg-emerald-100 p-2 rounded-xl text-emerald-600">
            <Clock size={24} />
          </div>
          <h1 className="text-2xl font-bold">Hours Tracker</h1>
        </div>
        <button onClick={logout} aria-label="Log out" className="min-w-11 min-h-11 -mr-2 inline-flex items-center justify-center text-gray-400 hover:text-gray-600">
          <LogOut size={24} />
        </button>
      </header>

      <main className="px-4 pt-6 space-y-6">
        <section className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wider">Today's Hours</h2>
            <div key={pulse} className={`px-3 py-1 rounded-full text-xs font-semibold ${pulse > 0 ? 'confirm-pulse ' : ''}${isCurrentlyClockedIn ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-600'}`}>
              {isCurrentlyClockedIn ? 'Clocked In' : 'Clocked Out'}
            </div>
          </div>
          
          <div className="text-5xl font-bold tracking-tight mb-8 text-gray-800">
            {todayHours.toFixed(2)} <span className="text-2xl font-medium text-gray-400">h</span>
          </div>

          <div className="space-y-4">
            {isScanning && (
              <div className="bg-emerald-50 text-emerald-700 p-4 rounded-2xl border border-emerald-100 flex items-center justify-center space-x-3 mb-4">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-emerald-600"></div>
                <span className="font-medium">AI is scanning your timesheet...</span>
              </div>
            )}
            {!isCurrentlyClockedIn ? (
              <>
                <CameraInput onCapture={handleCapture} disabled={isScanning} />
                <button
                  onClick={() => handleManualPunch('in')}
                  className="w-full flex items-center justify-center space-x-3 py-4 rounded-2xl text-lg font-semibold text-emerald-600 bg-emerald-50 hover:bg-emerald-100 transition-transform active:scale-95"
                >
                  <Clock size={24} />
                  <span>Clock In Now</span>
                </button>
                <button
                  onClick={() => { setCustomTimeType('in'); setShowCustomTimeModal(true); }}
                  className="w-full flex items-center justify-center space-x-3 py-4 rounded-2xl text-lg font-semibold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-200 transition-transform active:scale-95 border-2 border-indigo-400"
                >
                  <Calendar size={24} />
                  <span>Choose Clock In Time</span>
                </button>
              </>
            ) : (
              <>
                <CameraInput onCapture={handleCapture} disabled={isScanning} />
                <button
                  onClick={() => handleManualPunch('out')}
                  className="w-full flex items-center justify-center space-x-3 py-4 rounded-2xl text-lg font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 transition-transform active:scale-95"
                >
                  <Clock size={24} />
                  <span>Clock Out Now</span>
                </button>
                <button
                  onClick={() => { setCustomTimeType('out'); setShowCustomTimeModal(true); }}
                  className="w-full flex items-center justify-center space-x-3 py-4 rounded-2xl text-lg font-semibold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-200 transition-transform active:scale-95 border-2 border-indigo-400"
                >
                  <Calendar size={24} />
                  <span>Choose Clock Out Time</span>
                </button>
              </>
            )}
          </div>
        </section>

        <section className="space-y-4">
          <div className="flex items-center space-x-2 px-2">
            <History size={18} className="text-gray-400" />
            <h3 className="font-semibold text-gray-700">Recent Logs</h3>
          </div>

          {Object.entries(groupedPunches).map(([dayString, dayPunches]) => {
            const date = new Date(dayString);
            const dayHours = calculateHours(dayPunches);
            
            return (
              <div key={dayString} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100">
                <div className="bg-gray-50 px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                  <h4 className="font-semibold text-gray-700">
                    {isToday(date) ? 'Today' : format(date, 'MMM d, yyyy')}
                  </h4>
                  <span className="text-sm font-medium text-gray-500">{dayHours.toFixed(2)}h total</span>
                </div>
                
                <div className="divide-y divide-gray-50">
                  {dayPunches.map((punch) => (
                    <div key={punch.id} className="p-4 flex items-center space-x-4">
                      <div className="flex-shrink-0 w-16 h-16 rounded-xl overflow-hidden bg-gray-100 border border-gray-200 relative">
                        {punch.photoDataUrl ? (
                          <img src={punch.photoDataUrl} alt="Punch log" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-400 bg-gray-50">
                            {punch.isManualTime ? <Calendar size={24} className="text-indigo-400" /> : <Clock size={24} />}
                          </div>
                        )}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            punch.type === 'in' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-rose-50 text-rose-700 border border-rose-100'
                          }`}>
                            {punch.type === 'in' ? 'Clock In' : 'Clock Out'}
                          </span>
                          <div className="flex items-center space-x-3">
                            <span className="text-sm text-gray-500 font-medium whitespace-nowrap flex flex-col items-end">
                              {format(punch.timestamp, 'h:mm a')}
                              {punch.isManualTime && <span className="text-[10px] text-indigo-500 uppercase tracking-wider font-bold">Manual Entry</span>}
                            </span>
                            <HoldButton
                              onConfirm={() => handleDeletePunch(punch.id)}
                              fillClassName="bg-rose-100"
                              className="text-gray-300 hover:text-rose-500 transition-colors min-w-11 min-h-11 -m-3.5 inline-flex items-center justify-center rounded-full"
                              title="Press and hold to delete entry"
                            >
                              <X size={16} />
                            </HoldButton>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
          
          {punches.length === 0 && (
            <div className="text-center py-12 px-4 bg-white rounded-2xl border border-gray-100 border-dashed">
              <CameraIcon size={32} className="mx-auto text-gray-300 mb-3" />
              <p className="text-gray-500 font-medium">No logs yet.</p>
              <p className="text-gray-400 text-sm mt-1">Take a picture to start tracking your hours.</p>
            </div>
          )}
        </section>
      </main>

      {/* Custom Time Modal */}
      {showCustomTimeModal && (
        <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-sm p-6 shadow-xl">
            <h3 className="text-xl font-bold mb-4">Choose {customTimeType === 'in' ? 'Clock In' : 'Clock Out'} Time</h3>
            
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                <input 
                  type="date" 
                  value={customDate} 
                  onChange={e => setCustomDate(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Time</label>
                <input 
                  type="time" 
                  value={customTime} 
                  onChange={e => setCustomTime(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
            
            <div className="flex space-x-3">
              <button 
                onClick={() => setShowCustomTimeModal(false)}
                className="flex-1 py-3 bg-gray-100 text-gray-700 font-semibold rounded-xl hover:bg-gray-200"
              >
                Cancel
              </button>
              <button 
                onClick={submitCustomTime}
                disabled={!customTime || !customDate}
                className="flex-1 py-3 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 disabled:opacity-50"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
