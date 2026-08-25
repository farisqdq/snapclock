/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { CameraInput } from './components/CameraInput';
import { getPunches, addPunch, Punch, PunchType } from './lib/storage';
import { groupPunchesByDay, calculateHours } from './lib/utils';
import { format, isToday } from 'date-fns';
import { Clock, History, Camera as CameraIcon } from 'lucide-react';

export default function App() {
  const [punches, setPunches] = useState<Punch[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPunches();
  }, []);

  const loadPunches = async () => {
    const data = await getPunches();
    // Sort descending for display
    data.sort((a, b) => b.timestamp - a.timestamp);
    setPunches(data);
    setLoading(false);
  };

  const handleCapture = async (dataUrl: string, type: PunchType) => {
    const newPunch: Punch = {
      id: crypto.randomUUID(),
      type,
      timestamp: Date.now(),
      photoDataUrl: dataUrl,
    };
    
    await addPunch(newPunch);
    await loadPunches();
  };

  const handleManualPunch = async (type: PunchType) => {
    const newPunch: Punch = {
      id: crypto.randomUUID(),
      type,
      timestamp: Date.now(),
    };
    
    await addPunch(newPunch);
    await loadPunches();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  // Determine current status
  const latestPunch = punches[0];
  const isCurrentlyClockedIn = latestPunch?.type === 'in';

  // Group punches by day
  const groupedPunches = groupPunchesByDay(punches);
  
  // Calculate today's hours
  const todayKey = Object.keys(groupedPunches).find(key => isToday(new Date(key)));
  const todaysPunches = todayKey ? groupedPunches[todayKey] : [];
  
  let todayHours = calculateHours(todaysPunches);
  
  // If currently clocked in today, add the running time
  if (isCurrentlyClockedIn && latestPunch && isToday(new Date(latestPunch.timestamp))) {
    const runningTime = (Date.now() - latestPunch.timestamp) / (1000 * 60 * 60);
    todayHours += runningTime;
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 pb-20">
      {/* Header */}
      <header className="bg-white px-6 pt-12 pb-6 sticky top-0 z-10 border-b border-gray-100 shadow-sm">
        <div className="flex items-center space-x-3">
          <div className="bg-emerald-100 p-2 rounded-xl text-emerald-600">
            <Clock size={24} />
          </div>
          <h1 className="text-2xl font-bold">Hours Tracker</h1>
        </div>
      </header>

      <main className="px-4 pt-6 space-y-6">
        
        {/* Status Card */}
        <section className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wider">Today's Hours</h2>
            <div className={`px-3 py-1 rounded-full text-xs font-semibold ${isCurrentlyClockedIn ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-600'}`}>
              {isCurrentlyClockedIn ? 'Clocked In' : 'Clocked Out'}
            </div>
          </div>
          
          <div className="text-5xl font-bold tracking-tight mb-8 text-gray-800">
            {todayHours.toFixed(2)} <span className="text-2xl font-medium text-gray-400">h</span>
          </div>

          <div className="space-y-4">
            {!isCurrentlyClockedIn ? (
              <>
                <CameraInput type="in" onCapture={handleCapture} />
                <button
                  onClick={() => handleManualPunch('in')}
                  className="w-full flex items-center justify-center space-x-3 py-4 rounded-2xl text-lg font-semibold text-emerald-600 bg-emerald-50 hover:bg-emerald-100 transition-transform active:scale-95"
                >
                  <Clock size={24} />
                  <span>Clock In Manually</span>
                </button>
              </>
            ) : (
              <>
                <CameraInput type="out" onCapture={handleCapture} />
                <button
                  onClick={() => handleManualPunch('out')}
                  className="w-full flex items-center justify-center space-x-3 py-4 rounded-2xl text-lg font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 transition-transform active:scale-95"
                >
                  <Clock size={24} />
                  <span>Clock Out Manually</span>
                </button>
              </>
            )}
          </div>
        </section>

        {/* History Section */}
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
                      <div className="flex-shrink-0 w-16 h-16 rounded-xl overflow-hidden bg-gray-100 border border-gray-200">
                        {punch.photoDataUrl ? (
                          <img src={punch.photoDataUrl} alt="Punch log" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-400 bg-gray-50">
                            <Clock size={24} />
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
                          <span className="text-sm text-gray-500 font-medium whitespace-nowrap">
                            {format(punch.timestamp, 'h:mm a')}
                          </span>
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
    </div>
  );
}

