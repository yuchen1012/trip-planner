<template>
  <teleport to="body">
    <template v-if="visible && fullscreen">
      <transition name="loading-fade">
        <div
          class="global-loading fullscreen"
          :style="{ backgroundColor: backdropColor }"
        >
          <div class="loading-content">
            <div class="loading-spinner" :style="spinnerStyle">
              <div v-for="i in 4" :key="i" class="loading-bar" :style="getBarStyle(i)"></div>
            </div>
            
            <div v-if="text" class="loading-text">{{ text }}</div>
            
            <div v-if="progress !== undefined" class="loading-progress">
              <a-progress
                :percent="progress"
                :status="progressStatus"
                :show-info="true"
                size="small"
              />
            </div>
          </div>
        </div>
      </transition>
    </template>
    
    <div
      v-else-if="visible && !fullscreen"
      class="global-loading inline"
      :class="{ transparent }"
    >
      <a-spin :size="size" :indicator="spinIndicator" />
      <span v-if="text" class="loading-text">{{ text }}</span>
    </div>
  </teleport>
</template>

<script setup lang="ts">
import { computed, h, ref, watch } from 'vue';
import { Progress } from 'ant-design-vue';

interface Props {
  visible?: boolean;
  text?: string;
  fullscreen?: boolean;
  size?: 'small' | 'default' | 'large';
  progress?: number;
  transparent?: boolean;
  color?: string;
  backgroundColor?: string;
}

const props = withDefaults(defineProps<Props>(), {
  visible: false,
  size: 'default',
  fullscreen: true,
  transparent: false
});

const emit = defineEmits<{
  (e: 'timeout'): void;
  (e: 'complete'): void;
}>();

const spinnerColor = computed(() => props.color || '#1890ff');
const backdropColor = computed(() => props.backgroundColor || 'rgba(255, 255, 255, 0.9)');

const progressStatus = computed(() => {
  if (props.progress === 100) return 'success';
  if (props.progress === undefined) return 'active';
  return 'active';
});

const spinnerStyle = computed(() => ({
  '--spinner-color': spinnerColor.value
}));

function getBarStyle(index: number): Record<string, string> {
  const colors = [
    spinnerColor.value,
    `${spinnerColor.value}99`,
    `${spinnerColor.value}66`,
    `${spinnerColor.value}33`
  ];
  return {
    backgroundColor: colors[index - 1]
  };
}

const spinIndicator = h('span', {
  class: 'loading-icon',
  innerHTML: `
    <svg viewBox="0 0 50 50" style="width: 24px; height: 24px; animation: spin 1s linear infinite;">
      <circle cx="25" cy="25" r="20" fill="none" stroke="${spinnerColor.value}" stroke-width="4" stroke-dasharray="90, 150" stroke-linecap="round"/>
    </svg>
  `
});

watch(() => props.progress, (newProgress) => {
  if (newProgress === 100) {
    emit('complete');
  }
});
</script>

<style scoped>
.global-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.global-loading.fullscreen {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
}

.global-loading.inline {
  padding: 16px;
}

.global-loading.transparent {
  background: transparent;
}

.loading-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.loading-spinner {
  position: relative;
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.loading-bar {
  position: absolute;
  width: 8px;
  height: 24px;
  border-radius: 4px;
  animation: loading-bounce 1.2s ease-in-out infinite;
}

.loading-bar:nth-child(1) {
  transform: rotate(0deg) translateX(22px);
  animation-delay: 0s;
}

.loading-bar:nth-child(2) {
  transform: rotate(90deg) translateX(22px);
  animation-delay: 0.1s;
}

.loading-bar:nth-child(3) {
  transform: rotate(180deg) translateX(22px);
  animation-delay: 0.2s;
}

.loading-bar:nth-child(4) {
  transform: rotate(270deg) translateX(22px);
  animation-delay: 0.3s;
}

@keyframes loading-bounce {
  0%, 80%, 100% {
    transform: scaleY(1);
  }
  40% {
    transform: scaleY(0.5);
  }
}

.loading-text {
  font-size: 14px;
  color: #666;
}

.loading-progress {
  width: 200px;
}

.loading-icon {
  display: inline-block;
}

.loading-fade-enter-active,
.loading-fade-leave-active {
  transition: opacity 0.3s ease;
}

.loading-fade-enter-from,
.loading-fade-leave-to {
  opacity: 0;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style>
