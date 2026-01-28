import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { TravelPlan, TripRequest } from '@/types/trip.types';
import { STORAGE_KEYS } from '@/utils/constants';

export const useStreamingStore = defineStore('streaming', () => {
  const connectionStatus = ref<'idle' | 'connecting' | 'streaming' | 'paused' | 'closed'>('idle');
  const thinkingContent = ref('');
  const itineraryContent = ref('');
  const isThinkingPhase = ref(true);
  const currentPlanId = ref<string | null>(null);
  const processingTime = ref<number>(0);
  const error = ref<{ errorCode: string; message: string; retryable: boolean } | null>(null);
  const isPaused = ref(false);
  const isReplaying = ref(false);

  const hasContent = computed(() => thinkingContent.value || itineraryContent.value);
  const totalContent = computed(() => thinkingContent.value + itineraryContent.value);
  const thinkingProgress = computed(() => {
    if (!thinkingContent.value) return 0;
    return Math.min(100, thinkingContent.value.length / 10);
  });
  const itineraryProgress = computed(() => {
    if (!itineraryContent.value) return 0;
    return Math.min(100, itineraryContent.value.length / 50);
  });

  function appendThinking(chunk: string): void {
    thinkingContent.value += chunk;
  }

  function appendItinerary(chunk: string): void {
    itineraryContent.value += chunk;
  }

  function startThinking(): void {
    isThinkingPhase.value = true;
    thinkingContent.value = '';
  }

  function endThinking(): void {
    isThinkingPhase.value = false;
  }

  function startItinerary(): void {
    isThinkingPhase.value = false;
    itineraryContent.value = '';
  }

  function complete(data: { plan: TravelPlan; processingTime: number }): void {
    currentPlanId.value = data.plan.id;
    processingTime.value = data.processingTime;
    connectionStatus.value = 'closed';
  }

  function handleError(errorData: { errorCode: string; message: string; retryable: boolean }): void {
    error.value = errorData;
    connectionStatus.value = 'closed';
  }

  function setConnecting(): void {
    connectionStatus.value = 'connecting';
    error.value = null;
    isPaused.value = false;
    isReplaying.value = false;
  }

  function setStreaming(): void {
    connectionStatus.value = 'streaming';
    error.value = null;
  }

  function setPaused(): void {
    connectionStatus.value = 'paused';
    isPaused.value = true;
  }

  function resumeStreaming(): void {
    connectionStatus.value = 'streaming';
    isPaused.value = false;
  }

  function startReplay(): void {
    isReplaying.value = true;
    thinkingContent.value = '';
    itineraryContent.value = '';
    connectionStatus.value = 'streaming';
  }

  function endReplay(): void {
    isReplaying.value = false;
    connectionStatus.value = 'closed';
  }

  function clearContent(): void {
    thinkingContent.value = '';
    itineraryContent.value = '';
    currentPlanId.value = null;
    processingTime.value = 0;
    error.value = null;
    connectionStatus.value = 'idle';
    isPaused.value = false;
    isReplaying.value = false;
  }

  return {
    connectionStatus,
    thinkingContent,
    itineraryContent,
    isThinkingPhase,
    currentPlanId,
    processingTime,
    error,
    isPaused,
    isReplaying,
    hasContent,
    totalContent,
    thinkingProgress,
    itineraryProgress,
    appendThinking,
    appendItinerary,
    startThinking,
    endThinking,
    startItinerary,
    complete,
    handleError,
    setConnecting,
    setStreaming,
    setPaused,
    resumeStreaming,
    startReplay,
    endReplay,
    clearContent
  };
});
