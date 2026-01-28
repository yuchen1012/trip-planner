# 前端数据模型

**分支**：`001-ai-travel-streaming` | **日期**：2026-01-28

**输入**：基于 Vue 3 + TypeScript + Ant Design Vue + 高德地图的前端数据模型设计。

## 概述

本数据模型定义了旅行规划前端应用的所有核心数据类型，包括用户表单输入、旅行计划结果、每日行程详情、地图标记、天气信息和餐饮推荐等。模型设计遵循 TypeScript 最佳实践，提供完整的类型定义以支持编译时类型检查和 IDE 智能提示。

所有类型定义存储在 `src/types/` 目录下，按功能模块组织。核心类型从 `trip.types.ts` 导出，API 响应类型从 `api.types.ts` 导出，地图相关类型从 `map.types.ts` 导出。类型文件之间通过显式的导入语句建立依赖关系，避免循环依赖。

## 核心类型定义

### 行程请求类型

```typescript
// src/types/trip.types.ts

/**
 * 交通方式偏好枚举
 */
export enum TransportationPreference {
  WALKING = 'walking',
  PUBLIC_TRANSIT = 'public_transit',
  DRIVING = 'driving',
  MIXED = 'mixed'
}

/**
 * 酒店类型偏好枚举
 */
export enum HotelPreference {
  BUDGET = 'budget',
  MID_RANGE = 'mid_range',
  LUXURY = 'luxury',
  ANY = 'any'
}

/**
 * 旅行偏好标签类型
 */
export type TravelPreferenceTag = 
  | 'culture'
  | 'nature'
  | 'food'
  | 'shopping'
  | 'adventure'
  | 'relaxation';

/**
 * 用户行程请求数据
 */
export interface TripRequest {
  /** 目的地城市 */
  city: string;
  /** 旅行开始日期，ISO 8601 格式 */
  startDate: string;
  /** 旅行结束日期，ISO 8601 格式 */
  endDate: string;
  /** 旅行天数，自动计算或手动指定 */
  duration: number;
  /** 交通方式偏好 */
  transportation: TransportationPreference;
  /** 酒店类型偏好 */
  hotel: HotelPreference;
  /** 旅行偏好标签数组 */
  preferences: TravelPreferenceTag[];
  /** 额外备注信息 */
  notes?: string;
}

/**
 * 行程请求表单数据（包含 UI 状态）
 */
export interface TripFormData extends TripRequest {
  /** 表单验证状态 */
  validationStatus: 'valid' | 'invalid' | 'pending';
  /** 每个字段的验证错误信息 */
  fieldErrors: Partial<Record<keyof TripRequest, string>>;
  /** 表单是否正在提交 */
  isSubmitting: boolean;
}
```

### 旅行计划类型

```typescript
/**
 * 旅行计划完整数据
 */
export interface TravelPlan {
  /** 计划唯一标识符 */
  id: string;
  /** 原始请求引用 */
  request: TripRequest;
  /** 总体摘要描述 */
  summary: string;
  /** 每日行程数组 */
  days: DayPlan[];
  /** 创建时间戳 */
  createdAt: string;
  /** 最后更新时间戳 */
  updatedAt: string;
}

/**
 * 单日行程计划
 */
export interface DayPlan {
  /** 天数序号，从 1 开始 */
  dayNumber: number;
  /** 日期，ISO 8601 格式 */
  date: string;
  /** 当天主题描述 */
  theme: string;
  /** 活动/景点列表 */
  activities: Activity[];
  /** 天气信息 */
  weather: WeatherInfo;
  /** 餐饮推荐列表 */
  restaurants: RestaurantRecommendation[];
  /** 当日交通选项数组 */
  transportationOptions: TransportationOption[];
}

/**
 * 活动/景点类型
 */
export enum ActivityType {
  SIGHTSEEING = 'sightseeing',
  DINING = 'dining',
  TRANSPORT = 'transport',
  FREE_TIME = 'free_time',
  CHECK_IN = 'check_in'
}

/**
 * 活动/景点信息
 */
export interface Activity {
  /** 活动唯一标识符 */
  id: string;
  /** 活动名称 */
  name: string;
  /** 活动描述 */
  description: string;
  /** 预计时长（分钟） */
  duration: number;
  /** 时间段，如 '09:00-10:30' */
  timeSlot: string;
  /** 活动类型 */
  type: ActivityType;
  /** 位置坐标 */
  location: GeoLocation;
  /** 备注信息 */
  notes?: string;
  /** 关联餐厅（餐饮活动） */
  relatedRestaurant?: RestaurantRecommendation;
}
```

