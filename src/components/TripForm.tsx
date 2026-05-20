import React, { useState } from 'react';
import { Plane, Calendar, Wallet, Users, Settings2, Sparkles, LogIn, FileText, Bot } from 'lucide-react';
import { googleProvider, auth } from '../firebase';
import { signInWithPopup } from 'firebase/auth';

export default function TripForm({ 
  onSubmit, 
  isLoading,
  currentUser
}: { 
  onSubmit: (data: any) => void;
  isLoading: boolean;
  currentUser: any;
}) {
  const [destination, setDestination] = useState('');
  const [duration, setDuration] = useState('3');
  const [budget, setBudget] = useState('Moderate');
  const [companions, setCompanions] = useState('Couple');
  const [preferences, setPreferences] = useState<string[]>([]);
  const [customPreference, setCustomPreference] = useState('');

  const availablePreferences = ['Culture & History', 'Food & Culinary', 'Nature & Outdoors', 'Relaxation', 'Adventure & Sports', 'Shopping', 'Nightlife'];

  const handleTogglePreference = (pref: string) => {
    if (preferences.includes(pref)) {
      setPreferences(preferences.filter(p => p !== pref));
    } else {
      setPreferences([...preferences, pref]);
    }
  };

  const handleAddCustomPreference = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && customPreference.trim()) {
      e.preventDefault();
      if (!preferences.includes(customPreference.trim())) {
        setPreferences([...preferences, customPreference.trim()]);
      }
      setCustomPreference('');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!destination.trim()) return;
    
    onSubmit({
      destination,
      duration: parseInt(duration, 10),
      budget,
      companions,
      preferences
    });
  };

  if (!currentUser) {
    return (
      <div className="w-full flex flex-col items-center justify-center text-center px-4 py-8 animate-in fade-in duration-700">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full dark:bg-emerald-500/10 bg-emerald-50 dark:text-emerald-400 text-emerald-600 font-medium text-sm mb-8 ring-1 dark:ring-emerald-500/20 ring-emerald-200 shadow-sm">
          <Plane className="w-4 h-4" />
          <span>AI-Powered Travel Intelligence</span>
        </div>
        
        <h1 className="text-4xl md:text-6xl font-bold dark:text-white text-slate-900 tracking-tight mb-6 leading-tight">
          Design your perfect trip <br className="hidden md:block"/> in <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 to-cyan-500 dark:from-emerald-400 dark:to-cyan-400">seconds</span>.
        </h1>
        
        <p className="max-w-2xl text-base md:text-lg dark:text-slate-400 text-slate-600 mb-10 leading-relaxed">
          TrekAI acts as your personal travel concierge. Generate hyper-personalized itineraries, smart budget breakdowns, and interactive maps automatically using advanced AI.
        </p>

        <button
          onClick={async () => {
            try {
              await signInWithPopup(auth, googleProvider);
            } catch (error: any) {
              if (error.code === 'auth/cancelled-popup-request' || error.code === 'auth/popup-closed-by-user') {
                return;
              }
              console.error("Sign in error:", error);
            }
          }}
          className="flex items-center justify-center gap-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-8 py-4 rounded-xl hover:bg-slate-800 dark:hover:bg-slate-200 transition-all font-bold text-lg shadow-xl shadow-slate-900/10 dark:shadow-white/10 hover:-translate-y-0.5 active:scale-95"
        >
          <svg className="w-6 h-6" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
          </svg>
          Get Started with Google
        </button>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-20 text-left w-full max-w-4xl">
          <div className="dark:bg-white/5 bg-white p-6 rounded-2xl border dark:border-white/10 border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 dark:bg-emerald-500/20 bg-emerald-50 rounded-xl flex items-center justify-center mb-4 text-emerald-500">
              <Bot className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold dark:text-white text-slate-800 mb-2">Smart Itineraries</h3>
            <p className="dark:text-slate-400 text-slate-500 text-sm leading-relaxed">Our AI analyzes your preferences to build detailed day-by-day plans with exact timelines.</p>
          </div>
          <div className="dark:bg-white/5 bg-white p-6 rounded-2xl border dark:border-white/10 border-slate-200 shadow-sm hover:shadow-md transition-shadow">
             <div className="w-12 h-12 dark:bg-cyan-500/20 bg-cyan-50 rounded-xl flex items-center justify-center mb-4 text-cyan-500">
              <Wallet className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold dark:text-white text-slate-800 mb-2">Dynamic Budgeting</h3>
            <p className="dark:text-slate-400 text-slate-500 text-sm leading-relaxed">Keep your finances on track with AI-estimated costs and custom expense inputs.</p>
          </div>
          <div className="dark:bg-white/5 bg-white p-6 rounded-2xl border dark:border-white/10 border-slate-200 shadow-sm hover:shadow-md transition-shadow">
             <div className="w-12 h-12 dark:bg-indigo-500/20 bg-indigo-50 rounded-xl flex items-center justify-center mb-4 text-indigo-500">
              <Plane className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold dark:text-white text-slate-800 mb-2">Interactive Maps</h3>
            <p className="dark:text-slate-400 text-slate-500 text-sm leading-relaxed">Visualize your journey with integrated interactive map views for each activity.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="dark:bg-white/5 bg-white backdrop-blur-sm p-8 rounded-2xl border dark:border-white/10 border-slate-200 shadow-sm transition-colors duration-300">
      <div className="mb-6 pb-6 border-b dark:border-white/10 border-slate-100 flex items-center gap-3 transition-colors duration-300">
        <Bot className="w-6 h-6 text-emerald-500" />
        <h2 className="text-xl font-semibold dark:text-white text-slate-800 transition-colors duration-300">Generate New Trip</h2>
      </div>

      <div className="space-y-6">
        <div>
          <label className="flex items-center gap-2 text-sm font-medium dark:text-slate-400 text-slate-600 mb-2 transition-colors duration-300">
            <Plane className="w-4 h-4 dark:text-slate-500 text-slate-400" />
            Destination
          </label>
          <input
            type="text"
            required
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            placeholder="e.g. Tokyo, Japan"
            className="w-full px-4 py-3 dark:bg-slate-900/50 bg-white border dark:border-white/10 border-slate-200 dark:text-white text-slate-900 placeholder-slate-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="flex items-center gap-2 text-sm font-medium dark:text-slate-400 text-slate-600 mb-2 transition-colors duration-300">
              <Calendar className="w-4 h-4 dark:text-slate-500 text-slate-400" />
              Duration (Days)
            </label>
            <input
              type="number"
              min="1"
              max="30"
              required
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="w-full px-4 py-3 dark:bg-slate-900/50 bg-white border dark:border-white/10 border-slate-200 dark:text-white text-slate-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
            />
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm font-medium dark:text-slate-400 text-slate-600 mb-2 transition-colors duration-300">
              <Wallet className="w-4 h-4 dark:text-slate-500 text-slate-400" />
              Budget Level
            </label>
            <select
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className="w-full px-4 py-3 dark:bg-slate-900/50 bg-white border dark:border-white/10 border-slate-200 dark:text-white text-slate-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all dark:[&>option]:bg-slate-900"
            >
              <option value="Budget-friendly">Budget-friendly</option>
              <option value="Moderate">Moderate</option>
              <option value="Luxury">Luxury</option>
            </select>
          </div>
        </div>

        <div>
          <label className="flex items-center gap-2 text-sm font-medium dark:text-slate-400 text-slate-600 mb-2 transition-colors duration-300">
            <Users className="w-4 h-4 dark:text-slate-500 text-slate-400" />
            Companions
          </label>
          <select
            value={companions}
            onChange={(e) => setCompanions(e.target.value)}
            className="w-full px-4 py-3 dark:bg-slate-900/50 bg-white border dark:border-white/10 border-slate-200 dark:text-white text-slate-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all dark:[&>option]:bg-slate-900"
          >
            <option value="Solo Traveler">Solo Traveler</option>
            <option value="Couple">Couple</option>
            <option value="Friends">Group of Friends</option>
            <option value="Family with kids">Family with kids</option>
          </select>
        </div>

        <div>
          <label className="flex items-center gap-2 text-sm font-medium dark:text-slate-400 text-slate-600 mb-3 transition-colors duration-300">
            <Settings2 className="w-4 h-4 dark:text-slate-500 text-slate-400" />
            Travel Preferences
          </label>
          <div className="flex flex-wrap gap-2 mb-3">
            {availablePreferences.map(pref => (
              <button
                key={pref}
                type="button"
                onClick={() => handleTogglePreference(pref)}
                className={`px-3 py-1.5 text-sm rounded-full border transition-all duration-300 ${
                  preferences.includes(pref) 
                    ? 'dark:bg-emerald-500/20 bg-emerald-50 dark:border-emerald-500/50 border-emerald-200 dark:text-emerald-300 text-emerald-700 font-medium' 
                    : 'dark:bg-slate-900/50 bg-white dark:border-white/10 border-slate-200 dark:text-slate-400 text-slate-600 dark:hover:text-white hover:text-slate-900 dark:hover:border-white/20 hover:border-slate-300'
                }`}
              >
                {pref}
              </button>
            ))}
            {preferences.filter(p => !availablePreferences.includes(p)).map(pref => (
              <button
                key={pref}
                type="button"
                onClick={() => handleTogglePreference(pref)}
                className="px-3 py-1.5 text-sm rounded-full border dark:bg-emerald-500/20 bg-emerald-50 dark:border-emerald-500/50 border-emerald-200 dark:text-emerald-300 text-emerald-700 font-medium transition-colors flex items-center gap-1"
              >
                {pref} <span>&times;</span>
              </button>
            ))}
          </div>
          <input
            type="text"
            value={customPreference}
            onChange={(e) => setCustomPreference(e.target.value)}
            onKeyDown={handleAddCustomPreference}
            placeholder="Add custom preference and press Enter..."
            className="w-full px-4 py-3 dark:bg-slate-900/50 bg-white border dark:border-white/10 border-slate-200 dark:text-white text-slate-900 placeholder-slate-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all text-sm"
          />
        </div>
      </div>

      <div className="mt-8">
        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-emerald-500 text-white font-bold py-3.5 px-4 rounded-xl hover:bg-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900 focus:ring-offset-white transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center gap-2 shadow-lg dark:shadow-emerald-500/20 shadow-emerald-500/30"
        >
          {isLoading ? (
            <>
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <FileText className="w-5 h-5" />
              Generate Plan
            </>
          )}
        </button>
      </div>
    </form>
  );
}
