import React, { useState } from 'react';
import { TripPlan } from '../types';
import { MapPin, Clock, DollarSign, Bed, Calendar, Save, Check, Maximize2, X, Navigation, Plus, Calculator, Trash2 } from 'lucide-react';
import MapDisplay from './MapDisplay';

export default function TripResult({ 
  trip, 
  onSave, 
  isSaving,
  isSaved,
  onMapExpand
}: { 
  trip: TripPlan;
  onSave?: () => void;
  isSaving?: boolean;
  isSaved?: boolean;
  onMapExpand?: () => void;
}) {
  const [selectedActivity, setSelectedActivity] = useState<string | null>(null);
  const [isMapExpanded, setIsMapExpanded] = useState(false);
  
  const [customBudgets, setCustomBudgets] = useState<{topic: string, cost: number}[]>([]);
  const [isAddingBudget, setIsAddingBudget] = useState(false);
  const [newTopic, setNewTopic] = useState("");
  const [newCost, setNewCost] = useState("");
  const [calculatedTotal, setCalculatedTotal] = useState<string | null>(null);

  const mapQuery = selectedActivity 
    ? `${selectedActivity} ${trip.destination}` 
    : `${trip.destination} tourist attractions`;

  const parseAmount = (amountStr: string) => {
    const match = amountStr.match(/[\d,]+/);
    if (!match) return 0;
    return parseInt(match[0].replace(/,/g, ''), 10);
  };

  const handleAddCustomBudget = () => {
    if (newTopic.trim() && newCost.trim()) {
      const costVal = parseInt(newCost, 10) || 0;
      setCustomBudgets([...customBudgets, { topic: newTopic, cost: costVal }]);
      setNewTopic("");
      setNewCost("");
      setIsAddingBudget(false);
    }
  };

  const handleCalculateBudget = () => {
    const baseTotal = parseAmount(trip.budgetBreakdown.totalEstimated);
    const customTotal = customBudgets.reduce((acc, curr) => acc + curr.cost, 0);
    setCalculatedTotal(`₹ ${(baseTotal + customTotal).toLocaleString('en-IN')}`);
  };

  const handleDeleteCustomBudget = (idxToDelete: number) => {
    const updated = customBudgets.filter((_, i) => i !== idxToDelete);
    setCustomBudgets(updated);
    if (calculatedTotal) {
      const baseTotal = parseAmount(trip.budgetBreakdown.totalEstimated);
      const customTotal = updated.reduce((acc, curr) => acc + curr.cost, 0);
      setCalculatedTotal(`₹ ${(baseTotal + customTotal).toLocaleString('en-IN')}`);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Header card */}
      <div className="border-b dark:border-white/5 border-slate-200 flex flex-col md:flex-row items-start md:items-center justify-between backdrop-blur-md dark:bg-white/5 bg-white shadow-sm rounded-2xl mb-8 p-6 md:h-20 transition-all duration-300">
        <div className="flex flex-wrap items-center gap-6">
          <h1 className="text-2xl font-bold dark:text-white text-slate-800 transition-colors">{trip.destination}</h1>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2 dark:bg-white/5 bg-slate-100 px-3 py-1.5 rounded-full border dark:border-white/10 border-slate-200 text-xs font-medium dark:text-slate-200 text-slate-700 transition-colors">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span> {trip.duration} Days
            </div>
            <div className="flex items-center gap-2 dark:bg-white/5 bg-slate-100 px-3 py-1.5 rounded-full border dark:border-white/10 border-slate-200 text-xs font-medium dark:text-emerald-300 text-emerald-600 transition-colors">
              {trip.budget}
            </div>
            <div className="flex items-center gap-2 dark:bg-white/5 bg-slate-100 px-3 py-1.5 rounded-full border dark:border-white/10 border-slate-200 text-xs font-medium dark:text-slate-300 text-slate-600 transition-colors">
              {trip.companions}
            </div>
          </div>
        </div>
        
        {onSave && (
          <button
            onClick={onSave}
            disabled={isSaving || isSaved}
            className={`flex items-center gap-2 px-4 py-2 mt-4 md:mt-0 text-sm font-semibold rounded-lg transition-colors ${
              isSaved 
                ? 'dark:bg-emerald-500/20 bg-emerald-100 dark:text-emerald-400 text-emerald-700 border dark:border-emerald-500/30 border-emerald-200 cursor-default' 
                : 'dark:bg-white bg-slate-900 dark:text-slate-950 text-white dark:hover:bg-slate-200 hover:bg-slate-800 disabled:opacity-70 disabled:cursor-not-allowed'
            }`}
          >
            {isSaved ? (
              <><Check className="w-4 h-4" /> Saved to Library</>
            ) : isSaving ? (
              <div className="w-4 h-4 border-2 border-slate-400 border-t-slate-900 rounded-full animate-spin" />
            ) : (
              <><Save className="w-4 h-4" /> Save Plan</>
            )}
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Itinerary */}
          <div className="dark:bg-white/5 bg-white border dark:border-white/10 border-slate-200 shadow-sm rounded-2xl p-6 backdrop-blur-sm transition-colors duration-300">
             <h2 className="text-lg font-semibold flex flex-wrap items-center gap-2 mb-6 dark:text-white text-slate-800">
                <Calendar className="w-5 h-5 dark:text-emerald-400 text-emerald-600" />
                Itinerary Overview
                <span className="text-xs font-normal dark:text-slate-400 text-slate-500 md:ml-1">(click the timeline below to interact with map)</span>
             </h2>
             
             <div className="space-y-6">
               {trip.itinerary.map((day) => (
                 <div key={day.day} className="dark:bg-white/5 bg-slate-50 border dark:border-white/10 border-slate-200 rounded-2xl p-5 backdrop-blur-sm flex flex-col transition-colors duration-300">
                    <span className="text-xs font-bold dark:text-emerald-400 text-emerald-600 uppercase tracking-widest mb-1">Day {day.day.toString().padStart(2, '0')}</span>
                    <h3 className="font-bold dark:text-white text-slate-800 mb-4">{day.title}</h3>
                    
                    <ul className="space-y-4">
                      {day.activities.map((activity, i) => {
                        const isSelected = selectedActivity === activity.locationName;
                        return (
                          <li 
                            key={i} 
                            onClick={() => setSelectedActivity(activity.locationName)}
                            className={`flex gap-3 p-3 -mx-3 rounded-xl cursor-pointer transition-all duration-300 group/activity ${isSelected ? 'dark:bg-emerald-500/10 bg-emerald-50' : 'hover:dark:bg-white/5 hover:bg-slate-50'}`}
                          >
                            <div className={`text-[10px] w-12 h-5 flex items-center justify-center rounded flex-shrink-0 transition-colors ${isSelected ? 'bg-emerald-500 text-white' : 'bg-slate-800 text-slate-300'}`}>
                              {activity.time}
                            </div>
                            <div className="text-sm flex-1">
                               <div className="flex justify-between items-start">
                                 <p className={`font-semibold transition-colors ${isSelected ? 'dark:text-emerald-400 text-emerald-700' : 'dark:text-white text-slate-800'}`}>
                                   {activity.activity}
                                 </p>
                                 <Navigation className={`w-3 h-3 transition-opacity ${isSelected ? 'opacity-100 dark:text-emerald-400 text-emerald-600' : 'opacity-0 group-hover/activity:opacity-50 dark:text-slate-400 text-slate-400'}`} />
                               </div>
                               <div className="flex items-center gap-2 mt-1 text-xs dark:text-slate-500 text-slate-500 flex-wrap">
                                 <span>{activity.locationName}</span>
                                 <span className="w-1 h-1 bg-slate-600 rounded-full"></span>
                                 <span className="font-mono text-[10px] dark:text-emerald-400 text-emerald-600">{activity.costEstimate}</span>
                               </div>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                 </div>
               ))}
             </div>
          </div>
        </div>

        <div className="space-y-8">
          {/* Map Display */}
          <div className="dark:bg-slate-900 bg-slate-100 rounded-2xl border dark:border-white/10 border-slate-200 overflow-hidden h-64 relative flex flex-col transition-colors duration-300 group/map">
             <div className="absolute inset-0 dark:bg-[radial-gradient(#ffffff0a_1px,transparent_1px)] bg-[radial-gradient(#0000000a_1px,transparent_1px)] [background-size:16px_16px]"></div>
             <div className="relative z-10 w-full h-full">
               <MapDisplay searchQuery={mapQuery} />
             </div>
             <button 
               onClick={() => {
                 setIsMapExpanded(true);
                 onMapExpand?.();
               }}
               title="Expand Map"
               className="absolute top-3 right-3 z-20 bg-white/90 dark:bg-slate-900/90 p-2.5 rounded-lg shadow-md border border-slate-200 dark:border-white/10 opacity-0 group-hover/map:opacity-100 transition-all duration-300 flex items-center justify-center text-slate-800 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800 hover:scale-105"
             >
                <Maximize2 className="w-4 h-4" />
             </button>
             {selectedActivity && (
               <div className="absolute bottom-3 left-3 z-20 dark:bg-slate-900/90 bg-white/90 backdrop-blur border dark:border-white/10 border-slate-200 rounded-lg py-1.5 px-3 shadow-md max-w-[80%] flex items-center gap-2 pointer-events-none">
                 <MapPin className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                 <p className="text-xs font-medium dark:text-white text-slate-800 truncate">{selectedActivity}</p>
               </div>
             )}
          </div>

          {/* Breakdown */}
          <div className="dark:bg-white/5 bg-white backdrop-blur-xl shadow-sm rounded-3xl border dark:border-white/10 border-slate-200 p-8 transition-colors duration-300">
            <h3 className="text-base font-bold mb-6 dark:text-white text-slate-800 flex items-center gap-2"><DollarSign className="w-5 h-5 text-emerald-500" /> Budget Breakdown</h3>
            <div className="flex flex-col gap-5 mb-8">
               <div className="flex flex-col gap-1 sm:flex-row sm:justify-between sm:items-start sm:gap-8 text-sm pb-3 border-b dark:border-white/5 border-slate-100">
                 <span className="dark:text-slate-400 text-slate-600 font-medium whitespace-nowrap">Accommodation</span>
                 <span className="dark:text-white text-slate-800 font-semibold sm:text-right leading-relaxed">{trip.budgetBreakdown.accommodation}</span>
               </div>
               <div className="flex flex-col gap-1 sm:flex-row sm:justify-between sm:items-start sm:gap-8 text-sm pb-3 border-b dark:border-white/5 border-slate-100">
                 <span className="dark:text-slate-400 text-slate-600 font-medium whitespace-nowrap">Food & Dining</span>
                 <span className="dark:text-white text-slate-800 font-semibold sm:text-right leading-relaxed">{trip.budgetBreakdown.food}</span>
               </div>
               <div className="flex flex-col gap-1 sm:flex-row sm:justify-between sm:items-start sm:gap-8 text-sm pb-3 border-b dark:border-white/5 border-slate-100">
                 <span className="dark:text-slate-400 text-slate-600 font-medium whitespace-nowrap">Activities</span>
                 <span className="dark:text-white text-slate-800 font-semibold sm:text-right leading-relaxed">{trip.budgetBreakdown.activities}</span>
               </div>
               <div className="flex flex-col gap-1 sm:flex-row sm:justify-between sm:items-start sm:gap-8 text-sm pb-3 border-b dark:border-white/5 border-slate-100">
                 <span className="dark:text-slate-400 text-slate-600 font-medium whitespace-nowrap">Transportation</span>
                 <span className="dark:text-white text-slate-800 font-semibold sm:text-right leading-relaxed">{trip.budgetBreakdown.transportation}</span>
               </div>
               
               {customBudgets.length > 0 && <div className="mt-2 mb-1"><span className="text-xs font-bold text-emerald-500 uppercase tracking-widest">Custom Expenses</span></div>}
               {customBudgets.map((item, idx) => (
                 <div key={idx} className="flex flex-col gap-1 sm:flex-row sm:justify-between sm:items-center sm:gap-8 text-sm pb-3 border-b dark:border-white/5 border-slate-100 animate-in slide-in-from-left-2">
                   <div className="flex items-center gap-2">
                     <button 
                       onClick={() => handleDeleteCustomBudget(idx)}
                       className="p-1 rounded-md text-slate-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-500/10 dark:hover:text-red-400 transition-colors"
                       title="Delete expense"
                     >
                       <Trash2 className="w-3.5 h-3.5" />
                     </button>
                     <span className="dark:text-emerald-300 text-emerald-600 font-medium whitespace-nowrap">{item.topic}</span>
                   </div>
                   <span className="dark:text-white text-slate-800 font-semibold sm:text-right">₹ {item.cost.toLocaleString('en-IN')}</span>
                 </div>
               ))}
            </div>

            {!isAddingBudget ? (
               <button onClick={() => setIsAddingBudget(true)} className="text-xs text-emerald-500 font-semibold mb-6 flex items-center gap-1 hover:text-emerald-400 dark:hover:text-emerald-300 transition-colors">
                 <Plus className="w-4 h-4" /> Add custom expense
               </button>
            ) : (
               <div className="flex flex-col gap-3 mb-6 p-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-200 dark:border-white/10 animate-in fade-in zoom-in-95">
                  <input type="text" placeholder="Expense description..." value={newTopic} onChange={e=>setNewTopic(e.target.value)} className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 dark:text-white transition-colors" />
                  <input type="number" placeholder="Amount (₹)" value={newCost} onChange={e=>setNewCost(e.target.value)} className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 dark:text-white transition-colors" />
                  <div className="flex gap-2 mt-1">
                     <button onClick={handleAddCustomBudget} className="flex-1 bg-emerald-500 text-white text-xs font-bold py-2 rounded-lg hover:bg-emerald-600 transition-colors">Add</button>
                     <button onClick={() => setIsAddingBudget(false)} className="px-4 bg-slate-200 dark:bg-white/10 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-lg hover:bg-slate-300 dark:hover:bg-white/20 transition-colors">Cancel</button>
                  </div>
               </div>
            )}

            <div className="pt-5 border-t dark:border-white/10 border-slate-100 flex flex-col transition-colors">
              <div className="flex justify-between items-center text-sm">
                <span className="font-semibold dark:text-slate-300 text-slate-700">{calculatedTotal ? 'Original AI Estimate' : 'Total Estimated'}</span>
                <span className={`font-bold ${calculatedTotal ? 'dark:text-slate-500 text-slate-400 line-through text-xs' : 'text-lg dark:text-emerald-400 text-emerald-600'}`}>{trip.budgetBreakdown.totalEstimated}</span>
              </div>

              {calculatedTotal && (
                <div className="flex justify-between items-center pt-3 animate-in fade-in">
                   <span className="text-base font-bold dark:text-white text-slate-800">Latest Total</span>
                   <span className="text-xl font-bold dark:text-emerald-400 text-emerald-600">{calculatedTotal}</span>
                </div>
              )}
              
              <button 
                onClick={handleCalculateBudget} 
                className={`w-full text-sm font-bold py-3 rounded-xl mt-5 transition-colors flex justify-center items-center gap-2 ${customBudgets.length > 0 ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200' : 'bg-slate-100 dark:bg-white/5 text-slate-400 dark:text-slate-500/50 cursor-not-allowed border dark:border-white/5 border-slate-200'}`}
              >
                 <Calculator className="w-4 h-4" /> Calculate Latest Budget
              </button>
            </div>
          </div>

          {/* Hotels */}
          <div className="flex flex-col gap-4">
             <h3 className="text-base font-bold dark:text-white text-slate-800 transition-colors flex items-center gap-2 mb-1"><Bed className="w-5 h-5 text-emerald-500" /> Top Hotel Matches</h3>
             {trip.hotels.map((hotel, i) => (
                <div key={i} className="flex flex-col gap-3 p-6 dark:bg-white/5 bg-white shadow-sm rounded-2xl border dark:border-white/10 border-slate-200 transition-colors duration-300">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <p className="text-base font-bold dark:text-white text-slate-800 transition-colors">{hotel.name}</p>
                      <p className="text-xs dark:text-emerald-400 text-emerald-600 font-mono font-medium transition-colors mt-1">{hotel.estimatedCostPerNight}/nt</p>
                    </div>
                  </div>
                  <p className="text-sm dark:text-slate-400 text-slate-600 leading-relaxed transition-colors mt-1">{hotel.description}</p>
                </div>
             ))}
          </div>

        </div>
      </div>
      
      {/* Fullscreen Map Overlay */}
      {isMapExpanded && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8 bg-slate-900/80 backdrop-blur-sm animate-in fade-in duration-300">
           <div className="bg-white dark:bg-[#020617] w-full max-w-6xl h-full max-h-[85vh] rounded-3xl shadow-2xl border border-slate-200 dark:border-white/10 flex flex-col overflow-hidden relative transition-colors duration-300">
              <div className="absolute top-4 right-4 z-20 flex gap-2">
                 <button 
                   onClick={() => setIsMapExpanded(false)} 
                   className="bg-white/90 dark:bg-slate-900/90 p-3 rounded-full shadow-lg border border-slate-200 dark:border-white/10 text-slate-800 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors backdrop-blur"
                 >
                    <X className="w-5 h-5" />
                 </button>
              </div>
              
              <div className="absolute top-4 left-4 z-20 bg-white/90 dark:bg-slate-900/90 py-2 px-4 rounded-xl shadow-lg border border-slate-200 dark:border-white/10 backdrop-blur flex items-center gap-3">
                 <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                   <MapPin className="w-4 h-4 text-emerald-500" />
                 </div>
                 <div>
                   <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-500 mb-0.5">Map View</p>
                   <p className="text-sm font-semibold dark:text-white text-slate-800">{selectedActivity || trip.destination}</p>
                 </div>
              </div>

              <div className="w-full h-full relative">
                 <MapDisplay searchQuery={mapQuery} />
              </div>
           </div>
        </div>
      )}
    </div>
  );
}