### 地理位置类型

```typescript
// src/types/map.types.ts

/**
 * 地理位置坐标
 */
export interface GeoLocation {
  /** 纬度 */
  latitude: number;
  /** 经度 */
  longitude: number;
}

/**
 * 地图标记类型枚举
 */
export enum MarkerType {
  ATTRACTION = 'attraction',
  RESTAURANT = 'restaurant',
  HOTEL = 'hotel',
  TRANSPORT = 'transport',
  START = 'start',
  END = 'end'
}

/**
 * 地图标记信息
 */
export interface MapMarker {
  /** 标记唯一标识符 */
  id: string;
  /** 标记标题 */
  title: string;
  /** 标记位置 */
  position: GeoLocation;
  /** 标记类型 */
  type: MarkerType;
  /** 自定义图标 URL（可选） */
  iconUrl?: string;
  /** 点击后显示的信息内容 */
  infoContent: string;
  /** 关联的实体数据（活动、餐厅等） */
  relatedEntity?: {
    entityType: 'activity' | 'restaurant' | 'hotel';
    entityId: string;
  };
}

/**
 * 路线信息
 */
export interface RouteInfo {
  /** 路线唯一标识符 */
  id: string;
  /** 起点标记 ID */
  startMarkerId: string;
  /** 终点标记 ID */
  endMarkerId: string;
  /** 路线坐标点数组 */
  path: GeoLocation[];
  /** 路线总距离（米） */
  distance: number;
  /** 预计耗时（秒） */
  duration: number;
  /** 交通方式 */
  transportationMode: TransportationPreference;
}
```

### 天气信息类型

```typescript
/**
 * 天气状况枚举
 */
export enum WeatherCondition {
  SUNNY = 'sunny',
  CLOUDY = 'cloudy',
  RAINY = 'rainy',
  SNOWY = 'snowy',
  STORMY = 'stormy',
  WINDY = 'windy',
  FOGGY = 'foggy'
}

/**
 * 天气预警级别
 */
export enum WeatherAlertLevel {
  NONE = 'none',
  MINOR = 'minor',
  MODERATE = 'moderate',
  SEVERE = 'severe'
}

/**
 * 天气信息
 */
export interface WeatherInfo {
  /** 日期，ISO 8601 格式 */
  date: string;
  /** 最高温度（摄氏度） */
  temperatureHigh: number;
  /** 最低温度（摄氏度） */
  temperatureLow: number;
  /** 天气状况 */
  condition: WeatherCondition;
  /** 降水概率（0-1） */
  precipitationProbability: number;
  /** 风速（公里/小时） */
  windSpeed: number;
  /** 湿度（百分比） */
  humidity: number;
  /** 天气预警（无预警时为 NONE） */
  alertLevel: WeatherAlertLevel;
  /** 预警详情描述 */
  alertMessage?: string;
}

/**
 * 详细天气信息（展开视图使用）
 */
export interface DetailedWeatherInfo extends WeatherInfo {
  /** 每小时天气预报数组 */
  hourlyForecast: HourlyWeather[];
  /** 日出时间 */
  sunrise: string;
  /** 日落时间 */
  sunset: string;
  /** 紫外线指数 */
  uvIndex: number;
}

/**
 * 小时天气预报
 */
export interface HourlyWeather {
  /** 时间点，HH:mm 格式 */
  time: string;
  /** 温度（摄氏度） */
  temperature: number;
  /** 天气状况 */
  condition: WeatherCondition;
  /** 降水概率 */
  precipitationProbability: number;
}
```

### 餐饮推荐类型

