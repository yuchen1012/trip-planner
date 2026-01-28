<template>
  <div class="location-search">
    <a-input-group compact class="search-input-group">
      <a-select
        v-model:value="searchType"
        class="search-type-select"
        @change="handleSearchTypeChange"
      >
        <a-select-option value="all">全部</a-select-option>
        <a-select-option value="景点">景点</a-select-option>
        <a-select-option value="酒店">酒店</a-select-option>
        <a-select-option value="餐饮">餐饮</a-select-option>
        <a-select-option value="交通">交通</a-select-option>
      </a-select>
      
      <a-input-search
        v-model:value="searchKeywords"
        :placeholder="searchPlaceholder"
        enter-button="搜索"
        size="large"
        :loading="isLoading"
        @search="handleSearch"
        @press-enter="handleSearch"
        @change="handleInputChange"
      />
    </a-input-group>

    <div v-if="showCityFilter" class="city-filter">
      <span class="filter-label">城市：</span>
      <a-select
        v-model:value="selectedCity"
        placeholder="选择城市"
        allow-clear
        class="city-select"
        @change="handleCityChange"
      >
        <a-select-option v-for="city in commonCities" :key="city" :value="city">
          {{ city }}
        </a-select-option>
      </a-select>
    </div>

    <div v-if="showRecentSearches && recentSearches.length > 0" class="recent-searches">
      <div class="section-header">
        <span>最近搜索</span>
        <a-button type="link" size="small" @click="clearRecentSearches">
          清空
        </a-button>
      </div>
      <div class="recent-list">
        <a-tag
          v-for="(search, index) in recentSearches"
          :key="index"
          class="recent-tag"
          @click="searchAgain(search)"
        >
          {{ search }}
        </a-tag>
      </div>
    </div>

    <div v-if="isLoading" class="search-loading">
      <a-spin size="small" />
      <span>搜索中...</span>
    </div>

    <div v-if="error" class="search-error">
      <a-alert type="error" :message="error" show-icon />
    </div>

    <div v-if="!isLoading && searchResults.length > 0" class="search-results">
      <div class="results-header">
        <span>找到 {{ searchResults.length }} 个结果</span>
        <a-radio-group v-model:value="sortType" size="small">
          <a-radio-button value="relevance">相关度</a-radio-button>
          <a-radio-button value="distance">距离</a-radio-button>
        </a-radio-group>
      </div>
      
      <div class="results-list">
        <div
          v-for="result in sortedResults"
          :key="result.id"
          class="result-item"
          :class="{ selected: selectedResultId === result.id }"
          @click="handleResultClick(result)"
        >
          <div class="result-icon">
            <span>{{ getResultIcon(result.type) }}</span>
          </div>
          
          <div class="result-content">
            <div class="result-name">{{ result.name }}</div>
            <div class="result-address">{{ result.address }}</div>
            
            <div class="result-meta">
              <span v-if="result.distance" class="result-distance">
                {{ formatDistance(result.distance) }}
              </span>
              <span v-if="result.rating" class="result-rating">
                ⭐ {{ result.rating }}
              </span>
              <span v-if="result.type" class="result-type">
                {{ result.type }}
              </span>
            </div>
          </div>
          
          <div class="result-actions">
            <a-button
              type="primary"
              size="small"
              @click.stop="selectLocation(result)"
            >
              选这里
            </a-button>
            <a-button
              size="small"
              @click.stop="viewOnMap(result)"
            >
              查看地图
            </a-button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="!isLoading && hasSearched && searchResults.length === 0" class="no-results">
      <a-empty description="未找到相关地点" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { message } from 'ant-design-vue';
import { useMapStore } from '../../stores/map';
import type { LocationSearchResult } from '../../types/map.types';

interface Props {
  showCityFilter?: boolean;
  showRecentSearches?: boolean;
  placeholder?: string;
  autoSearch?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  showCityFilter: true,
  showRecentSearches: true,
  placeholder: '搜索地点、景点、酒店...',
  autoSearch: false
});

const emit = defineEmits<{
  (e: 'select', result: LocationSearchResult): void;
  (e: 'viewOnMap', result: LocationSearchResult): void;
  (e: 'search', keywords: string, type: string, city?: string): void;
}>();

const mapStore = useMapStore();

const searchKeywords = ref('');
const searchType = ref('all');
const selectedCity = ref<string | null>(null);
const sortType = ref<'relevance' | 'distance'>('relevance');
const selectedResultId = ref<string | null>(null);
const recentSearches = ref<string[]>([]);

const commonCities = ['北京', '上海', '广州', '深圳', '杭州', '成都', '重庆', '西安', '南京', '武汉'];

const isLoading = computed(() => mapStore.isLoading);
const error = computed(() => mapStore.error);
const searchResults = computed(() => mapStore.searchResults);
const hasSearched = ref(false);

const searchPlaceholder = computed(() => {
  const typeMap: Record<string, string> = {
    all: '搜索地点、景点、酒店...',
    景点: '搜索景点...',
    酒店: '搜索酒店...',
    餐饮: '搜索餐厅...',
    交通: '搜索交通站点...'
  };
  return typeMap[searchType.value] || props.placeholder;
});

