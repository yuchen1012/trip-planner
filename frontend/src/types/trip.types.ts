export enum TransportationPreference {
  WALKING = 'walking',
  PUBLIC_TRANSIT = 'public_transit',
  DRIVING = 'driving',
  MIXED = 'mixed'
}

export enum HotelPreference {
  BUDGET = 'budget',
  MID_RANGE = 'mid_range',
  LUXURY = 'luxury',
  ANY = 'any'
}

export type TravelPreferenceTag = 
  | 'culture'
  | 'nature'
  | 'food'
  | 'shopping'
  | 'adventure'
  | 'relaxation';

export interface TripRequest {
  city: string;
  startDate: string;
  endDate: string;
  duration: number;
  transportation: TransportationPreference;
  hotel: HotelPreference;
  preferences: TravelPreferenceTag[];
  notes?: string;
}

export interface TripFormData extends TripRequest {
  validationStatus: 'valid' | 'invalid' | 'pending';
  fieldErrors: Partial<Record<keyof TripRequest, string>>;
  isSubmitting: boolean;
}

export interface TravelPlan {
  id: string;
  request: TripRequest;
  summary: string;
  days: DayPlan[];
  createdAt: string;
  updatedAt: string;
}

export interface DayPlan {
  dayNumber: number;
  date: string;
  theme: string;
  activities: Activity[];
  weather: WeatherInfo;
  restaurants: RestaurantRecommendation[];
  transportationOptions: TransportationOption[];
}

export enum ActivityType {
  SIGHTSEEING = 'sightseeing',
  DINING = 'dining',
  TRANSPORT = 'transport',
  FREE_TIME = 'free_time',
  CHECK_IN = 'check_in'
}

export interface Activity {
  id: string;
  name: string;
  description: string;
  duration: number;
  timeSlot: string;
  type: ActivityType;
  location: GeoLocation;
  notes?: string;
  relatedRestaurant?: RestaurantRecommendation;
}

export interface GeoLocation {
  latitude: number;
  longitude: number;
}

export enum WeatherCondition {
  SUNNY = 'sunny',
  CLOUDY = 'cloudy',
  RAINY = 'rainy',
  SNOWY = 'snowy',
  STORMY = 'stormy',
  WINDY = 'windy',
  FOGGY = 'foggy'
}

export enum WeatherAlertLevel {
  NONE = 'none',
  MINOR = 'minor',
  MODERATE = 'moderate',
  SEVERE = 'severe'
}

export interface WeatherInfo {
  date: string;
  temperatureHigh: number;
  temperatureLow: number;
  condition: WeatherCondition;
  precipitationProbability: number;
  windSpeed: number;
  humidity: number;
  alertLevel: WeatherAlertLevel;
  alertMessage?: string;
}

export type CuisineType = 
  | 'chinese'
  | 'japanese'
  | 'western'
  | 'italian'
  | 'french'
  | 'thai'
  | 'indian'
  | 'korean'
  | 'fast_food'
  | 'cafe'
  | 'bar'
  | 'other';

export enum PriceLevel {
  ECONOMY = 1,
  MODERATE = 2,
  EXPENSIVE = 3,
  LUXURY = 4
}

export interface RestaurantRecommendation {
  id: string;
  name: string;
  cuisineType: CuisineType;
  priceLevel: PriceLevel;
  rating: number;
  reviewCount: number;
  distance: number;
  address: string;
  description: string;
  openingHours?: string;
  popularDishes?: string[];
  imageUrl?: string;
  isBookmarked: boolean;
  nearbyActivityId?: string;
}

export enum TransportMode {
  WALKING = 'walking',
  BUS = 'bus',
  SUBWAY = 'subway',
  TAXI = 'taxi',
  DRIVE = 'drive',
  BIKE = 'bike'
}

export interface TransportationOption {
  id: string;
  from: GeoLocation;
  to: GeoLocation;
  mode: TransportMode;
  estimatedDuration: number;
  estimatedCost: number;
  currency: string;
  distance: number;
  routeDescription: string;
  transferCount?: number;
  detailUrl?: string;
}
