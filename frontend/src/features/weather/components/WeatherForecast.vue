<template>
  <div class="weather-forecast">
    <div class="forecast-header">
      <h3 class="header-title">天气预报</h3>
      <div class="header-actions">
        <a-radio-group v-model:value="viewMode" size="small">
          <a-radio-button value="daily">逐日</a-radio-button>
          <a-radio-button value="hourly">逐时</a-radio-button>
        </a-radio-group>
        <a-button type="text" size="small" @click="toggleUnit">
          {{ temperatureUnit === 'celsius' ? '°C' : '°F' }}
        </a-button>
      </div>
    </div>

    <div v-if="loading" class="loading-state">
      <a-spin size="small" />
      <span>加载天气数据...</span>
    </div>

    <div v-else-if="error" class="error-state">
      <a-result
        status="error"
        :title="error"
        sub-title="无法加载天气预报"
      >
        <template #extra>
          <a-button type="primary" size="small" @click="retry">重试</a-button>
        </template>
      </a-result>
    </div>

    <div v-else-if="!dailyWeather.length && !hourlyWeather.length" class="empty-state">
      <a-empty description="暂无天气预报数据" />
    </div>

    <div v-else class="forecast-content">
      <div v-if="viewMode === 'daily'" class="daily-view">
        <div class="daily-timeline">
          <div
            v-for="(day, index) in dailyWeather"
            :key="index"
            class="day-item"
            :class="{ selected: selectedDayIndex === index }"
            @click="selectDay(index)"
          >
            <div class="day-date">{{ formatDate(day.date) }}</div>
            <div class="day-icon">
              <span>{{ getWeatherEmoji }}</span>
            </div>
           (day.weather.main) <div class="day-temps">
              <span class="temp-high">{{ formattedHighTemp(day.temperature.high) }}</span>
              <span class="temp-low">{{ formattedLowTemp(day.temperature.low) }}</span>
            </div>
            <div class="day-condition">
              {{ getWeatherCondition(day.weather.main).label }}
            </div>
            <div class="day-precip" v-if="day.precipitation !== undefined">
              💧 {{ day.precipitation }}%
            </div>
          </div>
        </div>

        <div class="selected-day-detail" v-if="selectedDayWeather">
          <div class="detail-header">
            <h4>{{ formatDate(selectedDayWeather.date, 'long') }}</h4>
            <span class="weekday">{{ formatDate(selectedDayWeather.date, 'weekday') }}</span>
          </div>

          <div class="detail-weather">
            <span class="detail-icon">{{ getWeatherEmoji(selectedDayWeather.weather.main) }}</span>
            <span class="detail-temp">{{ formattedHighTemp(selectedDayWeather.temperature.high) }}</span>
            <span class="detail-condition">{{ selectedDayWeather.weather.description }}</span>
          </div>

          <div class="detail-grid">
            <div class="grid-item">
              <span class="grid-label">最高/最低</span>
              <span class="grid-value">
                {{ formattedHighTemp(selectedDayWeather.temperature.high) }} /
                {{ formattedLowTemp(selectedDayWeather.temperature.low) }}
              </span>
            </div>
            <div class="grid-item">
              <span class="grid-label">湿度</span>
              <span class="grid-value">{{ selectedDayWeather.humidity }}%</span>
            </div>
            <div class="grid-item">
              <span class="grid-label">风速</span>
              <span class="grid-value">{{ selectedDayWeather.wind.direction }} {{ formattedWindSpeed(selectedDayWeather.wind.speed) }}</span>
            </div>
            <div class="grid-item">
              <span class="grid-label">日出</span>
              <span class="grid-value">{{ selectedDayWeather.sunrise }}</span>
            </div>
          </div>

          <div class="travel-advice">
            <span class="advice-label">出行建议</span>
            <p>{{ getTravelAdvice(selectedDayWeather) }}</p>
          </div>
        </div>
      </div>

      <div v-if="viewMode === 'hourly'" class="hourly-view">
        <div class="hourly-timeline">
          <div
            v-for="(hour, index) in displayedHourlyWeather"
            :key="index"
            class="hour-item"
          >
            <div class="hour-time">{{ formatHourTime(hour.time) }}</div>
            <div class="hour-icon">
              <span>{{ getWeatherEmoji(hour.weather.main) }}</span>
            </div>
            <div class="hour-temp">{{ formattedTemp(hour.temperature) }}</div>
            <div class="hour-precip" v-if="hour.precipitation !== undefined">
              💧 {{ hour.precipitation }}%
            </div>
          </div>
        </div>

        <div class="hourly-chart" v-if="showChart && hourlyWeather.length > 0">
          <div class="chart-container">
            <svg class="temp-chart" :viewBox="`0 0 ${chartWidth} ${chartHeight}`" preserveAspectRatio="none">
              <defs>
                <linearGradient id="tempGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stop-color="#ff6b00" />
                  <stop offset="100%" stop-color="#1890ff" />
                </linearGradient>
              </defs>
              <path
                :d="temperaturePath"
                fill="none"
                stroke="url(#tempGradient)"
                stroke-width="2"
              />
              <g class="chart-dots">
                <circle
                  v-for="(point, index) in chartPoints"
                  :key="index"
                  :cx="point.x"
                  :cy="point.y"
                  r="4"
                  fill="#ff6b00"
                />
              </g>
            </svg>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import { message } from 'ant-design-vue';
