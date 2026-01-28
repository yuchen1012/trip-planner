<template>
  <div class="error-boundary" role="alert">
    <div v-if="hasError" class="error-content">
      <div class="error-icon">
        <span>⚠️</span>
      </div>
      
      <h2 class="error-title">{{ errorTitle }}</h2>
      
      <p class="error-message">{{ errorMessage }}</p>
      
      <div v-if="showDetails && error" class="error-details">
        <a-collapse>
          <a-collapse-panel key="1" header="错误详情">
            <pre class="error-stack">{{ error.stack }}</pre>
          </a-collapse-panel>
        </a-collapse>
      </div>
      
      <div class="error-actions">
        <a-button type="primary" @click="handleRetry">
          <template #icon>
            <span>🔄</span>
          </template>
          重试
        </a-button>
        
        <a-button @click="handleReload">
          <template #icon>
            <span>🏠</span>
          </template>
          返回首页
        </a-button>
        
        <a-button v-if="showDetails" @click="toggleDetails">
          {{ showDetails ? '隐藏详情' : '显示详情' }}
        </a-button>
      </div>
      
      <div v-if="errorCount > 0" class="error-counter">
        <a-alert
          type="warning"
          :message="`已连续发生 ${errorCount} 次错误`"
          show-icon
        />
      </div>
    </div>
    
    <slot v-else />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onErrorCaptured, onMounted } from 'vue';
import { useRouter } from 'vue-router';

interface Props {
  fallback?: string;
  maxErrors?: number;
  showDetails?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  fallback: '页面发生错误',
  maxErrors: 3,
  showDetails: false
});

const router = useRouter();

const hasError = ref(false);
const error = ref<Error | null>(null);
const errorCount = ref(0);
const showDetailsState = ref(false);

const errorTitle = computed(() => {
  if (!error.value) return props.fallback;
  
  if (error.value.name === 'NetworkError') {
    return '网络连接失败';
  }
  if (error.value.name === 'AuthenticationError') {
    return '认证失败';
  }
  if (error.value.name === 'AuthorizationError') {
    return '权限不足';
  }
  if (error.value.message?.includes('timeout')) {
    return '请求超时';
  }
  
  return props.fallback;
});

const errorMessage = computed(() => {
  if (!error.value) return '';
  
  if (error.value.name === 'NetworkError') {
    return '无法连接到服务器，请检查您的网络连接后重试。';
  }
  if (error.value.message) {
    return error.value.message;
  }
  
  return '发生了未知错误，请稍后重试。';
});

function handleRetry(): void {
  error.value = null;
  hasError.value = false;
  errorCount.value = 0;
}

function handleReload(): void {
  router.push('/');
}

function toggleDetails(): void {
  showDetailsState.value = !showDetailsState.value;
}

function resetErrorCount(): void {
  errorCount.value = 0;
}

onMounted(() => {
  setTimeout(resetErrorCount, 60000);
});

onErrorCaptured((err, instance, info) => {
  console.error('Error caught by boundary:', err);
  console.error('Component:', instance);
  console.error('Error info:', info);
  
  error.value = err;
  hasError.value = true;
  errorCount.value++;
  
  if (errorCount.value >= props.maxErrors) {
    console.error('Too many errors, stopping retry attempts');
  }
  
  return false;
});
</script>

<style scoped>
.error-boundary {
  width: 100%;
  min-height: 100vh;
}

.error-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 24px;
  text-align: center;
}

.error-icon {
  font-size: 72px;
  margin-bottom: 24px;
}

.error-title {
  font-size: 24px;
  font-weight: 600;
  color: #333;
  margin: 0 0 12px;
}

.error-message {
  font-size: 16px;
  color: #666;
  max-width: 400px;
  margin: 0 0 24px;
  line-height: 1.6;
}

.error-details {
  width: 100%;
  max-width: 600px;
  margin-bottom: 24px;
  text-align: left;
}

.error-stack {
  font-family: monospace;
  font-size: 12px;
  white-space: pre-wrap;
  word-break: break-all;
  background: #f5f5f5;
  padding: 12px;
  border-radius: 4px;
  max-height: 200px;
  overflow-y: auto;
}

.error-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  justify-content: center;
  margin-bottom: 24px;
}

.error-counter {
  width: 100%;
  max-width: 400px;
}

@media (max-width: 576px) {
  .error-icon {
    font-size: 56px;
  }
  
  .error-title {
    font-size: 20px;
  }
  
  .error-message {
    font-size: 14px;
  }
  
  .error-actions {
    flex-direction: column;
    width: 100%;
  }
  
  .error-actions .ant-btn {
    width: 100%;
  }
}
</style>
