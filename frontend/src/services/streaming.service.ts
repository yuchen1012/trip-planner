import api from './api';
import type { TripRequest, TravelPlan } from '@/types/trip.types';

export interface StreamingEventHandler {
  onThinkingStart?: (data: { timestamp: string }) => void;
  onThinkingContent?: (data: { chunk: string; isFinal: boolean }) => void;
  onThinkingEnd?: (data: { timestamp: string }) => void;
  onItineraryStart?: (data: { timestamp: string }) => void;
  onItineraryContent?: (data: { chunk: string; isFinal: boolean }) => void;
  onItineraryEnd?: (data: { timestamp: string }) => void;
  onComplete?: (data: { plan: TravelPlan; processingTime: number }) => void;
  onError?: (data: { errorCode: string; message: string; retryable: boolean; retryAfter?: number }) => void;
  onConnectionChange?: (status: 'connecting' | 'open' | 'closed' | 'error') => void;
}

class StreamingService {
  private eventSource: EventSource | null = null;
  private handlers: StreamingEventHandler = {};
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 3;
  private reconnectDelay = 1000;

  connect(requestData: TripRequest, handlers: StreamingEventHandler): Promise<void> {
    return new Promise((resolve, reject) => {
      this.handlers = handlers;
      
      const token = localStorage.getItem('auth_token') || '';
      const params = new URLSearchParams({
        token
      });
      
      const url = `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api'}/trips/generate?${params}`;
      
      this.eventSource = new EventSource(url);
      
      this.eventSource.onopen = () => {
        this.reconnectAttempts = 0;
        handlers.onConnectionChange?.('open');
        this.sendRequest(requestData);
        resolve();
      };
      
      this.eventSource.onerror = (event) => {
        handlers.onConnectionChange?.('error');
        if (this.reconnectAttempts < this.maxReconnectAttempts) {
          this.reconnectAttempts++;
          setTimeout(() => this.connect(requestData, handlers), this.reconnectDelay * this.reconnectAttempts);
        } else {
          handlers.onError?.({
            errorCode: 'CONNECTION_LOST',
            message: '连接已断开，请检查网络后重试',
            retryable: true
          });
          reject(new Error('连接失败，已达到最大重试次数'));
        }
      };
      
      this.eventSource.addEventListener('thinking_start', (e: MessageEvent) => {
        handlers.onThinkingStart?.(JSON.parse(e.data));
      });
      
      this.eventSource.addEventListener('thinking_content', (e: MessageEvent) => {
        handlers.onThinkingContent?.(JSON.parse(e.data));
      });
      
      this.eventSource.addEventListener('thinking_end', (e: MessageEvent) => {
        handlers.onThinkingEnd?.(JSON.parse(e.data));
      });
      
      this.eventSource.addEventListener('itinerary_start', (e: MessageEvent) => {
        handlers.onItineraryStart?.(JSON.parse(e.data));
      });
      
      this.eventSource.addEventListener('itinerary_content', (e: MessageEvent) => {
        handlers.onItineraryContent?.(JSON.parse(e.data));
      });
      
      this.eventSource.addEventListener('itinerary_end', (e: MessageEvent) => {
        handlers.onItineraryEnd?.(JSON.parse(e.data));
      });
      
      this.eventSource.addEventListener('complete', (e: MessageEvent) => {
        handlers.onComplete?.(JSON.parse(e.data));
        this.disconnect();
      });
      
      this.eventSource.addEventListener('error', (e: MessageEvent) => {
        handlers.onError?.(JSON.parse(e.data));
      });
    });
  }

  private sendRequest(requestData: TripRequest): void {
    const postData = JSON.stringify(requestData);
    
    if (this.eventSource?.readyState === EventSource.OPEN) {
      this.eventSource.send(postData);
    }
  }

  disconnect(): void {
    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
    }
    this.handlers = {};
    this.reconnectAttempts = 0;
  }

  async fetchTripPlan(planId: string): Promise<TravelPlan> {
    const response = await api.get(`/trips/${planId}`);
    return response.data;
  }

  async deleteTripPlan(planId: string): Promise<void> {
    await api.delete(`/trips/${planId}`);
  }
}

export const streamingService = new StreamingService();
