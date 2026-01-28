<template>
  <div class="map-viewer">
    <div ref="mapContainer" class="map-container" :id="containerId"></div>
    
    <div v-if="showControls" class="map-controls">
      <div class="control-group">
        <button class="map-btn" @click="handleZoomIn" title="放大">
          <span>+</span>
        </button>
        <button class="map-btn" @click="handleZoomOut" title="缩小">
          <span>−</span>
        </button>
        <button class="map-btn" @click="handleReset" title="重置视图">
          <span>⌖</span>
        </button>
      </div>
      
      <div class="control-group">
        <button 
          class="map-btn" 
          :class="{ active: mapType === 'roadmap' }" 
          @click="setMapType('roadmap')"
          title="街道图"
        >
          <span>🗺️</span>
        </button>
        <button 
          class="map-btn" 
          :class="{ active: mapType === 'satellite' }" 
          @click="setMapType('satellite')"
          title="卫星图"
        >
          <span>🛰️</span>
        </button>
      </div>
    </div>

    <div v-if="showLocationButton" class="location-button">
      <button class="map-btn" @click="handleCenterOnUser" title="定位到我的位置">
        <span>📍</span>
      </button>
    </div>

    <div v-if="loading" class="map-loading">
      <div class="loading-spinner"></div>
      <span>地图加载中...</span>
    </div>

    <div v-if="error" class="map-error">
      <span>{{ error }}</span>
      <button @click="retryInit">重试</button>
    </div>

    <div v-if="markers.length > 0" class="map-legend">
      <div class="legend-item">
        <span class="legend-icon attraction"></span>
        <span>景点</span>
      </div>
      <div class="legend-item">
        <span class="legend-icon hotel"></span>
        <span>酒店</span>
      </div>
      <div class="legend-item">
        <span class="legend-icon restaurant"></span>
        <span>餐饮</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, computed } from 'vue';
import { useMapStore } from '../../stores/map';
import { useMap } from '../composables/useMap';

interface Props {
  containerId?: string;
  showControls?: boolean;
  showLocationButton?: boolean;
  initialCenter?: [number, number];
  initialZoom?: number;
  autoFitBounds?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  containerId: 'amap-container',
  showControls: true,
  showLocationButton: true,
  initialCenter: () => [116.397428, 39.90923],
  initialZoom: 12,
  autoFitBounds: true
});

const emit = defineEmits<{
  (e: 'markerClick', markerId: string): void;
  (e: 'mapClick', position: [number, number]): void;
  (e: 'zoomChange', zoom: number): void;
  (e: 'centerChange', center: [number, number]): void;
  (e: 'ready'): void;
  (e: 'error', error: string): void;
}>();

const mapStore = useMapStore();
const { initMap, selectMarker, focusOnMarkers, getCurrentLocation } = useMap(props.containerId);

const mapType = ref<'roadmap' | 'satellite'>('roadmap');
const loading = computed(() => mapStore.isLoading);
const error = computed(() => mapStore.error);
const markers = computed(() => mapStore.markers);

async function initializeMap(): Promise<void> {
  try {
    await initMap();
    if (props.initialCenter) {
      mapStore.setCenter(props.initialCenter[0], props.initialCenter[1]);
    }
    if (props.initialZoom) {
      mapStore.setZoom(props.initialZoom);
    }
    emit('ready');
  } catch (e) {
    const errorMessage = e instanceof Error ? e.message : '地图初始化失败';
    emit('error', errorMessage);
  }
}

function handleZoomIn(): void {
  const currentZoom = mapStore.zoom;
  mapStore.setZoom(Math.min(currentZoom + 1, 18));
}

function handleZoomOut(): void {
  const currentZoom = mapStore.zoom;
  mapStore.setZoom(Math.max(currentZoom - 1, 3));
}

function handleReset(): void {
  if (props.initialCenter) {
    mapStore.setCenter(props.initialCenter[0], props.initialCenter[1]);
  }
  mapStore.setZoom(props.initialZoom);
  if (props.autoFitBounds && markers.value.length > 0) {
    focusOnMarkers();
  }
}

async function handleCenterOnUser(): Promise<void> {
  const location = await getCurrentLocation();
  if (location) {
    mapStore.setCenter(location[0], location[1]);
    mapStore.setZoom(15);
  }
}

function setMapType(type: 'roadmap' | 'satellite'): void {
  mapType.value = type;
}

function retryInit(): void {
  initializeMap();
}

watch(markers, () => {
  if (props.autoFitBounds && markers.value.length > 0) {
    setTimeout(() => focusOnMarkers(), 500);
  }
}, { deep: true });

onMounted(() => {
  initializeMap();
});
</script>

<style scoped>
.map-viewer {
  position: relative;
  width: 100%;
  height: v-bind('`${height}px`');
  border-radius: 12px;
  overflow: hidden;
  background: #f0f0f0;
}

.map-container {
  width: 100%;
  height: 100%;
}

.map-controls {
  position: absolute;
  top: 16px;
  right: 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  z-index: 10;
}

.control-group {
  display: flex;
  flex-direction: column;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  overflow: hidden;
}

.map-btn {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: white;
  cursor: pointer;
  font-size: 18px;
  color: #333;
  transition: all 0.2s ease;
}

.map-btn:hover {
  background: #f5f5f5;
}

.map-btn:active {
  background: #e8e8e8;
}

.map-btn.active {
  background: #1890ff;
  color: white;
}

.location-button {
  position: absolute;
  bottom: 24px;
  right: 16px;
  z-index: 10;
}

.map-loading {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.9);
  z-index: 100;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid #f0f0f0;
  border-top-color: #1890ff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.map-error {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  background: white;
  padding: 24px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  z-index: 100;
}

.map-error button {
  padding: 8px 16px;
  background: #1890ff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.map-legend {
  position: absolute;
  bottom: 16px;
  left: 16px;
  display: flex;
  gap: 16px;
  padding: 12px 16px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  z-index: 10;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #666;
}

.legend-icon {
  width: 12px;
  height: 12px;
  border-radius: 50%;
}

.legend-icon.attraction {
  background: #52c41a;
}

.legend-icon.hotel {
  background: #1890ff;
}

.legend-icon.restaurant {
  background: #fa8c16;
}
</style>