const sortedResults = computed(() => {
  const results = [...searchResults.value];
  if (sortType.value === 'distance' && searchResults.value.length > 0) {
    return results.sort((a, b) => {
      const distA = a.distance || Infinity;
      const distB = b.distance || Infinity;
      return distA - distB;
    });
  }
  return results;
});

function getResultIcon(type?: string): string {
  const iconMap: Record<string, string> = {
    景点: '🏛️',
    酒店: '🏨',
    餐饮: '🍽️',
    交通: '🚇',
    购物: '🛍️',
    娱乐: '🎭',
    default: '📍'
  };
  if (!type) return iconMap.default;
  const key = Object.keys(iconMap).find(k => type.includes(k));
  return key ? iconMap[key] : iconMap.default;
}

function formatDistance(meters: number): string {
  if (meters < 1000) {
    return `${Math.round(meters)}m`;
  }
  return `${(meters / 1000).toFixed(1)}km`;
}

async function handleSearch(): Promise<void> {
  if (!searchKeywords.value.trim()) {
    message.warning('请输入搜索关键词');
    return;
  }

  addToRecentSearches(searchKeywords.value);
  hasSearched.value = true;
  selectedResultId.value = null;

  try {
    await mapStore.searchPlaces(
      searchKeywords.value,
      selectedCity.value || undefined
    );
    emit('search', searchKeywords.value, searchType.value, selectedCity.value || undefined);
  } catch {
    message.error('搜索失败，请稍后重试');
  }
}

function handleInputChange(): void {
  if (props.autoSearch && searchKeywords.value.length >= 2) {
    handleSearch();
  }
}

function handleSearchTypeChange(): void {
  if (hasSearched.value && searchKeywords.value) {
    handleSearch();
  }
}

function handleCityChange(): void {
  if (hasSearched.value && searchKeywords.value) {
    handleSearch();
  }
}

function handleResultClick(result: LocationSearchResult): void {
  selectedResultId.value = result.id;
}

function selectLocation(result: LocationSearchResult): void {
  emit('select', result);
  message.success(`已选择: ${result.name}`);
}

function viewOnMap(result: LocationSearchResult): void {
  emit('viewOnMap', result);
  mapStore.setCenter(result.location[0], result.location[1]);
  mapStore.setZoom(16);
}

function addToRecentSearches(keywords: string): void {
  const searches = recentSearches.value.filter(s => s !== keywords);
  searches.unshift(keywords);
  recentSearches.value = searches.slice(0, 10);
  localStorage.setItem('recentMapSearches', JSON.stringify(recentSearches.value));
}

function searchAgain(keywords: string): void {
  searchKeywords.value = keywords;
  handleSearch();
}

function clearRecentSearches(): void {
  recentSearches.value = [];
  localStorage.removeItem('recentMapSearches');
}

function loadRecentSearches(): void {
  const saved = localStorage.getItem('recentMapSearches');
  if (saved) {
    try {
      recentSearches.value = JSON.parse(saved);
    } catch {
      recentSearches.value = [];
    }
  }
}

watch(selectedCity, (newCity) => {
  if (newCity && hasSearched.value && searchKeywords.value) {
    handleSearch();
  }
});

loadRecentSearches();
</script>

<style scoped>
.location-search {
  width: 100%;
}

.search-input-group {
  display: flex;
  gap: 8px;
}

.search-type-select {
  width: 100px;
}

.city-filter {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 12px;
}

.filter-label {
  color: #666;
  font-size: 14px;
}

.city-select {
  width: 150px;
}

.recent-searches {
  margin-top: 16px;
  padding: 12px;
  background: #fafafa;
  border-radius: 8px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  font-size: 14px;
  color: #666;
}

.recent-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.recent-tag {
  cursor: pointer;
  transition: all 0.2s ease;
}

.recent-tag:hover {
  transform: scale(1.05);
}

.search-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 24px;
  color: #666;
}

.search-error {
  margin-top: 16px;
}

.search-results {
  margin-top: 16px;
}

.results-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
  margin-bottom: 8px;
  font-size: 14px;
  color: #666;
}

.results-list {
  max-height: 400px;
  overflow-y: auto;
}

.result-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 12px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.result-item:hover {
  background: #f5f5f5;
}

.result-item.selected {
  background: #e6f7ff;
}

.result-icon {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f0f0f0;
  border-radius: 8px;
  font-size: 20px;
}

.result-content {
  flex: 1;
  min-width: 0;
}

.result-name {
  font-size: 15px;
  font-weight: 500;
  color: #333;
  margin-bottom: 4px;
}

.result-address {
  font-size: 13px;
  color: #666;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.result-meta {
  display: flex;
  gap: 12px;
  margin-top: 4px;
  font-size: 12px;
  color: #999;
}

.result-actions {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.no-results {
  padding: 32px;
}

@media (max-width: 768px) {
  .search-input-group {
    flex-direction: column;
  }

  .search-type-select {
    width: 100%;
  }

  .result-actions {
    flex-direction: row;
  }
}
</style>
