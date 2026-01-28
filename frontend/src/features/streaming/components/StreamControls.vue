<script setup lang="ts">
interface Props {
  isStreaming: boolean;
  isPaused: boolean;
  isComplete: boolean;
  canAutoScroll: boolean;
}

const emit = defineEmits<{
  (e: 'pause'): void;
  (e: 'resume'): void;
  (e: 'replay'): void;
  (e: 'stop'): void;
  (e: 'scrollToBottom'): void;
}>();
</script>

<template>
  <div class="stream-controls">
    <div class="controls-left">
      <a-tooltip v-if="canAutoScroll" title="自动滚动已启用">
        <span class="auto-scroll-indicator">
          <span class="dot"></span>
          自动滚动
        </span>
      </a-tooltip>
      <a-tooltip v-else title="点击恢复自动滚动">
        <a-button 
          type="text" 
          size="small" 
          @click="emit('scrollToBottom')"
        >
          <template #icon><span>⬇️</span></template>
          滚动到底部
        </a-button>
      </a-tooltip>
    </div>

    <div class="controls-center">
      <a-button-group>
        <a-button
          v-if="isStreaming || isPaused"
          :icon="isPaused ? '▶️' : '⏸️'"
          @click="emit(isPaused ? 'resume' : 'pause')"
        >
          {{ isPaused ? '继续' : '暂停' }}
        </a-button>

        <a-button
          v-if="isComplete"
          icon="🔄"
          @click="emit('replay')"
        >
          重新播放
        </a-button>

        <a-button
          v-if="isStreaming || isPaused"
          danger
          icon="⏹️"
          @click="emit('stop')"
        >
          停止
        </a-button>
      </a-button-group>
    </div>

    <div class="controls-right">
      <slot name="extra" />
    </div>
  </div>
</template>

<style lang="scss" scoped>
.stream-controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: #fff;
  border-top: 1px solid #f0f0f0;
  border-radius: 0 0 8px 8px;
}

.controls-left,
.controls-right {
  flex: 1;
  display: flex;
  align-items: center;
}

.controls-right {
  justify-content: flex-end;
}

.controls-center {
  flex: 0 0 auto;
}

.auto-scroll-indicator {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #52c41a;

  .dot {
    width: 8px;
    height: 8px;
    background: #52c41a;
    border-radius: 50%;
    animation: pulse 2s infinite;
  }
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.5;
    transform: scale(0.8);
  }
}

:deep(.ant-btn-group .ant-btn) {
  margin: 0 2px;
}
</style>
