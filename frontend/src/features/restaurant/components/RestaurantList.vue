<template>
  <div class="restaurant-list">
    <div class="list-header">
      <div class="header-left">
        <h2 class="list-title">附近餐厅</h2>
        <span class="result-count" v-if="!loading && restaurants.length > 0">
          ({{ restaurants.length }} 家)
        </span>
      </div>
      <div class="header-right">
        <a-button type="text" @click="showFilterPanel = true">
          <template #icon>
            <span>🔍</span>
          </template>
          筛选
        </a-button>
        <a-select
          v-model:value="localSortBy"
          style="width: 120px"
          size="small"
          @change="handleSortChange"
        >
          <a-select-option value="rating">智能排序</a-select-option>
          <a-select-option value="distance">距离最近</a-select-option>
          <a-select-option value="price">价格最低</a-select-option>
          <a-select-option value="reviewCount">评价最好</a-select-option>
        </a-select>
      </div>
    </div>

    <div v-if="loading && restaurants.length === 0" class="loading-state">
      <a-spin size="large" />
      <span>正在加载餐厅...</span>
    </div>

    <div v-else-if="error" class="error-state">
      <a-empty :description="error">
        <template #image>
          <span style="font-size: 48px">😔</span>
        </template>
        <a-button type="primary" @click="retry">重试</a-button>
      </a-empty>
    </div>

    <div v-else-if="restaurants.length === 0" class="empty-state">
      <a-empty description="附近暂无餐厅">
        <template #image>
          <span style="font-size: 48px">🍽️</span>
        </template>
        <a-button type="primary" @click="retry">刷新</a-button>
      </a-empty>
    </div>

    <div v-else class="restaurants-container">
      <RestaurantCard
        v-for="restaurant in restaurants"
        :key="restaurant.id"
        :restaurant="restaurant"
        :compact="compact"
        :show-distance="showDistance"
        @select="handleSelect"
        @view-on-map="handleViewOnMap"
        @call="handleCall"
      />

      <div v-if="loading && restaurants.length > 0" class="loading-more">
        <a-spin size="small" />
        <span>加载更多...</span>
      </div>

      <div v-if="hasMore && !loading" class="load-more">
        <a-button block @click="loadMore">
          加载更多
        </a-button>
      </div>
    </div>

    <a-drawer
      v-model:open="showFilterPanel"
      title="筛选餐厅"
      placement="right"
      :width="320"
    >
      <div class="filter-panel">
        <div class="filter-section">
          <div class="filter-label">菜系分类</div>
          <div class="filter-options">
            <a-radio-group v-model:value="localFilter.category" @change="applyFilter">
              <a-radio-button value="">全部</a-radio-button>
              <a-radio-button v-for="cat in categories" :key="cat.value" :value="cat.value">
                {{ cat.icon }} {{ cat.label }}
              </a-radio-button>
            </a-radio-group>
          </div>
        </div>

        <div class="filter-section">
          <div class="filter-label">人均消费</div>
          <div class="filter-options price-range">
            <a-slider
              v-model:value="priceRange"
              range
              :min="1"
              :max="5"
              :marks="priceMarks"
              :tip-formatter="priceFormatter"
              @afterChange="applyFilter"
            />
          </div>
        </div>

        <div class="filter-section">
          <div class="filter-label">最低评分</div>
          <div class="filter-options">
            <a-rate
              v-model:value="localFilter.ratingMin"
              allow-half
              :count="5"
              @change="applyFilter"
            />
          </div>
        </div>

        <div class="filter-section">
          <div class="filter-label">营业状态</div>
          <div class="filter-options">
            <a-checkbox v-model:checked="localFilter.openNow" @change="applyFilter">
              仅显示营业中
            </a-checkbox>
          </div>
        </div>

        <div class="filter-actions">
          <a-button @click="resetFilter">重置</a-button>
          <a-button type="primary" @click="showFilterPanel = false">
            确定
          </a-button>
        </div>
      </div>
    </a-drawer>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, computed, onMounted } from 'vue';
import { message } from 'ant-design-vue';
import { useRestaurantStore } from '../../stores/restaurant';
import RestaurantCard from './RestaurantCard.vue';
import type { Restaurant, RestaurantFilter } from '../../types/restaurant.types';

