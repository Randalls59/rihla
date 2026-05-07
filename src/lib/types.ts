export interface TripBrief {
  origin: string;
  destination: string;
  departureDate: string;
  returnDate: string;
  travelers: number;
  budgetTotal: number;
  budgetFlight?: number;
  budgetHotel?: number;
  budgetCar?: boolean;
  vibes: string[];
  includesFlight: boolean;
  includesHotel: boolean;
  includesCar: boolean;
  nights: number;
}

export interface RoutePin {
  label: string;
  lat: number;
  lng: number;
  type: "origin" | "destination" | "stop";
}

export interface FlightOption {
  id: string;
  airline: string;
  airlineLogo: string;
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  stops: number;
  stopInfo?: string;
  price: number;
  cabin: string;
  aiReason: string;
  deeplink: string;
}

export interface HotelOption {
  id: string;
  name: string;
  image: string;
  location: string;
  neighborhood: string;
  pricePerNight: number;
  totalPrice: number;
  nights: number;
  stars: number;
  rating: number;
  reviewCount: number;
  amenities: string[];
  aiReason: string;
  deeplink: string;
}

export interface CarOption {
  id: string;
  provider: string;
  carType: string;
  carModel: string;
  image: string;
  pricePerDay: number;
  totalPrice: number;
  days: number;
  pickupLocation: string;
  pickupTime: string;
  features: string[];
  aiReason: string;
  deeplink: string;
}

export interface DayPlan {
  day: number;
  date: string;
  label: string;
  summary: string;
  icon: string;
}

export interface TripPlan {
  id: string;
  totalCost: number;
  savings: number;
  fit: "budget" | "balanced" | "luxury";
  fitLabel: string;
  aiSummary: string;
  flight: FlightOption;
  hotel: HotelOption;
  car?: CarOption;
  driver?: DriverOption;
  activities: Activity[];
  itinerary: DayPlan[];
  routePins: RoutePin[];
  destinationImage: string;
}

export type AppScreen = "landing" | "results";
export interface Activity {
  id: string;
  name: string;
  category: string;
  categoryIcon: string;
  price: number;
  duration: string;
  rating: number;
  reviewCount: number;
  image: string;
  neighborhood: string;
  aiReason: string;
  deeplink: string;
}

export interface DriverOption {
  id: string;
  provider: string;
  vehicleType: string;
  pricePerHour: number;
  pricePerDay: number;
  languages: string[];
  features: string[];
  aiReason: string;
  deeplink: string;
}

export type RefineTrigger =
  | "cheaper"
  | "luxury"
  | "shorter_flight"
  | "better_hotel"
  | "remove_car"
  | "add_activities";

/** Structured intent extracted from the user's free-text trip brief */
export interface TripIntent {
  origin: string | null;
  destination: string | null;
  departureDate: string | null;
  returnDate: string | null;
  nights: number | null;
  travelers: number;
  budgetTotal: number | null;
  budgetFlight: number | null;
  budgetHotel: number | null;
  includesFlight: boolean;
  includesHotel: boolean;
  includesCar: boolean;
  vibes: string[];
  flexibleDates: boolean;
  missingFields: string[];
  rawMessage: string;
}
