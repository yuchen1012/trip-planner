export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  errorCode?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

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

export interface StreamEvent {
  event: StreamEventType;
  data: unknown;
  timestamp: string;
}

export interface StreamContentEventData {
  chunk: string;
  isFinal: boolean;
  accumulatedContent?: string;
}

export interface StreamCompleteEventData {
  plan: import('./trip.types').TravelPlan;
  processingTime: number;
}

export interface StreamErrorEventData {
  errorCode: string;
  message: string;
  retryable: boolean;
  retryAfter?: number;
}