interface Props {
  restaurants: Restaurant[];
  loading?: boolean;
  filter?: RestaurantFilter;
  compact?: boolean;
  showDistance?: boolean;
  hasMore?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
  compact: false,
  showDistance: true,
  hasMore: false
});

const emit = defineEmits<{
  (e: 'loadMore'): void;
  (e: 'select', restaurant: Restaurant): void;
  (e: 'viewOnMap', restaurant: Restaurant): void;
  (e: 'call', restaurant: Restaurant): void;
  (e: 'filterChange', filter: RestaurantFilter): void;
}>();

const restaurantStore = useRestaurantStore();

const showFilterPanel = ref(false);
const localSortBy = ref<string>('rating');
const priceRange = ref<[number, number]>([1, 5]);

const localFilter = ref<RestaurantFilter>({
  category: undefined,
  priceMin: 1,
  priceMax: 5,
  ratingMin: undefined,
  openNow: false
});

const categories = [
  { value: '中餐', label: '中餐', icon: '🥢' },
  { value: '西餐', label: '西餐', icon: '🍴' },
  { value: '日料', label: '日料', icon: '🍣' },
  { value: '韩餐', label: '韩餐', icon: '🍲' },
  { value: '东南亚菜', label: '东南亚', icon: '🍜' },
  { value: '咖啡厅', label: '咖啡厅', icon: '☕' },
  { value: '快餐', label: '快餐', icon: '🍔' }
];

const priceMarks = {
  1: '¥',
  2: '¥¥',
  3: '¥¥¥',
  4: '¥¥¥¥',
  5: '¥¥¥¥¥'
};

const error = computed(() => restaurantStore.error);

function priceFormatter(value: number): string {
  return '¥'.repeat(value);
}

function handleSortChange(value: string): void {
  const filterChange: Partial<RestaurantFilter> = { sortBy: value as RestaurantFilter['sortBy'] };
  localFilter.value = { ...localFilter.value, ...filterChange };
  emit('filterChange', localFilter.value);
}

function applyFilter(): void {
  localFilter.value.priceMin = priceRange.value[0] as 1 | 2 | 3 | 4 | 5;
  localFilter.value.priceMax = priceRange.value[1] as 1 | 2 | 3 | 4 | 5;
  emit('filterChange', localFilter.value);
}

function resetFilter(): void {
  localFilter.value = {
    sortBy: 'rating',
    category: undefined,
    priceMin: 1,
    priceMax: 5,
    ratingMin: undefined,
    openNow: false
  };
  priceRange.value = [1, 5];
  localSortBy.value = 'rating';
  applyFilter();
}

function loadMore(): void {
  emit('loadMore');
}

function retry(): void {
  message.info('请稍后重试');
}

function handleSelect(restaurant: Restaurant): void {
  emit('select', restaurant);
}

function handleViewOnMap(restaurant: Restaurant): void {
  emit('viewOnMap', restaurant);
}

function handleCall(restaurant: Restaurant): void {
  if (restaurant.phone) {
    window.location.href = `tel:${restaurant.phone}`;
  } else {
    message.warning('该餐厅暂无电话信息');
  }
}

watch(() => props.filter, (newFilter) => {
  if (newFilter) {
    localFilter.value = { ...localFilter.value, ...newFilter };
    if (newFilter.priceMin && newFilter.priceMax) {
      priceRange.value = [newFilter.priceMin, newFilter.priceMax];
    }
    if (newFilter.sortBy) {
      localSortBy.value = newFilter.sortBy;
    }
  }
}, { immediate: true });
</script>

<style scoped>
.restaurant-list {
  width: 100%;
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.header-left {
  display: flex;
  align-items: baseline;
  gap: 8px;
}

.list-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.result-count {
  font-size: 14px;
  color: #999;
}

.header-right {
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
  padding: 48px 24px;
  gap: 16px;
  color: #999;
}

.loading-more {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 16px;
  color: #999;
}

.load-more {
  padding: 16px;
}

.restaurants-container {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.filter-panel {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.filter-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.filter-label {
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

.filter-options {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.filter-options.price-range {
  padding: 0 8px;
}

.filter-actions {
  display: flex;
  gap: 12px;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #f0f0f0;
}

.filter-actions .ant-btn {
  flex: 1;
}
</style>
