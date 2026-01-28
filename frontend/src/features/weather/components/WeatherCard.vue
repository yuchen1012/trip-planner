<template>
  <div class="weather-card" :style="{ background: backgroundGradient }">
    <div class="card-header">
      <div class="location" v-if="location">
        <span class="location-icon">📍</span>
        <span class="location-name">{{ location.name }}</span>
      </div>
      <div class="update-time" v-if="lastUpdate">
        {{ formatLastUpdate }}
      </div>
    </div>

    <div class="current-weather" v-if="currentWeather">
      <div class="weather-main">
        <div class="weather-icon">
          <span>{{ getWeatherEmoji(currentWeather.weather.main) }}</span>
        </div>
        <div class="weather-temp">
          <span class="temp-value">{{ formattedCurrentTemp }}</span>
          <span class="temp-unit">{{ temperatureUnit === 'celsius' ? '°C' : '°F' }}</span>
        </div>
      </div>

      <div class="weather-condition">
        <span class="condition-text">{{ getWeatherCondition(currentWeather.weather.main).label }}</span>
        <span class="condition-desc">{{ currentWeather.weather.description }}</span>
      </div>

      <div class="feels-like">
        体感温度 {{ formattedFeelsLike }}
      </div>
    </div>

    <div class="weather-details" v-if="currentWeather">
      <div class="detail-item">
        <span class="detail-icon">💧</span>
        <div class="detail-content">
          <span class="detail-value">{{ currentWeather.humidity }}%</span>
          <span class="detail-label">湿度</span>
        </div>
      </div>

      <div class="detail-item">
        <span class="detail-icon">💨</span>
        <div class="detail-content">
          <span class="detail-value">{{ formattedWindSpeed }}</span>
          <span class="detail-label">{{ currentWeather.wind.direction }}</span>
        </div>
      </div>

      <div class="detail-item">
        <span class="detail-icon">👁️</span>
        <div class="detail-content">
          <span class="detail-value">{{ formattedVisibility }}</span>
          <span class="detail-label">能见度</span>
        </div>
      </div>

      <div class="detail-item">
        <span class="detail-icon">🌅</span>
        <div class="detail-content">
          <span class="detail-value">{{ currentWeather.sunrise }}</span>
          <span class="detail-label">日出</span>
        </div>
      </div>
    </div>

    <div class="temperature-range" v-if="currentWeather">
      <div class="range-bar">
        <div class="range-fill" :style="{ left: '0%', right: '0%' }"></div>
        <div
          class="range-marker low"
          :style="{ left: '0%' }"
        >
          {{ formattedLowTemp }}
        </div>
        <div
          class="range-marker high"
          :style="{ left: '100%' }"
        >
          {{ formattedHighTemp }}
        </div>
      </div>
      <div class="range-labels">
        <span>最低 {{ formattedLowTemp }}</span>
        <span>最高 {{ formattedHighTemp }}</span>
      </div>
    </div>

    <div class="alerts" v-if="alerts && alerts.length > 0">
      <a-alert
        v-for="(alert, index) in alerts"
        :key="index"
        :type="getAlertType(alert.severity)"
        :message="alert.event"
        :description="alert.description"
        show-icon
        closable
      />
    </div>

    <div class="card-footer" v-if="showDetailsLink">
      <a-button type="link" size="small" @click="viewDetails">
        查看更多天气详情
      </a-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useWeatherStore } from '../../stores/weather';
import {
  getWeatherEmoji,
  getWeatherCondition,
  getBackgroundGradient,
  formatTemperature,
  formatWindSpeed,
  formatTime,
  formatDate
} from '../../services/weather.service';
import type { Weather, WeatherAlert } from '../../types/weather.types';

interface Props {
  compact?: boolean;
  showDetailsLink?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  compact: false,
  showDetailsLink: true
});

const emit = defineEmits<{
  (e: 'viewDetails'): void;
}>();

const weatherStore = useWeatherStore();

const currentWeather = computed(() => weatherStore.currentWeather);
const location = computed(() => weatherStore.location);
const alerts = computed(() => weatherStore.alerts);
const lastUpdate = computed(() => weatherStore.lastUpdate);
const temperatureUnit = computed(() => weatherStore.temperatureUnit);

