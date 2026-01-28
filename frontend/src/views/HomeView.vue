<script setup lang="ts">
import { onMounted } from 'vue';
import { TripForm } from '@/features/trip-form';
import { useTripStore } from '@/stores/trip';
import { useStreaming } from '@/composables/useStreaming';

const tripStore = useTripStore();
const streaming = useStreaming();

onMounted(() => {
  tripStore.loadFromLocalStorage();
  
  if (streaming.hasContent && streaming.connectionStatus.value === 'closed') {
    streaming.stopStreaming();
  }
});
</script>

<template>
  <div class="home-view">
    <div class="hero-section">
      <h1 class="hero-title">AI 智能旅行规划</h1>
      <p class="hero-subtitle">输入您的旅行偏好，AI 将为您生成专属行程</p>
    </div>

    <div class="form-section">
      <TripForm />
    </div>

    <div class="features-section">
      <a-row :gutter="[24, 24]">
        <a-col :xs="24" :sm="8">
          <div class="feature-card">
            <span class="feature-icon">🤖</span>
            <h3>AI 智能规划</h3>
            <p>基于您的偏好，AI 自动生成最优行程</p>
          </div>
        </a-col>
        <a-col :xs="24" :sm="8">
          <div class="feature-card">
            <span class="feature-icon">🗺️</span>
            <h3>实时地图</h3>
            <p>每日行程精确标注，路线一目了然</p>
          </div>
        </a-col>
        <a-col :xs="24" :sm="8">
          <div class="feature-card">
            <span class="feature-icon">🍜</span>
            <h3>餐饮推荐</h3>
            <p>周边美食推荐，发现地道风味</p>
          </div>
        </a-col>
      </a-row>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.home-view {
  min-height: 100vh;
  background: linear-gradient(180deg, #f0f5ff 0%, #ffffff 100%);
  padding: 0 16px 48px;
}

.hero-section {
  text-align: center;
  padding: 48px 0 32px;
}

.hero-title {
  font-size: 32px;
  font-weight: 700;
  color: rgba(0, 0, 0, 0.85);
  margin: 0 0 12px;
  background: linear-gradient(135deg, #1890ff 0%, #722ed1 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.hero-subtitle {
  font-size: 16px;
  color: rgba(0, 0, 0, 0.65);
  margin: 0;
}

.form-section {
  max-width: 700px;
  margin: 0 auto 48px;
}

.features-section {
  max-width: 1000px;
  margin: 0 auto;
}

.feature-card {
  background: #fff;
  border-radius: 12px;
  padding: 24px;
  text-align: center;
  height: 100%;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
  }

  .feature-icon {
    font-size: 40px;
    display: block;
    margin-bottom: 12px;
  }

  h3 {
    font-size: 16px;
    font-weight: 600;
    color: rgba(0, 0, 0, 0.85);
    margin: 0 0 8px;
  }

  p {
    font-size: 14px;
    color: rgba(0, 0, 0, 0.45);
    margin: 0;
    line-height: 1.5;
  }
}

@media (max-width: 576px) {
  .hero-title {
    font-size: 24px;
  }

  .hero-subtitle {
    font-size: 14px;
  }
}
</style>
