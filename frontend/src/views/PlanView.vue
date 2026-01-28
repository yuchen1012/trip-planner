<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { useTripStore } from '@/stores/trip';
import { useStreaming } from '@/composables/useStreaming';
import { StreamingViewer, ThinkingProcess } from '@/features/streaming';
import { PlanOverview } from '@/features/streaming/components/PlanOverview.vue';
import { DayNavigation, DayCard } from '@/features/trip-plan';

const tripStore = useTripStore();
const streaming = useStreaming();

const isGenerating = computed(() => streaming.isConnected.value || streaming.isPaused.value);
const showStreaming = computed(() => streaming.hasContent && !tripStore.currentPlan);
const showPlan = computed(() => !!tripStore.currentPlan || (!streaming.hasContent && !streaming.isConnected.value));

const handleComplete = () => {
  console.log('Streaming completed');
};

const handleError = (error: any) => {
  console.error('Streaming error:', error);
};

onMounted(() => {
  if (streaming.hasContent && !tripStore.currentPlan) {
  }
});
</script>

<template>
  <div class="plan-view">
    <div class="page-header">
      <div class="container">
        <h1>旅行计划</h1>
      </div>
    </div>

    <div class="container">
      <div v-if="isGenerating" class="streaming-section">
        <a-card class="streaming-card">
          <template #title>
            <div class="streaming-title">
              <span>✨</span>
              AI 正在为您生成旅行计划
            </div>
          </template>
          <StreamingViewer
            :show-controls="true"
            @complete="handleComplete"
            @error="handleError"
          />
        </a-card>
      </div>

      <div v-else-if="showPlan" class="plan-section">
        <PlanOverview />
      </div>

      <div v-else class="empty-section">
        <a-empty description="请先填写旅行信息以生成计划">
          <a-button type="primary" href="/">
            去填写
          </a-button>
        </a-empty>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.plan-view {
  min-height: 100vh;
  background: #f5f5f5;
}

.page-header {
  background: #fff;
  padding: 16px 0;
  margin-bottom: 24px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);

  h1 {
    font-size: 20px;
    font-weight: 600;
    margin: 0;
    color: rgba(0, 0, 0, 0.85);
  }
}

.container {
  max-width: 1000px;
  margin: 0 auto;
  padding: 0 16px;
}

.streaming-section {
  margin-bottom: 24px;
}

.streaming-card {
  border-radius: 12px;
  overflow: hidden;
}

.streaming-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 500;
}

.plan-section {
  margin-bottom: 24px;
}

.empty-section {
  padding: 48px 24px;
  text-align: center;
  background: #fff;
  border-radius: 12px;
}
</style>
