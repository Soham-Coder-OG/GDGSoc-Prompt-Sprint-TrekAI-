import React, { useState, useEffect } from 'react';
import { onAuthStateChanged, User, signOut } from 'firebase/auth';
import { collection, addDoc, query, where, getDocs, orderBy, doc, deleteDoc } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import { TripPlan } from './types';
import TripForm from './components/TripForm';
import TripResult from './components/TripResult';
import { Plane, Menu, X, LogOut, Clock, FileEdit, Sun, Moon, PanelLeftClose, PanelLeftOpen, Trash2 } from 'lucide-react';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [activeTrip, setActiveTrip] = useState<TripPlan | null>(null);
  const [savedTrips, setSavedTrips] = useState<TripPlan[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isDesktopSidebarOpen, setIsDesktopSidebarOpen] = useState(true);
  const [isDark, setIsDark] = useState(true);
  
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (u) {
        fetchSavedTrips(u.uid);
      } else {
        setSavedTrips([]);
        setActiveTrip(null);
      }
    });
    return () => unsubscribe();
  }, []);
  
  const fetchSavedTrips = async (userId: string) => {
    try {
      const q = query(
        collection(db, 'trips'), 
        where('userId', '==', userId)
      );
      const snapshot = await getDocs(q);
      const tripsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as TripPlan));
      // Sort by creation time descending (client side sort since we'd need index for orderBy)
      tripsData.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      setSavedTrips(tripsData);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'trips');
    }
  };

  const handleGenerateTrip = async (data: any) => {
    if (!user) return;
    
    setIsLoading(true);
    try {
      const response = await fetch('/api/generate-itinerary', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      
      const result = await response.json();
      if (response.ok) {
        const tripPlan: TripPlan = {
          ...result,
          destination: data.destination,
          budget: data.budget,
          duration: data.duration,
          preferences: data.preferences,
          companions: data.companions,
          userId: user.uid,
        };
        setActiveTrip(tripPlan);
      } else {
        alert("Failed to generate plan: " + result.error);
      }
    } catch (error) {
       console.error("Error generating trip", error);
       alert("Failed to generate trip. Check console.");
    } finally {
      setIsLoading(false);
    }
  };

  const saveCurrentTrip = async () => {
    if (!activeTrip || !user || activeTrip.id) return;
    
    setIsSaving(true);
    try {
      const tripData = {
        ...activeTrip,
        createdAt: Date.now()
      };
      const docRef = await addDoc(collection(db, 'trips'), tripData);
      
      const savedTrip = { ...tripData, id: docRef.id };
      setActiveTrip(savedTrip);
      setSavedTrips(prev => [savedTrip, ...prev]);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'trips');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteTrip = async (e: React.MouseEvent, tripId: string) => {
    e.stopPropagation();
    if (!user || !tripId) return;
    
    // Optimistic update
    setSavedTrips(prev => prev.filter(t => t.id !== tripId));
    if (activeTrip?.id === tripId) {
      setActiveTrip(null);
    }
    
    try {
      await deleteDoc(doc(db, 'trips', tripId));
    } catch (error) {
       console.error("Error deleting trip", error);
       fetchSavedTrips(user.uid); // Revert stringency
    }
  };

  return (
    <div className={`flex h-screen ${isDark ? 'dark bg-[#020617] text-slate-200' : 'bg-slate-50 text-slate-800'} flex-col md:flex-row overflow-hidden font-sans relative transition-colors duration-300`}>
      {/* Background Mesh Orbs */}
      <div className={`absolute top-[-10%] left-[-10%] w-[400px] h-[400px] ${isDark ? 'bg-emerald-600/10' : 'bg-emerald-400/20'} rounded-full blur-[120px] pointer-events-none transition-colors duration-300`}></div>
      <div className={`absolute bottom-[-10%] right-[10%] w-[500px] h-[500px] ${isDark ? 'bg-emerald-500/5' : 'bg-emerald-300/20'} rounded-full blur-[140px] pointer-events-none transition-colors duration-300`}></div>

      {/* Mobile Header */}
      <div className={`md:hidden flex items-center justify-between ${isDark ? 'bg-white/5 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-800'} backdrop-blur-md border-b px-4 py-3 z-30 shadow-sm relative transition-colors duration-300`}>
        <div className="flex items-center gap-2 font-bold">
          <Plane className={`w-6 h-6 ${isDark ? 'text-emerald-400' : 'text-emerald-600'} fill-emerald-500/20`} />
          AI Travel Planner
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setIsDark(!isDark)} className={`p-2 rounded-full ${isDark ? 'text-emerald-400 hover:bg-white/10' : 'text-slate-500 hover:bg-slate-100'} transition-colors`}>
            {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
          {user && (
            <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className={`p-2 -mr-2 ${isDark ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-900'} transition-colors`}>
              {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          )}
        </div>
      </div>

      {/* Sidebar */}
      {user && (
      <div className={`${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} ${isDesktopSidebarOpen ? 'md:w-72 md:translate-x-0' : 'md:w-20 md:translate-x-0'} fixed md:relative inset-y-0 left-0 w-72 ${isDark ? 'bg-white/5 border-white/10' : 'bg-white border-slate-200'} backdrop-blur-2xl border-r flex flex-col z-20 transition-all duration-300 pointer-events-auto`}>
        <div className={`hidden md:flex items-center ${isDesktopSidebarOpen ? 'justify-between px-8' : 'justify-center px-0'} py-6 mb-2`}>
          <div className={`flex items-center gap-3 font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
            <div className={`min-w-10 min-h-10 w-10 h-10 ${isDark ? 'bg-emerald-500/20' : 'bg-emerald-100'} rounded-xl flex items-center justify-center shadow-lg ${isDark ? 'shadow-emerald-500/10' : 'shadow-emerald-500/5'}`}>
              <Plane className={`w-6 h-6 ${isDark ? 'text-emerald-400' : 'text-emerald-600'} fill-emerald-500/20`} />
            </div>
            {isDesktopSidebarOpen && <span className="text-xl tracking-tight">TrekAI</span>}
          </div>
          {isDesktopSidebarOpen && (
            <button onClick={() => setIsDesktopSidebarOpen(false)} className={`p-1.5 rounded-lg ${isDark ? 'text-slate-400 hover:bg-white/10 hover:text-white' : 'text-slate-400 hover:bg-slate-100 hover:text-slate-800'}`}>
              <PanelLeftClose className="w-5 h-5" />
            </button>
          )}
        </div>
        
        {!isDesktopSidebarOpen && (
          <div className="hidden md:flex justify-center mb-6">
            <button onClick={() => setIsDesktopSidebarOpen(true)} className={`p-2 rounded-lg ${isDark ? 'text-slate-400 hover:bg-white/10 hover:text-white' : 'text-slate-400 hover:bg-slate-100 hover:text-slate-800'}`}>
              <PanelLeftOpen className="w-5 h-5" />
            </button>
          </div>
        )}
        
        <div className="flex-grow overflow-y-auto px-4 custom-scrollbar">
          <nav className="space-y-2 mb-6 mt-6 md:mt-0">
            <button 
              onClick={() => { setActiveTrip(null); setIsSidebarOpen(false); }}
              className={`w-full ${isDesktopSidebarOpen ? 'px-4 justify-start' : 'px-0 justify-center'} py-3 ${isDark ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20' : 'bg-emerald-50 border-emerald-100 text-emerald-700 hover:bg-emerald-100'} border font-medium rounded-xl transition-colors flex items-center gap-3`}
              title="Plan New Trip"
            >
              <FileEdit className="w-5 h-5" />
              {isDesktopSidebarOpen && <span>Plan New Trip</span>}
            </button>
          </nav>
          
          <div className={`mt-8 mb-4 ${isDesktopSidebarOpen ? 'px-4' : 'px-0 text-center'}`}>
            {isDesktopSidebarOpen ? (
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-widest">Saved Trips</h3>
            ) : (
              <Clock className="w-4 h-4 text-slate-500 mx-auto" />
            )}
          </div>
          
          {savedTrips.length === 0 && isDesktopSidebarOpen && (
            <div className="text-sm text-slate-500 px-4 py-2">No trips saved yet.</div>
          )}
          
          <div className="space-y-2">
            {savedTrips.map(trip => (
              <div 
                key={trip.id}
                className="relative group w-full"
              >
                <button
                  title={trip.destination}
                  onClick={() => { setActiveTrip(trip); setIsSidebarOpen(false); }}
                  className={`w-full ${isDesktopSidebarOpen ? 'px-4 text-left' : 'px-0 justify-center items-center'} py-2 rounded-lg text-sm transition-colors flex flex-col gap-1 border-l-2 ${
                    activeTrip?.id === trip.id 
                      ? isDark ? 'border-emerald-500 bg-white/5 text-white' : 'border-emerald-500 bg-emerald-50/50 text-slate-900' 
                      : isDark ? 'border-transparent text-slate-400 hover:text-white hover:bg-white/5' : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <div className={`flex w-full ${isDesktopSidebarOpen ? 'justify-between' : 'justify-center'} items-center`}>
                    {isDesktopSidebarOpen ? (
                      <span className={`truncate ${isDark ? 'group-hover:text-white' : 'group-hover:text-slate-900'} pr-6 font-medium`}>{trip.destination}</span>
                    ) : (
                      <span className="font-bold text-xs truncate max-w-[40px] opacity-70">
                        {trip.destination.substring(0, 3).toUpperCase()}
                      </span>
                    )}
                  </div>
                  {isDesktopSidebarOpen && <span className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>{trip.duration} Days</span>}
                </button>
                {isDesktopSidebarOpen && trip.id && (
                  <button
                    onClick={(e) => handleDeleteTrip(e, trip.id!)}
                    title="Delete Trip"
                    className={`absolute top-1/2 -translate-y-1/2 right-2 p-1.5 rounded-md opacity-0 group-hover:opacity-100 ${isDark ? 'text-slate-400 hover:text-red-400 hover:bg-red-500/10' : 'text-slate-400 hover:text-red-500 hover:bg-red-50'} transition-all`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
        
        {user && (
          <div className={`p-4 mt-auto mb-4 ${!isDesktopSidebarOpen && 'flex flex-col items-center'}`}>
             {isDesktopSidebarOpen && (
               <div className={`p-4 ${isDark ? 'bg-white/5 border-white/10' : 'bg-slate-50 border-slate-200'} rounded-2xl border mb-4`}>
                  <p className={`text-xs font-medium ${isDark ? 'text-emerald-400' : 'text-emerald-600'} mb-1`}>Account</p>
                  <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'} truncate`}>{user.email}</p>
               </div>
             )}
             
            <button 
              onClick={() => signOut(auth)}
              title="Sign Out"
              className={`w-full flex items-center ${isDesktopSidebarOpen ? 'justify-start px-4 gap-3' : 'justify-center px-0'} py-3 text-sm font-medium ${isDark ? 'text-slate-400 hover:bg-white/5 hover:text-white' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'} rounded-xl transition-colors`}
            >
              <LogOut className="w-5 h-5" />
              {isDesktopSidebarOpen && <span>Sign Out</span>}
            </button>
          </div>
        )}
      </div>
      )}

      {/* Main Content */}
      <div className="flex-grow overflow-y-auto relative z-10 transition-all duration-300">
        {/* Desktop Header */}
        <div className={`hidden md:flex absolute top-0 right-0 z-20 p-6`}>
           <button onClick={() => setIsDark(!isDark)} className={`p-2.5 rounded-full ${isDark ? 'bg-white/5 border-white/10 text-emerald-400 hover:bg-white/10' : 'bg-white border-slate-200 text-emerald-600 hover:bg-slate-50 shadow-sm'} border backdrop-blur-md transition-colors flex items-center gap-2`}>
             {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
             <span className="text-xs font-semibold pr-1 opacity-80">{isDark ? 'Light' : 'Dark'} Theme</span>
           </button>
        </div>

        <div className={`max-w-5xl mx-auto p-4 md:p-8 lg:p-12 ${!isDesktopSidebarOpen ? 'lg:pl-20' : ''}`}>
           {!activeTrip && (
             <div className="max-w-3xl mx-auto mt-4 md:mt-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
               <TripForm 
                 isLoading={isLoading} 
                 onSubmit={handleGenerateTrip} 
                 currentUser={user} 
               />
             </div>
           )}
           
           {activeTrip && (
             <TripResult 
               trip={activeTrip} 
               onSave={user ? saveCurrentTrip : undefined}
               isSaving={isSaving}
               isSaved={!!activeTrip.id}
               onMapExpand={() => {
                 setIsDesktopSidebarOpen(false);
                 setIsSidebarOpen(false);
               }}
             />
           )}
        </div>
      </div>
      
      {/* Overlay for mobile sidebar */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/20 z-0 md:hidden" 
          onClick={() => setIsSidebarOpen(false)}
        />
      )}
    </div>
  );
}

