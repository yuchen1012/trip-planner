<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useTripStore } from '@/stores/trip';
import { DayNavigation, DayCard } from '@/features/trip-plan';
import { formatDate, getWeekday, formatDuration, formatTemperature } from '@/utils/formatters';
import { WEATHER_CONDITION_LABELS, CUISINE_TYPE_LABELS } from '@/utils/constants';
import type { DayPlan } from '@/types/trip.types';

const route = useRoute();
const router = useRouter();
const tripStore = useTripStore();

const dayIndex = computed(() => {
  const index = parseInt(route.params.dayIndex as string, 10);
  return isNaN(index) ? 0 : Math.max(0, index);
});

const currentDay = computed(() => tripStore.currentPlan?.days[dayIndex.value]);
const totalDays = computed(() => tripStore.currentPlan?.days.length || 0);

const handleBack = () => {
  router.push('/plan');
};

const handlePrevDay = () => {
  if (dayIndex.value > 0) {
    router.push(`/day/${dayIndex.value - 1}`);
  }
};

const handleNextDay = () => {
  if (dayIndex.value < totalDays.value - 1) {
    router.push(`/day/${dayIndex.value + 1}`);
  }
};

const weatherIcon = computed(() => {
  const condition = currentDay.value?.weather?.condition;
  const icons: Record<string, string> = {
    sunny: '☀️',
    cloudy: '☁️',
    rainy: '🌧️',
    snowy: '❄️',
    stormy: '⛈️',
    windy: '💨',
    foggy: '🌫️'
  };
  return icons[condition || 'sunny'];
});

onMounted(() => {
  if (!tripStore.currentPlan) {
    router.push('/');
  }
});
</script>

<template>
  <div class="day-detail-view">
    <div class="page-header">
      <a-button type="link" @click="handleBack">
        <template #icon>←</template>
        返回行程概览
      </a-button>
    </div>

    <div v-if="!currentDay" class="empty-state">
      <a-spin />
    </div>

    <template v-else>
      <div class="day-header-section">
        <div class="day-title">
          <h1>第{{ currentDay.dayNumber }}天 - {{ currentDay.theme }}</h1>
          <p class="day-date">
            {{ formatDate(currentDay.date) }} {{ getWeekday(currentDay.date) }}
          </p>
        </div>
        
        <div class="day-navigation-controls">
          <a-button 
            :disabled="dayIndex === 0" 
            @click="handlePrevDay"
          >
            ← 上一天
          </a-button>
          <span class="day-indicator">
            {{ dayIndex + 1 }} / {{ totalDays }}
          </span>
          <a-button 
            :disabled="dayIndex === totalDays - 1" 
            @click="handleNextDay"
          >
            下一天 →
          </a-button>
        </div>
      </div>

      <div class="content-section">
        <a-row :gutter="24">
          <a-col :xs="24" :lg="16">
            <div class="main-content">
              <a-card title="行程安排" class="section-card">
                <div class="timeline">
                  <div 
                    v-for="activity in currentDay.activities" 
                    :key="activity.id"
                    class="timeline-item"
                  >
                    <div class="timeline-time">{{ activity.timeSlot }}</div>
                    <div class="timeline-content">
                      <h4>{{ activity.name }}</h4>
                      <p>{{ activity.description }}</p>
                      <div class="activity-meta">
                        <a-tag>{{ activity.type }}</a-tag>
                        <span>预计 {{ formatDuration(activity.duration) }}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </a-card>
            </div>
          </a-col>

          <a-col :xs="24" :lg="8">
            <div class="side-content">
              <a-card title="天气信息" class="section-card">
                <div class="weather-display">
                  <span class="weather-icon">{{ weatherIcon }}</span>
                  <div class="weather-details">
                    <p class="temp">
                      {{ currentDay.weather.temperatureLow }}°C - {{ currentDay.weather.temperatureHigh }}°C
                    </p>
                    <p class="condition">
                      {{ WEATHER_CONDITION_LABELS[currentDay.weather.condition] }}
                    </p>
                    <p v-if="currentDay.weather.precipitationProbability > 0" class="rain">
                      降水概率: {{ (currentDay.weather.precipitationProbability * 100).toFixed(0) }}%
                    </p>
                  </div>
                </div>
              </a-card>

              <a-card title="餐饮推荐" class="section-card">
                <div class="restaurant-list">
                  <div 
                    v-for="restaurant in currentDay.restaurants" 
                    :key="restaurant.id"
                    class="restaurant-item"
                  >
                    <h4>{{ restaurant.name }}</h4>
                    <p class="cuisine">
                      <a-tag size="small">{{ CUISINE_TYPE_LABELS[restaurant.cuisineType] }}</a-tag>
                      <span class="price">
                        {{ '¥'.repeat(restaurant.priceLevel) }}
                      </span>
                    </p>
                    <p class="rating">⭐ {{ restaurant.rating }} ({{ restaurant.reviewCount }}条评价)</p>
                    <p class="distance">距景点约 {{ restaurant.distance }}km</p>
                  </div>
                </div>
              </a-card>

              <a-card title="交通选择" class="section-card">
                <div class="transport-list">
                  <div 
                    v-for="transport in currentDay.transportationOptions" 
                    :key="transport.id"
                    class="transport-item"
                  >
                    <a-tag :color="transport.mode === 'walking' ? 'green' : 'blue'">
                      {{ transport.mode === 'walking' ? '🚶 步行' : '🚌 ' + transport.mode }}
                    </a-tag>
                    <span class="duration">{{ Math.round(transport.estimatedDuration / 60) }}分钟</span>
                    <span class="cost">¥{{ transport.estimatedCost }}</span>
                  </div>
                </div>
              </a-card>
            </div>
          </a-col>
        </a-row>
      </div>
    </template>
  </div>
