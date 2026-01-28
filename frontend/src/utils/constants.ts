export const API_ENDPOINTS = {
  TRIPS_GENERATE: '/trips/generate',
  TRIPS_GET: (tripId: string) => `/trips/${tripId}`,
  TRIPS_LIST: '/trips',
  TRIPS_DELETE: (tripId: string) => `/trips/${tripId}`,
  WEATHER: '/weather',
  RESTAURANTS: '/restaurants'
} as const;

export const STREAM_EVENTS = {
  THINKING_START: 'thinking_start',
  THINKING_CONTENT: 'thinking_content',
  THINKING_END: 'thinking_end',
  ITINERARY_START: 'itinerary_start',
  ITINERARY_CONTENT: 'itinerary_content',
  ITINERARY_END: 'itinerary_end',
  COMPLETE: 'complete',
  ERROR: 'error'
} as const;

export const TRANSPORTATION_LABELS: Record<string, string> = {
  walking: '步行',
  public_transit: '公共交通',
  driving: '自驾',
  mixed: '混合'
};

export const HOTEL_LABELS: Record<string, string> = {
  budget: '经济型',
  mid_range: '中档',
  luxury: '豪华',
  any: '任意'
};

export const TRAVEL_PREFERENCE_LABELS: Record<string, string> = {
  culture: '文化',
  nature: '自然',
  food: '美食',
  shopping: '购物',
  adventure: '冒险',
  relaxation: '休闲'
};

export const WEATHER_CONDITION_LABELS: Record<string, string> = {
  sunny: '晴朗',
  cloudy: '多云',
  rainy: '下雨',
  snowy: '下雪',
  stormy: '暴风雨',
  windy: '大风',
  foggy: '雾'
};

export const CUISINE_TYPE_LABELS: Record<string, string> = {
  chinese: '中餐',
  japanese: '日本料理',
  western: '西餐',
  italian: '意大利菜',
  french: '法国菜',
  thai: '泰国菜',
  indian: '印度菜',
  korean: '韩国料理',
  fast_food: '快餐',
  cafe: '咖啡厅',
  bar: '酒吧',
  other: '其他'
};

export const STORAGE_KEYS = {
  LAST_FORM_DATA: 'trip_planner_last_form',
  BOOKMARKED_RESTAURANTS: 'trip_planner_bookmarks',
  BOOKMARKED_ATTRACTIONS: 'trip_planner_attraction_bookmarks'
} as const;

export const APP_CONFIG = {
  STREAMING_BATCH_SIZE: 50,
  STREAMING_UPDATE_INTERVAL: 16,
  MAX_RECONNECT_ATTEMPTS: 3,
  RECONNECT_BASE_DELAY: 1000,
  FORM_DEBOUNCE_MS: 300
} as const;
