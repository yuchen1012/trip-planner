export interface Restaurant {
  id: string;
  name: string;
  address: string;
  phone?: string;
  location: {
    lat: number;
    lng: number;
  };
  category: RestaurantCategory;
  priceLevel: PriceLevel;
  rating: number;
  reviewCount: number;
  features: string[];
  openingHours?: OpeningHours[];
  photos?: string[];
  description?: string;
  distance?: number;
}

export type RestaurantCategory =
  | '中餐'
  | '西餐'
  | '日料'
  | '韩餐'
  | '东南亚菜'
  | '快餐'
  | '咖啡厅'
  | '酒吧'
  | '甜品'
  | '小吃'
  | '其他';

export type PriceLevel = 1 | 2 | 3 | 4 | 5;

export interface OpeningHours {
  day: number;
  open: string;
  close: string;
}

export interface RestaurantFilter {
  category?: RestaurantCategory;
  priceMin?: PriceLevel;
  priceMax?: PriceLevel;
  ratingMin?: number;
  radius?: number;
  features?: string[];
  openNow?: boolean;
  sortBy?: 'rating' | 'distance' | 'price' | 'reviewCount';
}

export interface RestaurantSearchParams {
  keywords: string;
  location: [number, number];
  radius?: number;
  filter?: RestaurantFilter;
  page?: number;
  pageSize?: number;
}

export interface RestaurantDetailParams {
  id: string;
  extensions?: string[];
}

export interface NearbyRestaurantParams {
  location: [number, number];
  radius?: number;
  category?: RestaurantCategory;
  limit?: number;
}

export interface RestaurantReview {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  rating: number;
  content: string;
  photos?: string[];
  createTime: string;
  usefulCount: number;
}

export interface RestaurantState {
  restaurants: Restaurant[];
  selectedRestaurant: Restaurant | null;
  reviews: RestaurantReview[];
  isLoading: boolean;
  error: string | null;
  filter: RestaurantFilter;
  pagination: {
    page: number;
    pageSize: number;
    total: number;
  };
}

export interface RestaurantCardProps {
  restaurant: Restaurant;
  compact?: boolean;
  showDistance?: boolean;
  onSelect?: (restaurant: Restaurant) => void;
  onViewOnMap?: (restaurant: Restaurant) => void;
  onCall?: (restaurant: Restaurant) => void;
}

export interface RestaurantListProps {
  restaurants: Restaurant[];
  loading?: boolean;
  filter?: RestaurantFilter;
  onLoadMore?: () => void;
  onSelect?: (restaurant: Restaurant) => void;
  onFilterChange?: (filter: RestaurantFilter) => void;
}
