<template>
  <div class="route-display">
    <div class="route-header">
      <h3 class="route-title">路线规划</h3>
      <div class="route-tabs">
        <a-radio-group v-model:value="travelMode" @change="handleModeChange">
          <a-radio-button value="driving">
            <span class="mode-icon">🚗</span>
            驾车
          </a-radio-button>
          <a-radio-button value="walking">
            <span class="mode-icon">🚶</span>
            步行
          </a-radio-button>
          <a-radio-button value="transit">
            <span class="mode-icon">🚌</span>
            公交
          </a-radio-button>
          <a-radio-button value="bicycling">
            <span class="mode-icon">🚴</span>
            骑行
          </a-radio-button>
        </a-radio-group>
      </div>
    </div>

    <div v-if="!hasRoute" class="route-setup">
      <a-card :bordered="false" class="setup-card">
        <template #title>
          <span>设置起点和终点</span>
        </template>
        
        <div class="route-inputs">
          <div class="input-group start-input">
            <span class="input-marker start">起</span>
            <a-input
              v-model:value="startPoint"
              placeholder="输入起点地址或点击地图选择"
              allow-clear
              @focus="setInputFocus('start')"
            >
              <template #prefix>
                <a-button
                  type="text"
                  size="small"
                  @click="useCurrentLocation"
                >
                  📍
                </a-button>
              </template>
            </a-input>
          </div>

          <div class="input-group end-input">
            <span class="input-marker end">终</span>
            <a-input
              v-model:value="endPoint"
              placeholder="输入终点地址"
              allow-clear
              @focus="setInputFocus('end')"
            />
          </div>

          <a-button
            type="primary"
            block
            :loading="isCalculating"
            :disabled="!canCalculate"
            @click="calculateRoute"
          >
            计算路线
          </a-button>
        </div>

        <div v-if="inputFocus === 'start'" class="map-picker-hint">
          <a-alert
            message="提示"
            description="点击地图选择起点位置"
            type="info"
            show-icon
            closable
          />
        </div>
      </a-card>
    </div>

    <div v-else class="route-result">
      <div class="route-info">
        <div class="route-summary">
          <div class="summary-item">
            <span class="summary-label">距离</span>
            <span class="summary-value">{{ formatDistance(route?.distance) }}</span>
          </div>
          <div class="summary-item">
            <span class="summary-label">预计时间</span>
            <span class="summary-value">{{ formatDuration(route?.duration) }}</span>
          </div>
          <div class="summary-item">
            <span class="summary-label">费用</span>
            <span class="summary-value">{{ formatCost(route?.cost) }}</span>
          </div>
        </div>
      </div>

      <div class="route-actions">
        <a-button @click="clearRoute">
          <template #icon>
            <span>🗑️</span>
          </template>
          清除路线
        </a-button>
        <a-button @click="reverseRoute">
          <template #icon>
            <span>🔄</span>
          </template>
          交换起终点
        </a-button>
        <a-button @click="shareRoute">
          <template #icon>
            <span>📤</span>
          </template>
          分享
        </a-button>
      </div>

      <div v-if="routeSteps && routeSteps.length > 0" class="route-steps">
        <div class="steps-header">路线详情</div>
        <div class="steps-list">
          <div
            v-for="(step, index) in routeSteps"
            :key="index"
            class="step-item"
            :class="{ highlight: step.maneuver }"
            @click="highlightStep(index)"
          >
            <div class="step-icon">
              <span>{{ getStepIcon(step.maneuver) }}</span>
            </div>
            <div class="step-content">
              <div class="step-instruction" v-html="step.instruction"></div>
              <div class="step-meta">
                <span v-if="step.distance" class="step-distance">
                  {{ formatStepDistance(step.distance) }}
                </span>
                <span v-if="step.duration" class="step-duration">
                  约{{ formatStepDuration(step.duration) }}
                </span>
              </div>
            </div>
            <div v-if="index < routeSteps.length - 1" class="step-connector"></div>
          </div>
        </div>
      </div>

      <div v-if="alternativeRoutes.length > 1" class="alternative-routes">
        <div class="alternatives-header">
          <span>其他路线</span>
        </div>
        <div class="alternatives-list">
          <div
            v-for="(alt, index) in alternativeRoutes.slice(1)"
            :key="index"
            class="alternative-item"
            :class="{ selected: selectedAlternative === index }"
            @click="selectAlternative(index)"
          >
            <div class="alt-info">
              <span class="alt-name">路线 {{ index + 1 }}</span>
              <span class="alt-meta">
                {{ formatDistance(alt.distance) }} · {{ formatDuration(alt.duration) }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-if="error" class="route-error">
      <a-alert type="error" :message="error" show-icon closable @close="clearError" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { message } from 'ant-design-vue';
import { useMapStore } from '../../stores/map';
import type { MapRoute } from '../../types/map.types';

interface RouteStep {
  instruction: string;
  distance: number;
  duration: number;
  maneuver?: string;
}

interface Props {
  autoCalculate?: boolean;
  showAlternatives?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  autoCalculate: false,
  showAlternatives: true
});

