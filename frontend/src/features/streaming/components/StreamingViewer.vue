<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from 'vue';
import { useStreaming } from '@/composables/useStreaming';
import ThinkingProcess from './ThinkingProcess.vue';
import StreamControls from './StreamControls.vue';

const props = defineProps<{
  showControls?: boolean;
}>();

const emit = defineEmits<{
  (e: 'complete'): void;
  (e: 'error', error: { errorCode: string; message: string; retryable: boolean }): void;
}>();

const streaming = useStreaming();
const contentRef = ref<HTMLElement | null>(null);
const shouldAutoScroll = ref(true);
let scrollTimeout: ReturnType<typeof setTimeout> | null = null;

const isStreaming = computed(() => streaming.connectionStatus.value === 'streaming');
const isPaused = computed(() => streaming.connectionStatus.value === 'paused');
const isComplete = computed(() => streaming.connectionStatus.value === 'closed' && streaming.hasContent);
const showThinking = computed(() => streaming.isThinkingPhase.value && streaming.thinkingContent);

const displayContent = computed(() => {
  if (showThinking.value) {
    return streaming.thinkingContent;
  }
  return streaming.itineraryContent;
});

const progress = computed(() => {
  return streaming.isThinkingPhase.value 
    ? streaming.thinkingProgress 
    : streaming.itineraryProgress;
});

const autoScroll = () => {
  if (shouldAutoScroll.value && contentRef.value) {
    contentRef.value.scrollTop = contentRef.value.scrollHeight;
  }
};

watch([() => streaming.totalContent.length, () => streaming.isThinkingPhase.value], () => {
  nextTick(() => {
    autoScroll();
  });
});

const handleScroll = () => {
  if (!contentRef.value) return;
  
  const { scrollTop, scrollHeight, clientHeight } = contentRef.value;
  const distanceToBottom = scrollHeight - scrollTop - clientHeight;
  
  shouldAutoScroll.value = distanceToBottom < 50;
  
  if (scrollTimeout) {
    clearTimeout(scrollTimeout);
  }
  
  scrollTimeout = setTimeout(() => {
    if (shouldAutoScroll.value) {
      autoScroll();
    }
  }, 100);
};

const handlePause = () => {
  streaming.pauseStreaming();
};

const handleResume = () => {
  streaming.resumeStreaming(tripStore.formData as any);
};

const handleReplay = () => {
  streaming.replay();
};

const handleStop = () => {
  streaming.stopStreaming();
};

import { useTripStore } from '@/stores/trip';
const tripStore = useTripStore();

onMounted(() => {
  if (streaming.connectionStatus.value === 'streaming') {
    streaming.resumeStreaming(tripStore.formData as any);
  }
});

onUnmounted(() => {
  if (scrollTimeout) {
    clearTimeout(scrollTimeout);
  }
});
</script>

<template>
  <div class="streaming-viewer">
    <div v-if="!streaming.hasContent && streaming.connectionStatus.value === 'idle'" class="empty-state">
      <a-empty description="暂无内容，请先填写旅行信息" />
    </div>

    <div v-else class="content-container">
      <div 
        ref="contentRef" 
        class="content-area"
        @scroll="handleScroll"
      >
        <ThinkingProcess
          v-if="showThinking"
          :content="streaming.thinkingContent"
        />
        
        <div 
          v-if="streaming.itineraryContent || showThinking"
          class="stream-content"
          :class="{ 'thinking-mode': showThinking }"
        >
          <template v-if="showThinking">
            <span>{{ streaming.thinkingContent }}</span>
            <span class="cursor-blink"></span>
          </template>
          <template v-else>
            <div class="markdown-content" v-html="streaming.itineraryContent"></div>
            <span v-if="isStreaming" class="cursor-blink"></span>
          </template>
        </div>

        <div v-if="isComplete" class="complete-indicator">
          <a-result
            status="success"
            title="旅行计划生成完成"
            :sub-title="`处理耗时: ${(streaming.processingTime / 1000).toFixed(2)}秒`"
          />
        </div>

        <div v-if="streaming.error.value" class="error-state">
          <a-result
            status="error"
            title="生成失败"
            :sub-title="streaming.error.value.message"
          >
            <template #extra>
              <a-button
                v-if="streaming.error.value.retryable"
                type="primary"
                @click="streaming.resumeStreaming(tripStore.formData as any)"
              >
                重新生成
              </a-button>
            </template>
          </a-result>
        </div>
      </div>

      <StreamControls
        v-if="showControls && (streaming.hasContent || streaming.connectionStatus.value === 'streaming')"
        :is-streaming="isStreaming"
        :is-paused="isPaused"
        :is-complete="isComplete"
        :can-auto-scroll="shouldAutoScroll"
        @pause="handlePause"
        @resume="handleResume"
        @replay="handleReplay"
        @stop="handleStop"
        @scroll-to-bottom="autoScroll"
      />
    </div>

    <div v-if="streaming.connectionStatus.value === 'connecting'" class="loading-overlay">
      <a-spin size="large" tip="正在连接..." />
    </div>
  </div>
</template>

<style lang="scss" scoped>
.streaming-viewer {
  height: 100%;
  display: flex;
  flex-direction: column;
  position: relative;
}

.empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  min-height: 200px;
}

.content-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.content-area {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
  background: #fafafa;
  border-radius: 8px;
  min-height: 300px;
  max-height: 500px;
}

.stream-content {
  font-size: 15px;
  line-height: 1.8;
  color: rgba(0, 0, 0, 0.85);
  white-space: pre-wrap;
  word-break: break-word;

  &.thinking-mode {
    color: rgba(24, 144, 255, 0.9);
    font-style: italic;
  }
}

.markdown-content {
  :deep(h1) {
    font-size: 24px;
    font-weight: 600;
    margin: 16px 0 12px;
    color: rgba(0, 0, 0, 0.85);
  }

  :deep(h2) {
    font-size: 20px;
    font-weight: 500;
    margin: 14px 0 10px;
    color: rgba(0, 0, 0, 0.8);
  }

  :deep(h3) {
    font-size: 16px;
    font-weight: 500;
    margin: 12px 0 8px;
    color: rgba(0, 0, 0, 0.75);
  }

  :deep(p) {
    margin: 8px 0;
    line-height: 1.8;
  }

  :deep(ul),
  :deep(ol) {
    margin: 8px 0;
    padding-left: 24px;
  }

  :deep(li) {
    margin: 4px 0;
    line-height: 1.6;
  }
}

.complete-indicator {
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px solid #f0f0f0;
}

.error-state {
  margin-top: 24px;
}

.loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.9);
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