```typescript
/**
 * 菜系类型
 */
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

/**
 * 价格等级枚举
 */
export enum PriceLevel {
  ECONOMY = 1,
  MODERATE = 2,
  EXPENSIVE = 3,
  LUXURY = 4
}

/**
 * 餐饮推荐信息
 */
export interface RestaurantRecommendation {
  /** 餐厅唯一标识符 */
  id: string;
  /** 餐厅名称 */
  name: string;
  /** 菜系类型 */
  cuisineType: CuisineType;
  /** 价格等级 */
  priceLevel: PriceLevel;
  /** 评分（1-5） */
  rating: number;
  /** 评论数量 */
  reviewCount: number;
  /** 距离（公里） */
  distance: number;
  /** 详细地址 */
  address: string;
  /** 简短描述 */
  description: string;
  /** 营业时间 */
  openingHours?: string;
  /** 热门菜品列表 */
  popularDishes?: string[];
  /** 餐厅图片 URL */
  imageUrl?: string;
  /** 是否已收藏 */
  isBookmarked: boolean;
  /** 关联的活动 ID（附近景点） */
  nearbyActivityId?: string;
}

/**
 * 餐厅筛选条件
 */
export interface RestaurantFilter {
  /** 菜系筛选（多选） */
  cuisineTypes?: CuisineType[];
  /** 价格等级范围 */
  priceRange?: [PriceLevel, PriceLevel];
  /** 最低评分 */
  minRating?: number;
  /** 最大距离（公里） */
  maxDistance?: number;
  /** 饮食限制筛选 */
  dietaryOptions?: string[];
}
```

### 交通选项类型

```typescript
/**
 * 交通方式
 */
export enum TransportMode {
  WALKING = 'walking',
  BUS = 'bus',
  SUBWAY = 'subway',
  TAXI = 'taxi',
  DRIVE = 'drive',
  BIKE = 'bike'
}

/**
 * 交通选项信息
 */
export interface TransportationOption {
  /** 选项唯一标识符 */
  id: string;
  /** 起点位置 */
  from: GeoLocation;
  /** 终点位置 */
  to: GeoLocation;
  /** 交通方式 */
  mode: TransportMode;
  /** 预计耗时（秒） */
  estimatedDuration: number;
  /** 预计费用 */
  estimatedCost: number;
  /** 货币单位 */
  currency: string;
  /** 距离（米） */
  distance: number;
  /** 路线说明 */
  routeDescription: string;
  /** 换乘次数（公共交通） */
  transferCount?: number;
  /** 详细信息链接 */
  detailUrl?: string;
}
```

## API 响应类型

```typescript
// src/types/api.types.ts

/**
 * 通用 API 响应包装
 */
export interface ApiResponse<T> {
  /** 是否成功 */
  success: boolean;
  /** 响应数据 */
  data: T;
  /** 消息（成功或错误信息） */
  message?: string;
  /** 错误代码 */
  errorCode?: string;
}

/**
 * 分页响应
 */
export interface PaginatedResponse<T> {
  /** 数据列表 */
  items: T[];
  /** 总数量 */
  total: number;
  /** 当前页码 */
  page: number;
  /** 每页大小 */
  pageSize: number;
  /** 总页数 */
  totalPages: number;
}

/**
 * 流式事件类型
 */
export enum StreamEventType {
  THINKING_START = 'thinking_start',
  THINKING_CONTENT = 'thinking_content',
  THINKING_END = 'thinking_end',
  ITINERARY_START = 'itinerary_start',
  ITINERARY_CONTENT = 'itinerary_content',
  ITINERARY_END = 'itinerary_end',
  COMPLETE = 'complete',
  ERROR = 'error'
}

/**
 * 流式事件数据
 */
export interface StreamEvent {
  /** 事件类型 */
  event: StreamEventType;
  /** 事件数据 */
  data: unknown;
  /** 时间戳 */
  timestamp: string;
}

/**
 * 流式内容事件数据
 */
export interface StreamContentEventData {
  /** 内容片段 */
  chunk: string;
  /** 是否为最后一个片段 */
  isFinal: boolean;
  /** 累积内容（可选，用于恢复） */
  accumulatedContent?: string;
}

/**
 * 流式完成事件数据
 */
export interface StreamCompleteEventData {
  /** 生成的旅行计划完整数据 */
  plan: TravelPlan;
  /** 处理耗时（毫秒） */
  processingTime: number;
}

/**
 * 流式错误事件数据
 */
export interface StreamErrorEventData {
  /** 错误代码 */
  errorCode: string;
  /** 错误消息 */
  message: string;
  /** 是否可重试 */
  retryable: boolean;
  /** 建议的重试延迟（毫秒） */
  retryAfter?: number;
}
```

