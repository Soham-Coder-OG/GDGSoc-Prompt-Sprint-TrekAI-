export interface Hotel {
  name: string;
  description: string;
  estimatedCostPerNight: string;
}

export interface Activity {
  time: string;
  activity: string;
  locationName: string;
  costEstimate: string;
}

export interface ItineraryDay {
  day: number;
  title: string;
  activities: Activity[];
}

export interface BudgetBreakdown {
  accommodation: string;
  food: string;
  activities: string;
  transportation: string;
  totalEstimated: string;
}

export interface TripPlan {
  id?: string;
  userId: string;
  destination: string;
  budget: string;
  duration: number;
  preferences: string[];
  companions: string;
  hotels: Hotel[];
  itinerary: ItineraryDay[];
  budgetBreakdown: BudgetBreakdown;
  createdAt?: number;
}