const backgroundGradient = computed(() => {
  if (currentWeather.value) {
    return getBackgroundGradient(currentWeather.value);
  }
  return 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
});

const formattedCurrentTemp = computed(() => {
  if (!currentWeather.value) return '--';
  return formatTemperature(currentWeather.value.temperature.current, temperatureUnit.value);
});

const formattedFeelsLike = computed(() => {
  if (!currentWeather.value) return '--';
  return formatTemperature(currentWeather.value.temperature.feelsLike, temperatureUnit.value);
});

const formattedLowTemp = computed(() => {
  if (!currentWeather.value) return '--';
  return formatTemperature(currentWeather.value.temperature.low, temperatureUnit.value);
});

const formattedHighTemp = computed(() => {
  if (!currentWeather.value) return '--';
  return formatTemperature(currentWeather.value.temperature.high, temperatureUnit.value);
});

const formattedWindSpeed = computed(() => {
  if (!currentWeather.value) return '--';
  return formatWindSpeed(currentWeather.value.wind.speed);
});

const formattedVisibility = computed(() => {
  if (!currentWeather.value) return '--';
  if (currentWeather.value.visibility >= 1000) {
    return `${(currentWeather.value.visibility / 1000).toFixed(1)}km`;
  }
  return `${currentWeather.value.visibility}m`;
});

const formatLastUpdate = computed(() => {
  if (!lastUpdate.value) return '';
  const date = new Date(lastUpdate.value);
  return `更新于 ${date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}`;
});

function getAlertType(severity: WeatherAlert['severity']): 'error' | 'warning' | 'info' | 'success' {
  switch (severity) {
    case 'extreme':
    case 'severe':
      return 'error';
    case 'moderate':
      return 'warning';
    default:
      return 'info';
  }
}

function viewDetails(): void {
  emit('viewDetails');
}
</script>

<style scoped>
.weather-card {
  border-radius: 16px;
  padding: 20px;
  color: white;
  overflow: hidden;
  position: relative;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.location {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 16px;
  font-weight: 500;
}

.location-icon {
  font-size: 14px;
}

.update-time {
  font-size: 12px;
  opacity: 0.8;
}

.current-weather {
  margin-bottom: 20px;
}

.weather-main {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 8px;
}

.weather-icon {
  font-size: 64px;
}

.weather-temp {
  display: flex;
  align-items: flex-start;
}

.temp-value {
  font-size: 48px;
  font-weight: 300;
  line-height: 1;
}

.temp-unit {
  font-size: 18px;
  margin-top: 4px;
}

.weather-condition {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 8px;
}

.condition-text {
  font-size: 18px;
  font-weight: 500;
}

.condition-desc {
  font-size: 14px;
  opacity: 0.9;
}

.feels-like {
  font-size: 14px;
  opacity: 0.9;
}

.weather-details {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
  padding: 16px;
  background: rgba(255, 255, 255, 0.15);
  border-radius: 12px;
  margin-bottom: 16px;
}

.detail-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.detail-icon {
  font-size: 20px;
}

.detail-content {
  display: flex;
  flex-direction: column;
}

.detail-value {
  font-size: 16px;
  font-weight: 500;
}

.detail-label {
  font-size: 12px;
  opacity: 0.8;
}

.temperature-range {
  margin-bottom: 16px;
}

.range-bar {
  position: relative;
  height: 8px;
  background: rgba(255, 255, 255, 0.3);
  border-radius: 4px;
  margin-bottom: 8px;
}

.range-fill {
  position: absolute;
  top: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.6);
  border-radius: 4px;
}

.range-marker {
  position: absolute;
  top: 50%;
  transform: translate(-50%, -50%);
  font-size: 12px;
  font-weight: 500;
}

.range-labels {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  opacity: 0.9;
}

.alerts {
  margin-bottom: 16px;
}

.alerts .ant-alert {
  background: rgba(255, 255, 255, 0.9);
}

.card-footer {
  text-align: center;
}

.card-footer .ant-btn-link {
  color: white;
}

.card-footer .ant-btn-link:hover {
  color: rgba(255, 255, 255, 0.8);
}

@media (max-width: 576px) {
  .weather-icon {
    font-size: 48px;
  }

  .temp-value {
    font-size: 36px;
  }

  .weather-details {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
