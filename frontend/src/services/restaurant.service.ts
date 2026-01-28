import axios from 'axios';
import type {
  Restaurant,
  RestaurantSearchParams,
  RestaurantDetailParams,
  NearbyRestaurantParams,
  RestaurantFilter,
  RestaurantReview
} from '../types/restaurant.types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

const restaurantApi = axios.create({
  baseURL: `${API_BASE_URL}/restaurants`,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
});

restaurantApi.interceptors.response.use(
  (response) => response.data,
  (error) => {
    console.error('Restaurant API Error:', error);
    throw new Error(error.response?.data?.message || '餐厅服务请求失败');
  }
);

export const restaurantService = {
  async search(params: RestaurantSearchParams): Promise<{
    restaurants: Restaurant[];
    total: number;
    page: number;
    pageSize: number;
  }> {
    const response = await restaurantApi.post('/search', params);
    return response;
  },

  async getDetail(params: RestaurantDetailParams): Promise<Restaurant> {
    const response = await restaurantApi.get(`/${params.id}`, {
      params: { extensions: params.extensions?.join(',') }
    });
    return response;
  },

  async getNearby(params: NearbyRestaurantParams): Promise<Restaurant[]> {
    const response = await restaurantApi.get('/nearby', {
      params: {
        lat: params.location[1],
        lng: params.location[0],
        radius: params.radius || 1000,
        category: params.category,
        limit: params.limit || 20
      }
    });
    return response;
  },

  async getReviews(restaurantId: string, page: number = 1, pageSize: number = 10): Promise<{
    reviews: RestaurantReview[];
    total: number;
  }> {
    const response = await restaurantApi.get(`/${restaurantId}/reviews`, {
      params: { page, pageSize }
    });
    return response;
  },

  async getCategories(): Promise<Array<{ value: string; label: string; icon: string }>> {
    const response = await restaurantApi.get('/categories');
    return response;
  }
};

export function filterRestaurants(
  restaurants: Restaurant[],
  filter: RestaurantFilter
): Restaurant[] {
  return restaurants.filter((restaurant) => {
    if (filter.category && restaurant.category !== filter.category) {
      return false;
    }
    if (filter.priceMin && restaurant.priceLevel < filter.priceMin) {
      return false;
    }
    if (filter.priceMax && restaurant.priceLevel > filter.priceMax) {
      return false;
    }
    if (filter.ratingMin && restaurant.rating < filter.ratingMin) {
      return false;
    }
    if (filter.features && filter.features.length > 0) {
      const hasAllFeatures = filter.features.every((feature) =>
        restaurant.features.includes(feature)
      );
      if (!hasAllFeatures) {
        return false;
      }
    }
    if (filter.openNow && restaurant.openingHours) {
      const now = new Date();
      const dayOfWeek = now.getDay();
      const currentTime = now.toTimeString().slice(0, 5);
      const todayHours = restaurant.openingHours.find((h) => h.day === dayOfWeek);
      if (todayHours) {
        if (currentTime < todayHours.open || currentTime > todayHours.close) {
          return false;
        }
      }
    }
    return true;
  });
}

export function sortRestaurants(
  restaurants: Restaurant[],
  sortBy: RestaurantFilter['sortBy']
): Restaurant[] {
  const sorted = [...restaurants];
  switch (sortBy) {
    case 'rating':
      return sorted.sort((a, b) => b.rating - a.rating);
    case 'distance':
      return sorted.sort((a, b) => (a.distance || Infinity) - (b.distance || Infinity));
    case 'price':
      return sorted.sort((a, b) => a.priceLevel - b.priceLevel);
    case 'reviewCount':
      return sorted.sort((a, b) => b.reviewCount - a.reviewCount);
    default:
      return sorted;
  }
}

export function getPriceLabel(priceLevel: number): string {
  return '¥'.repeat(priceLevel);
}

export function getCategoryIcon(category: string): string {
  const iconMap: Record<string, string> = {
    中餐: '🥢',
    西餐: '🍴',
    日料: '🍣',
    韩餐: '🍲',
    东南亚菜: '🍜',
    快餐: '🍔',
    咖啡厅: '☕',
    酒吧: '🍺',
    甜品: '🍰',
    小吃: '🍡',
    其他: '🍽️'
  };
  return iconMap[category] || '🍽️';
}

export function formatDistance(meters: number | undefined): string {
  if (!meters) return '未知';
  if (meters < 1000) {
    return `${Math.round(meters)}m`;
  }
  return `${(meters / 1000).toFixed(1)}km`;
}

export function formatRating(rating: number): string {
  return rating.toFixed(1);
}

export default restaurantService;