import { useWeatherStore } from '../../stores/weather';
import {
  getWeatherEmoji,
  getWeatherCondition,
  formatTemperature,
  formatWindSpeed,
  formatDate,
  getTravelAdvice
} from '../../services/weather.service';
import type { Weather, HourlyWeather } from '../../types/weather.types';

interface Props {
  city?: string;
  coordinates?: [number, number];
  days?: number;
  showChart?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  days: 7,
  showChart: true
});

const emit = defineEmits<{
  (e: 'select', weather: Weather): void;
  (e: 'loadMore'): void;
}>();

const weatherStore = useWeatherStore();

const viewMode = ref<'daily' | 'hourly'>('daily');
const selectedDayIndex = ref(0);

const loading = computed(() => weatherStore.isLoading);
const error = computed(() => weatherStore.error);
const dailyWeather = computed(() => weatherStore.dailyWeather);
const hourlyWeather = computed(() => weatherStore.hourlyWeather);
const temperatureUnit = computed(() => weatherStore.temperatureUnit);

const selectedDayWeather = computed(() => {
  if (dailyWeather.value.length > 0) {
    return dailyWeather.value[selectedDayIndex.value];
  }
  return null;
});

const displayedHourlyWeather = computed(() => {
  const now = new Date();
  const currentHour = now.getHours();
  return hourlyWeather.value.filter((_, index) => index < 24);
});

const chartWidth = 300;
const chartHeight = 100;

const chartPoints = computed(() => {
  if (hourlyWeather.value.length < 2) return [];

  const temps = hourlyWeather.value.map(h => h.temperature);
  const minTemp = Math.min(...temps);
  const maxTemp = Math.max(...temps);
  const range = maxTemp - minTemp || 1;

  return hourlyWeather.value.slice(0, 24).map((hour, index) => {
    const x = (index / 23) * chartWidth;
    const normalizedTemp = (hour.temperature - minTemp) / range;
    const y = chartHeight - (normalizedTemp * chartHeight * 0.8) - chartHeight * 0.1;
    return { x, y, temp: hour.temperature };
  });
});

const temperaturePath = computed(() => {
  if (chartPoints.value.length < 2) return '';
  const points = chartPoints.value;
  let path = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i++) {
    path += ` L ${points[i].x} ${points[i].y}`;
  }
  return path;
});

function formattedTemp(celsius: number): string {
  return formatTemperature(celsius, temperatureUnit.value);
}

function formattedHighTemp(celsius: number): string {
  return formatTemperature(celsius, temperatureUnit.value);
}

