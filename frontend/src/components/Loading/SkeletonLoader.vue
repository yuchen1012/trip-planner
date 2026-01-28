<template>
  <div class="skeleton" :class="{ active: loading }" :style="sizeStyle">
    <div v-if="shape === 'avatar'" class="skeleton-avatar" :style="avatarStyle"></div>
    
    <div v-else-if=" shape === 'button'" class="skeleton-button" :style="buttonStyle"></div>
    
    <div v-else-if="shape === 'image'" class="skeleton-image" :style="imageStyle"></div>
    
    <div v-else class="skeleton-content">
      <div v-if="showAvatar" class="skeleton-line avatar-placeholder"></div>
      
      <div v-for="(line, index) in lines" :key="index" class="skeleton-line" :style="getLineStyle(index)"></div>
    </div>
    
    <div v-if="loading" class="skeleton-wave">
      <svg class="skeleton-svg" viewBox="0 0 100 100" preserveAspectRatio="none">
        <path d="M0 50 Q 25 25, 50 50 T 100 50" fill="none" stroke="currentColor" stroke-width="2" opacity="0.3"/>
      </svg>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

interface Props {
  loading?: boolean;
  shape?: 'avatar' | 'button' | 'image' | 'text';
  rows?: number;
  width?: number | string;
  height?: number | string;
  showAvatar?: boolean;
  avatarSize?: number;
}

const props = withDefaults(defineProps<Props>(), {
  loading: true,
  shape: 'text',
  rows: 3,
  showAvatar: false,
  avatarSize: 40
});

const lines = computed(() => Math.max(1, props.rows));

const sizeStyle = computed(() => {
  if (props.width) {
    return { width: typeof props.width === 'number' ? `${props.width}px` : props.width };
  }
  return {};
});

const avatarStyle = computed(() => ({
  width: `${props.avatarSize}px`,
  height: `${props.avatarSize}px`,
  borderRadius: '50%'
}));

const buttonStyle = computed(() => {
  const width = props.width || 120;
  const height = props.height || 36;
  return {
    width: typeof width === 'number' ? `${width}px` : width,
    height: typeof height === 'number' ? `${height}px` : height,
    borderRadius: '4px'
  };
});

const imageStyle = computed(() => {
  const width = props.width || 200;
  const height = props.height || 150;
  return {
    width: typeof width === 'number' ? `${width}px` : width,
    height: typeof height === 'number' ? `${height}px` : height,
    borderRadius: '8px'
  };
});

function getLineStyle(index: number): Record<string, string> {
  const widths = ['100%', '85%', '60%'];
  const width = widths[index % widths.length];
  const height = props.height || '14px';
  return {
    width,
    height: typeof height === 'number' ? `${height}px` : height,
    borderRadius: '4px'
  };
}
</script>

<style scoped>
.skeleton {
  position: relative;
  display: inline-block;
  overflow: hidden;
  background: #f0f0f0;
  color: transparent;
}

.skeleton.active {
  animation: skeleton-loading 1.5s ease-in-out infinite;
}

.skeleton-avatar {
  background: #e0e0e0;
}

.skeleton-button {
  background: #e0e0e0;
}

.skeleton-image {
  background: #e0e0e0;
}

.skeleton-content {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.skeleton-line {
  height: 14px;
  background: #e0e0e0;
  border-radius: 4px;
}

.avatar-placeholder {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  margin-bottom: 8px;
}

.skeleton-wave {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  overflow: hidden;
}

.skeleton-svg {
  width: 100%;
  height: 100%;
  color: #fff;
}

@keyframes skeleton-loading {
  0% {
    background-position: -200px 0;
  }
  100% {
    background-position: calc(200px + 100%) 0;
  }
}
</style>