const emit = defineEmits<{
  (e: 'routeCalculated', route: MapRoute): void;
  (e: 'routeCleared'): void;
  (e: 'error', error: string): void;
}>();

const mapStore = useMapStore();

const travelMode = ref<'driving' | 'walking' | 'transit' | 'bicycling'>('driving');
const startPoint = ref('');
const endPoint = ref('');
const inputFocus = ref<'start' | 'end' | null>(null);
const isCalculating = ref(false);
const error = ref<string | null>(null);
const routeSteps = ref<RouteStep[]>([]);
const alternativeRoutes = ref<MapRoute[]>([]);
const selectedAlternative = ref<number>(-1);

const hasRoute = computed(() => mapStore.routes.length > 0);
const route = computed(() => mapStore.routes[0] || null);

const canCalculate = computed(() => {
  return (startPoint.value.trim() || mapStore.center) && endPoint.value.trim();
});

async function calculateRoute(): Promise<void> {
  if (!endPoint.value.trim()) {
    message.warning('请输入终点地址');
    return;
  }

  isCalculating.value = true;
  error.value = null;

  try {
    let origin: [number, number];

    if (startPoint.value.trim()) {
      const startGeocode = await mapStore.geocode(startPoint.value);
      if (!startGeocode) {
        throw new Error('无法解析起点地址');
      }
      origin = [startGeocode.lng, startGeocode.lat];
    } else {
      origin = mapStore.center;
    }

    const endGeocode = await mapStore.geocode(endPoint.value);
    if (!endGeocode) {
      throw new Error('无法解析终点地址');
    }
    const destination: [number, number] = [endGeocode.lng, endGeocode.lat];

    mapStore.clearRoutes();

    if (travelMode.value === 'driving') {
      const result = await mapStore.getDrivingRoute(origin, destination);
      if (result) {
        emit('routeCalculated', result);
        parseRouteSteps(result);
      }
    } else {
      message.info(`${getModeLabel(travelMode.value)}路线规划功能开发中`);
    }
  } catch (e) {
    const errorMessage = e instanceof Error ? e.message : '路线计算失败';
    error.value = errorMessage;
    emit('error', errorMessage);
  } finally {
    isCalculating.value = false;
  }
}

function parseRouteSteps(routeData: MapRoute): void {
  routeSteps.value = [
    {
      instruction: `从起点出发前往${endPoint.value}`,
      distance: routeData.distance || 0,
      duration: routeData.duration || 0
    }
  ];
}

function handleModeChange(): void {
  if (hasRoute.value) {
    calculateRoute();
  }
}

function setInputFocus(focus: 'start' | 'end' | null): void {
  inputFocus.value = focus;
}

async function useCurrentLocation(): Promise<void> {
  if (!navigator.geolocation) {
    message.warning('您的浏览器不支持定位服务');
    return;
  }

  try {
    const position = await navigator.geolocation.getCurrentPosition();
    const lng = position.coords.longitude;
    const lat = position.coords.latitude;

    startPoint.value = '我的位置';
    mapStore.setCenter(lng, lat);
    message.success('已选择您的位置为起点');
  } catch {
    message.error('获取位置失败');
  }
}

function clearRoute(): void {
  mapStore.clearRoutes();
  routeSteps.value = [];
  alternativeRoutes.value = [];
  selectedAlternative.value = -1;
  emit('routeCleared');
}

function reverseRoute(): void {
  const temp = startPoint.value;
  startPoint.value = endPoint.value;
  endPoint.value = temp;

  if (hasRoute.value && route.value) {
    const reversedRoute: MapRoute = {
      ...route.value,
      id: `route-reversed-${Date.now()}`,
      startPoint: route.value.endPoint,
      endPoint: route.value.startPoint
    };
    mapStore.clearRoutes();
    mapStore.addRoute(reversedRoute);
  }
}

function shareRoute(): void {
  if (!route.value) return;

  const shareText = `从 ${startPoint.value || '起点'} 到 ${endPoint.value}：` +
    `${formatDistance(route.value.distance)}，约 ${formatDuration(route.value.duration)}`;

  if (navigator.share) {
    navigator.share({
      title: '旅行路线分享',
      text: shareText
    });
  } else {
    navigator.clipboard.writeText(shareText);
    message.success('路线信息已复制到剪贴板');
  }
}

function highlightStep(index: number): void {
  message.info(`步骤 ${index + 1}`);
}

function selectAlternative(index: number): void {
  selectedAlternative.value = index;
  if (alternativeRoutes.value[index + 1]) {
    mapStore.clearRoutes();
    mapStore.addRoute(alternativeRoutes.value[index + 1]);
  }
}

function clearError(): void {
  error.value = null;
}

