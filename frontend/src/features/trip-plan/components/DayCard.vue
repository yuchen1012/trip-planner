<script setup lang="ts">
import { computed } from 'vue';
import type { DayPlan, Activity } from '@/types/trip.types';
import { formatDate, getWeekday, formatDuration } from '@/utils/formatters';
import { WEATHER_CONDITION_LABELS } from '@/utils/constants';

interface Props {
  day: DayPlan;
  isSelected: boolean;
  dayIndex: number;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  (e: 'select', index: number): void;
  (e: 'viewDetails', dayIndex: number): void;
}>();

const weatherIcon = computed(() => {
  const condition = props.day.weather?.condition;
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

const temperature = computed(() => {
  if (!props.day.weather) return '';
  return `${props.day.weather.temperatureLow}°C - ${props.day.weather.temperatureHigh}°C`;
});

const mainActivities = computed(() => {
  return props.day.activities.slice(0, 3);
});

const handleSelect = () => {
  emit('select', props.dayIndex);
};

const handleViewDetails = () => {
  emit('viewDetails', props.dayIndex);
};
</script>

<template>
  <a-card
    class="day-card"
    :class="{ selected: isSelected }"
    @click="handleSelect"
  >
    <template #title>
      <div class="day-header">
        <div class="day-info">
          <span class="day-number">第{{ day.dayNumber }}天</span>
          <span class="day-date">
            {{ formatDate(day.date) }} {{ getWeekday(day.date) }}
          </span>
        </div>
        <div v-if="day.weather" class="weather-info">
          <span class="weather-icon">{{ weatherIcon }}</span>
          <span class="weather-temp">{{ temperature }}</span>
        </div>
      </div>
    </template>

    <template #extra>
      <a-tag color="blue">{{ day.theme }}</a-tag>
    </template>

    <div class="activities-preview">
      <div 
        v-for="activity in mainActivities" 
        :key="activity.id"
        class="activity-item"
      >
        <span class="activity-time">{{ activity.timeSlot }}</span>
        <span class="activity-name">{{ activity.name }}</span>
      </div>
      <div v-if="day.activities.length > 3" class="more-activities">
        + 还有 {{ day.activities.length - 3 }} 个活动
      </div>
    </div>

    <div class="day-footer">
      <div class="stats">
        <span class="stat">
          <span>📍</span> {{ day.activities.length }}个景点
        </span>
        <span class="stat">
          <span>🍜</span> {{ day.restaurants.length }}家餐厅
        </span>
      </div>
      <a-button type="link" size="small" @click.stop="handleViewDetails">
        查看详情 →
      </a-button>
    </div>
  </a-card>
</template>

<style lang="scss" scoped>
.day-card {
  margin-bottom: 16px;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 2px solid transparent;

  &:hover {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  }

  &.selected {
    border-color: #1890ff;
    box-shadow: 0 4px 16px rgba(24, 144, 255, 0.2);
  }

  :deep(.ant-card-head) {
    padding: 16px 20px;
    border-bottom: 1px solid #f5f5f5;
  }

  :deep(.ant-card-body) {
    padding: 16px 20px;
  }

  :deep(.ant-card-head-title) {
    padding: 0;
  }
}

.day-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.day-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.day-number {
  font-size: 16px;
  font-weight: 600;
  color: rgba(0, 0, 0, 0.85);
}

.day-date {
  font-size: 13px;
  color: rgba(0, 0, 0, 0.45);
}

.weather-info {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
}

.weather-icon {
  font-size: 18px;
}

.weather-temp {
  color: rgba(0, 0, 0, 0.65);
  font-weight: 500;
}

.activities-preview {
  margin-bottom: 12px;
}

.activity-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 0;
  border-bottom: 1px dashed #f0f0f0;

  &:last-of-type {
    border-bottom: none;
  }
}

.activity-time {
  flex: 0 0 80px;
  font-size: 12px;
  color: #1890ff;
  font-weight: 500;
}

.activity-name {
  flex: 1;
  font-size: 14px;
  color: rgba(0, 0, 0, 0.75);
}

.more-activities {
  padding: 8px 0;
  font-size: 13px;
  color: rgba(0, 0, 0, 0.45);
  text-align: center;
}

.day-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 12px;
  border-top: 1px solid #f5f5f5;
}

.stats {
  display: flex;
  gap: 16px;
}

.stat {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  color: rgba(0, 0, 0, 0.6);
}
</style>
