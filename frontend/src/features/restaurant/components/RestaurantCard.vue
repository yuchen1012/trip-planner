<template>
  <div
    class="restaurant-card"
    :class="{ compact: compact, selected: isSelected }"
    @click="handleClick"
  >
    <div class="card-image" v-if="!compact">
      <img
        v-if="restaurant.photos && restaurant.photos.length > 0"
        :src="restaurant.photos[0]"
        :alt="restaurant.name"
        @error="handleImageError"
      />
      <div v-else class="image-placeholder">
        <span>{{ getCategoryIcon(restaurant.category) }}</span>
      </div>
      <div class="price-badge">{{ getPriceLabel(restaurant.priceLevel) }}</div>
    </div>

    <div class="card-content">
      <div class="card-header">
        <h3 class="restaurant-name">{{ restaurant.name }}</h3>
        <div class="rating">
          <span class="rating-score">{{ formatRating(restaurant.rating) }}</span>
          <span class="rating-count">({{ restaurant.reviewCount }})</span>
        </div>
      </div>

      <div class="card-meta">
        <span class="category">
          <span class="category-icon">{{ getCategoryIcon(restaurant.category) }}</span>
          {{ restaurant.category }}
        </span>
        <span v-if="showDistance && restaurant.distance" class="distance">
          {{ formatDistance(restaurant.distance) }}
        </span>
      </div>

      <div class="card-address">
        <span class="address-icon">📍</span>
        <span class="address-text">{{ restaurant.address }}</span>
      </div>

      <div v-if="restaurant.features && restaurant.features.length > 0 && !compact" class="card-features">
        <a-tag v-for="feature in restaurant.features.slice(0, 3)" :key="feature" size="small">
          {{ feature }}
        </a-tag>
        <a-tag v-if="restaurant.features.length > 3" size="small" color="blue">
          +{{ restaurant.features.length - 3 }}
        </a-tag>
      </div>

      <div v-if="!compact" class="card-actions">
        <a-button type="primary" size="small" @click.stop="onSelect?.(restaurant)">
          查看详情
        </a-button>
        <a-button size="small" @click.stop="onViewOnMap?.(restaurant)">
          查看地图
        </a-button>
        <a-button v-if="restaurant.phone" size="small" @click.stop="onCall?.(restaurant)">
          打电话
        </a-button>
      </div>
    </div>

    <div v-if="compact" class="compact-actions">
      <a-button type="text" size="small" @click.stop="onSelect?.(restaurant)">
        详情
      </a-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { Restaurant, RestaurantCardProps } from '../../types/restaurant.types';
import { getPriceLabel, getCategoryIcon, formatDistance, formatRating } from '../../services/restaurant.service';

const props = withDefaults(defineProps<RestaurantCardProps>(), {
  compact: false,
  showDistance: true
});

const isSelected = computed(() => false);

function handleClick(): void {
  props.onSelect?.(props.restaurant);
}

function handleImageError(e: Event): void {
  const target = e.target as HTMLImageElement;
  target.style.display = 'none';
  target.parentElement?.classList.add('has-placeholder');
}
</script>

<style scoped>
.restaurant-card {
  display: flex;
  gap: 12px;
  padding: 12px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  cursor: pointer;
  transition: all 0.2s ease;
  position: relative;
}

.restaurant-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.restaurant-card.selected {
  border: 2px solid #1890ff;
}

.restaurant-card.compact {
  padding: 8px;
  gap: 8px;
}

.card-image {
  position: relative;
  width: 120px;
  height: 90px;
  border-radius: 8px;
  overflow: hidden;
  flex-shrink: 0;
}

.card-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.image-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f5f5;
  font-size: 36px;
}

.price-badge {
  position: absolute;
  bottom: 4px;
  left: 4px;
  padding: 2px 6px;
  background: rgba(0, 0, 0, 0.6);
  color: white;
  font-size: 11px;
  border-radius: 4px;
}

.card-content {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 8px;
}

.restaurant-name {
  font-size: 15px;
  font-weight: 600;
  color: #333;
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.rating {
  display: flex;
  align-items: center;
  gap: 2px;
  flex-shrink: 0;
}

.rating-score {
  color: #ff6b00;
  font-weight: 600;
  font-size: 14px;
}

.rating-count {
  color: #999;
  font-size: 12px;
}

.card-meta {
  display: flex;
  gap: 12px;
  font-size: 12px;
  color: #666;
}

.category {
  display: flex;
  align-items: center;
  gap: 4px;
}

.category-icon {
  font-size: 14px;
}

.distance {
  color: #1890ff;
}

.card-address {
  display: flex;
  align-items: flex-start;
  gap: 4px;
  font-size: 12px;
  color: #999;
  overflow: hidden;
}

.address-icon {
  flex-shrink: 0;
  margin-top: 1px;
}

.address-text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.card-features {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.card-actions {
  display: flex;
  gap: 8px;
  margin-top: auto;
}

.compact-actions {
  display: flex;
  align-items: center;
}

@media (max-width: 576px) {
  .restaurant-card {
    flex-direction: column;
  }

  .card-image {
    width: 100%;
    height: 140px;
  }

  .card-content {
    gap: 8px;
  }

  .card-actions {
    flex-wrap: wrap;
  }
}
</style>