</template>

<style lang="scss" scoped>
.day-detail-view {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 48px;
}

.page-header {
  background: #fff;
  padding: 16px 24px;
  margin-bottom: 24px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
}

.day-header-section {
  max-width: 1200px;
  margin: 0 auto 24px;
  padding: 0 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
}

.day-title {
  h1 {
    font-size: 24px;
    font-weight: 600;
    margin: 0 0 4px;
    color: rgba(0, 0, 0, 0.85);
  }

  .day-date {
    font-size: 14px;
    color: rgba(0, 0, 0, 0.45);
    margin: 0;
  }
}

.day-navigation-controls {
  display: flex;
  align-items: center;
  gap: 16px;
}

.day-indicator {
  font-size: 14px;
  color: rgba(0, 0, 0, 0.65);
  min-width: 60px;
  text-align: center;
}

.content-section {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 16px;
}

.section-card {
  margin-bottom: 16px;
  border-radius: 8px;

  :deep(.ant-card-head) {
    border-bottom: 1px solid #f0f0f0;
  }
}

.timeline {
  position: relative;
  padding-left: 24px;

  &::before {
    content: '';
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    width: 2px;
    background: #e8e8e8;
  }
}

.timeline-item {
  position: relative;
  padding-bottom: 24px;

  &:last-child {
    padding-bottom: 0;
  }

  &::before {
    content: '';
    position: absolute;
    left: -28px;
    top: 4px;
    width: 10px;
    height: 10px;
    background: #1890ff;
    border-radius: 50%;
    border: 2px solid #fff;
    box-shadow: 0 0 0 2px #1890ff;
  }
}

.timeline-time {
  font-size: 12px;
  color: #1890ff;
  font-weight: 500;
  margin-bottom: 4px;
}

.timeline-content {
  h4 {
    font-size: 15px;
    font-weight: 500;
    margin: 0 0 4px;
    color: rgba(0, 0, 0, 0.85);
  }

  p {
    font-size: 13px;
    color: rgba(0, 0, 0, 0.65);
    margin: 0 0 8px;
    line-height: 1.5;
  }
}

.activity-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 12px;
  color: rgba(0, 0, 0, 0.45);
}

.weather-display {
  display: flex;
  align-items: center;
  gap: 16px;

  .weather-icon {
    font-size: 48px;
  }

  .weather-details {
    flex: 1;

    .temp {
      font-size: 24px;
      font-weight: 600;
      margin: 0 0 4px;
      color: rgba(0, 0, 0, 0.85);
    }

    .condition,
    .rain {
      font-size: 13px;
      color: rgba(0, 0, 0, 0.65);
      margin: 0;
    }
  }
}

.restaurant-item {
  padding: 12px 0;
  border-bottom: 1px solid #f5f5f5;

  &:last-child {
    border-bottom: none;
  }

  h4 {
    font-size: 14px;
    font-weight: 500;
    margin: 0 0 4px;
    color: rgba(0, 0, 0, 0.85);
  }

  .cuisine {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0 0 4px;
  }

  .price {
    color: #faad14;
  }

  .rating,
  .distance {
    font-size: 12px;
    color: rgba(0, 0, 0, 0.45);
    margin: 0;
  }
}

.transport-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 0;

  .duration {
    flex: 1;
    font-size: 13px;
    color: rgba(0, 0, 0, 0.65);
  }

  .cost {
    font-size: 13px;
    font-weight: 500;
    color: #faad14;
  }
}

.empty-state {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 300px;
}

@media (max-width: 768px) {
  .day-header-section {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