function formattedLowTemp(celsius: number): string {
  return formatTemperature(celsius, temperatureUnit.value);
}

function formattedWindSpeed(kmh: number): string {
  return formatWindSpeed(kmh);
}

function formatHourTime(timeStr: string): string {
  const date = new Date(timeStr);
  return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
}

function toggleUnit(): void {
  weatherStore.toggleTemperatureUnit();
}

function selectDay(index: number): void {
  selectedDayIndex.value = index;
  if (dailyWeather.value[index]) {
    emit('select', dailyWeather.value[index]);
  }
}

function retry(): void {
  loadForecast();
}

async function loadForecast(): Promise<void> {
  try {
    await weatherStore.getForecast(props.city, props.coordinates, props.days);
    await weatherStore.getHourly(props.city, props.coordinates);
  } catch {
    message.error('加载天气预报失败');
  }
}

onMounted(() => {
  loadForecast();
});

watch(() => [props.city, props.coordinates], () => {
  loadForecast();
});
</script>

<style scoped>
.weather-forecast {
  width: 100%;
}

.forecast-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.header-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 8px;
}

.loading-state,
.error-state,
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 32px;
  gap: 12px;
  color: #999;
}

.daily-view {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.daily-timeline {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding: 8px 0;
}

.day-item {
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background: #fafafa;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
  min-width: 80px;
}

.day-item:hover {
  background: #f0f0f0;
}

.day-item.selected {
  background: #e6f7ff;
  border: 1px solid #1890ff;
}

.day-date {
  font-size: 12px;
  color: #666;
  white-space: nowrap;
}

.day-icon {
  font-size: 28px;
}

.day-temps {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.temp-high {
  font-size: 16px;
  font-weight: 600;
  color: #ff6b00;
}

.temp-low {
  font-size: 14px;
  color: #1890ff;
}

.day-condition {
  font-size: 12px;
  color: #666;
  text-align: center;
}

.day-precip {
  font-size: 12px;
  color: #1890ff;
}

.selected-day-detail {
  background: #fafafa;
  border-radius: 12px;
  padding: 16px;
}

.detail-header {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin-bottom: 12px;
}

.detail-header h4 {
  font-size: 16px;
  font-weight: 600;
  margin: 0;
}

.weekday {
  font-size: 14px;
  color: #666;
}

.detail-weather {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.detail-icon {
  font-size: 48px;
}

.detail-temp {
  font-size: 32px;
  font-weight: 300;
  color: #ff6b00;
}

.detail-condition {
  font-size: 14px;
  color: #666;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin-bottom: 16px;
}

.grid-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.grid-label {
  font-size: 12px;
  color: #999;
}

.grid-value {
  font-size: 14px;
  color: #333;
}

.travel-advice {
  padding: 12px;
  background: #fff7e6;
  border-radius: 8px;
}

.advice-label {
  font-size: 12px;
  color: #d46b08;
  font-weight: 500;
}

.travel-advice p {
  margin: 8px 0 0;
  font-size: 14px;
  color: #333;
}

.hourly-view {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.hourly-timeline {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding: 8px 0;
}

.hour-item {
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 8px 12px;
  background: #fafafa;
  border-radius: 8px;
  min-width: 60px;
}

.hour-time {
  font-size: 12px;
  color: #666;
}

.hour-icon {
  font-size: 24px;
}

.hour-temp {
  font-size: 14px;
  font-weight: 600;
  color: #ff6b00;
}

.hour-precip {
  font-size: 11px;
  color: #1890ff;
}

.hourly-chart {
  padding: 16px;
  background: #fafafa;
  border-radius: 12px;
}

.chart-container {
  width: 100%;
  height: 100px;
}

.temp-chart {
  width: 100%;
  height: 100%;
}

@media (max-width: 768px) {
  .daily-timeline {
    gap: 4px;
  }

  .day-item {
    min-width: 70px;
    padding: 8px 12px;
  }

  .detail-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