function getModeLabel(mode: string): string {
  const labels: Record<string, string> = {
    driving: '驾车',
    walking: '步行',
    transit: '公交',
    bicycling: '骑行'
  };
  return labels[mode] || mode;
}

function getStepIcon(maneuver?: string): string {
  const icons: Record<string, string> = {
    turn_left: '⬅️',
    turn_right: '➡️',
    turn_slight_left: '↩️',
    turn_slight_right: '↪️',
    uturn: '🔄',
    ramp_left: '↖️',
    ramp_right: '↗️',
    merge: '➕',
    fork_left: '⬅️',
    fork_right: '➡️',
    end: '🏁',
    default: '➡️'
  };
  return icons[maneuver || 'default'] || icons.default;
}

function formatDistance(meters?: number): string {
  if (!meters) return '未知';
  if (meters < 1000) {
    return `${Math.round(meters)}米`;
  }
  return `${(meters / 1000).toFixed(1)}公里`;
}

function formatDuration(seconds?: number): string {
  if (!seconds) return '未知';
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  
  if (hours > 0) {
    return `${hours}小时${minutes}分钟`;
  }
  return `${minutes}分钟`;
}

function formatCost(yuan?: number): string {
  if (!yuan) return '免费';
  return `¥${yuan.toFixed(2)}`;
}

function formatStepDistance(meters: number): string {
  if (meters < 1000) {
    return `${Math.round(meters)}m`;
  }
  return `${(meters / 1000).toFixed(1)}km`;
}

function formatStepDuration(seconds: number): string {
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) {
    return `${minutes}分钟`;
  }
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return `${hours}小时${remainingMinutes}分钟`;
}
</script>

<style scoped>
.route-display {
  width: 100%;
}

.route-header {
  margin-bottom: 16px;
}

.route-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin-bottom: 12px;
}

.route-tabs {
  overflow-x: auto;
}

.route-setup {
  margin-bottom: 16px;
}

.setup-card {
  border-radius: 8px;
}

.route-inputs {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.input-group {
  display: flex;
  align-items: center;
  gap: 8px;
}

.input-marker {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  font-size: 12px;
  font-weight: 600;
  color: white;
}

.input-marker.start {
  background: #52c41a;
}

.input-marker.end {
  background: #ff4d4f;
}

.start-input {
  flex: 1;
}

.end-input {
  flex: 1;
}

.map-picker-hint {
  margin-top: 12px;
}

.route-result {
  background: #fafafa;
  border-radius: 8px;
  padding: 16px;
}

.route-info {
  margin-bottom: 16px;
}

.route-summary {
  display: flex;
  gap: 24px;
  padding: 16px;
  background: white;
  border-radius: 8px;
}

.summary-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.summary-label {
  font-size: 12px;
  color: #999;
}

.summary-value {
  font-size: 18px;
  font-weight: 600;
  color: #1890ff;
}

.route-actions {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
}

.route-steps {
  background: white;
  border-radius: 8px;
  overflow: hidden;
}

.steps-header {
  padding: 12px 16px;
  font-weight: 500;
  border-bottom: 1px solid #f0f0f0;
}

.steps-list {
  max-height: 300px;
  overflow-y: auto;
}

.step-item {
  position: relative;
  display: flex;
  gap: 12px;
  padding: 12px 16px;
  cursor: pointer;
  transition: background 0.2s ease;
}

.step-item:hover {
  background: #f5f5f5;
}

.step-item.highlight {
  background: #e6f7ff;
}

.step-icon {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f0f0f0;
  border-radius: 50%;
  font-size: 16px;
  flex-shrink: 0;
}

.step-content {
  flex: 1;
}

.step-instruction {
  font-size: 14px;
  color: #333;
  line-height: 1.5;
}

.step-meta {
  display: flex;
  gap: 12px;
  margin-top: 4px;
  font-size: 12px;
  color: #999;
}

.step-connector {
  position: absolute;
  left: 30px;
  top: 48px;
  bottom: 0;
  width: 2px;
  background: #e8e8e8;
}

.alternative-routes {
  margin-top: 16px;
  background: white;
  border-radius: 8px;
  overflow: hidden;
}

.alternatives-header {
  padding: 12px 16px;
  font-weight: 500;
  border-bottom: 1px solid #f0f0f0;
}

.alternatives-list {
  padding: 8px;
}

.alternative-item {
  padding: 12px;
  border-radius: 4px;
  cursor: pointer;
  transition: background 0.2s ease;
}

.alternative-item:hover {
  background: #f5f5f5;
}

.alternative-item.selected {
  background: #e6f7ff;
}

.alt-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.alt-name {
  font-weight: 500;
}

.alt-meta {
  font-size: 12px;
  color: #999;
}

.route-error {
  margin-top: 16px;
}

@media (max-width: 768px) {
  .route-summary {
    flex-wrap: wrap;
    gap: 16px;
  }

  .route-actions {
    flex-wrap: wrap;
  }
}
</style>
