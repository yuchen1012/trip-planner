import { ref, onUnmounted } from 'vue';
import { streamingService, type StreamingEventHandler } from '@/services/streaming.service';
import { useStreamingStore } from '@/stores/streaming';
import type { TripRequest } from '@/types/trip.types';

export function useStreaming() {
  const streamingStore = useStreamingStore();
  const isConnected = ref(false);
  const isReplaying = ref(false);

  async function startStreaming(requestData: TripRequest): Promise<void> {
    streamingStore.clearContent();
    streamingStore.setConnecting();
    isConnected.value = true;

    const handlers: StreamingEventHandler = {
      onConnectionChange: (status) => {
        if (status === 'open') {
          streamingStore.setStreaming();
        } else if (status === 'error' || status === 'closed') {
          isConnected.value = false;
        }
      },
      onThinkingStart: () => {
        streamingStore.startThinking();
      },
      onThinkingContent: (data) => {
        streamingStore.appendThinking(data.chunk);
      },
      onThinkingEnd: () => {
        streamingStore.endThinking();
      },
      onItineraryStart: () => {
        streamingStore.startItinerary();
      },
      onItineraryContent: (data) => {
        streamingStore.appendItinerary(data.chunk);
      },
      onItineraryEnd: () => {
      },
      onComplete: (data) => {
        streamingStore.complete(data);
        isConnected.value = false;
      },
      onError: (data) => {
        streamingStore.handleError(data);
        isConnected.value = false;
      }
    };

    try {
      await streamingService.connect(requestData, handlers);
    } catch (error) {
      console.error('Streaming connection failed:', error);
      isConnected.value = false;
      throw error;
    }
  }

  function pauseStreaming(): void {
    streamingService.disconnect();
    streamingStore.setPaused();
    isConnected.value = false;
  }

  function resumeStreaming(requestData: TripRequest): void {
    startStreaming(requestData);
  }

  function stopStreaming(): void {
    streamingService.disconnect();
    streamingStore.clearContent();
    isConnected.value = false;
  }

  function replay(): void {
    isReplaying.value = true;
    streamingStore.startReplay();
  }

  function finishReplay(): void {
    isReplaying.value = false;
    streamingStore.endReplay();
  }

  onUnmounted(() => {
    streamingService.disconnect();
  });

  return {
    isConnected,
    isReplaying,
    thinkingContent: streamingStore.thinkingContent,
    itineraryContent: streamingStore.itineraryContent,
    isThinkingPhase: streamingStore.isThinkingPhase,
    connectionStatus: streamingStore.connectionStatus,
    hasContent: streamingStore.hasContent,
    error: streamingStore.error,
    isPaused: streamingStore.isPaused,
    thinkingProgress: streamingStore.thinkingProgress,
    itineraryProgress: streamingStore.itineraryProgress,
    startStreaming,
    pauseStreaming,
    resumeStreaming,
    stopStreaming,
    replay,
    finishReplay
  };
}