## 状态管理结构

```typescript
// src/stores/trip.ts

import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { TripRequest, TripFormData, TravelPlan } from '@/types/trip.types';

export const useTripStore = defineStore('trip', () => {
  // 状态
  const formData = ref<TripFormData>({
    city: '',
    startDate: '',
    endDate: '',
    duration: 0,
    transportation: 'mixed',
    hotel: 'any',
    preferences: [],
    notes: '',
    validationStatus: 'pending',
    fieldErrors: {},
    isSubmitting: false
  });

  const currentPlan = ref<TravelPlan | null>(null);
  const selectedDayIndex = ref<number>(0);
  const isGeneratingPlan = ref<boolean>(false);
  const generatedPlans = ref<TravelPlan[]>([]);

  // 计算属性
  const isFormValid = computed(() => 
    formData.value.validationStatus === 'valid'
  );

  const selectedDay = computed(() => 
    currentPlan.value?.days[selectedDayIndex.value] || null
  );

  const totalDays = computed(() => 
    currentPlan.value?.days.length || 0
  );

  // 方法
  function updateFormField<K extends keyof TripRequest>(
    field: K, 
    value: TripRequest[K]
  ) {
    (formData.value as TripRequest)[field] = value;
    validateField(field);
  }

  function validateField(field: keyof TripRequest): boolean {
    // 验证逻辑实现
    return true;
  }

  function validateForm(): boolean {
    // 全表单验证
    return true;
  }

  function selectDay(index: number) {
    if (index >= 0 && index < totalDays.value) {
      selectedDayIndex.value = index;
    }
  }

  function clearPlan() {
    currentPlan.value = null;
    selectedDayIndex.value = 0;
  }

  return {
    formData,
    currentPlan,
    selectedDayIndex,
    isGeneratingPlan,
    generatedPlans,
    isFormValid,
    selectedDay,
    totalDays,
    updateFormField,
    validateForm,
    selectDay,
    clearPlan
  };
});
```

## 验证规则定义

```typescript
// src/utils/validators.ts

import type { Rule } from 'ant-design-vue/es/form';
import { TransportationPreference, HotelPreference } from '@/types/trip.types';

/**
 * 必填验证规则
 */
export const requiredRule: Rule = {
  required: true,
  message: '此项为必填项'
};

/**
 * 城市名称验证规则
 */
export const cityRule: Rule = {
  required: true,
  message: '请输入目的地城市',
  min: 2,
  max: 50,
  message: '城市名称长度应在 2-50 个字符之间'
};

/**
 * 日期验证规则
 */
export function dateRangeRule(
  startField: string, 
  endField: string
): Rule {
  return {
    validator: async (_rule: unknown, value: string) => {
      const startDate = (ruleFormRef as unknown as Record<string, unknown>)[startField]?.value;
      if (value && startDate && new Date(value) <= new Date(startDate)) {
        return Promise.reject(new Error('结束日期必须晚于开始日期'));
      }
      return Promise.resolve();
    },
    trigger: 'change'
  };
}

/**
 * 旅行天数验证规则
 */
export const durationRule: Rule = {
  required: true,
  type: 'number',
  min: 1,
  max: 30,
  message: '旅行天数应在 1-30 天之间'
};

/**
 * 交通方式验证规则
 */
export const transportationRule: Rule = {
  required: true,
  type: 'string',
  enum: Object.values(TransportationPreference),
  message: '请选择交通方式'
};

/**
 * 酒店类型验证规则
 */
export const hotelRule: Rule = {
  required: true,
  type: 'string',
  enum: Object.values(HotelPreference),
  message: '请选择酒店类型'
};

/**
 * 旅行偏好验证规则
 */
export const preferencesRule: Rule = {
  required: true,
  type: 'array',
  min: 1,
  message: '请至少选择一个旅行偏好'
};

/**
 * 备注信息验证规则
 */
export const notesRule: Rule = {
  type: 'string',
  max: 500,
  message: '备注信息不能超过 500 个字符'
};
```

## 类型导出索引

```typescript
// src/types/index.ts

// 行程相关类型
export * from './trip.types';

// API 响应类型
export * from './api.types';

// 地图相关类型
export * from './map.types';
```
