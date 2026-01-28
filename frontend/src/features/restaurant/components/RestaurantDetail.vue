<template>
  <div class="restaurant-detail">
    <div class="detail-header">
      <a-button type="text" @click="goBack">
        <template #icon>
          <span>←</span>
        </template>
        返回
      </a-button>
    </div>

    <div v-if="loading" class="loading-state">
      <a-spin size="large" />
      <span>加载中...</span>
    </div>

    <div v-else-if="error" class="error-state">
      <a-result
        status="error"
        :title="error"
        sub-title="无法加载餐厅详情"
      >
        <template #extra>
          <a-button type="primary" @click="retry">重试</a-button>
        </template>
      </a-result>
    </div>

    <div v-else-if="restaurant" class="detail-content">
      <div class="image-gallery" v-if="restaurant.photos && restaurant.photos.length > 0">
        <a-carousel arrows>
          <template #prevArrow>
            <div class="custom-slick-arrow" style="left: 10px; z-index: 1">
              <span>←</span>
            </div>
          </template>
          <template #nextArrow>
            <div class="custom-slick-arrow" style="right: 10px; z-index: 1">
              <span>→</span>
            </div>
          </template>
          <div v-for="(photo, index) in restaurant.photos" :key="index" class="gallery-item">
            <img :src="photo" :alt="`${restaurant.name} - 图片 ${index + 1}`" />
          </div>
        </a-carousel>
      </div>

      <div class="basic-info">
        <div class="info-header">
          <h1 class="restaurant-name">{{ restaurant.name }}</h1>
          <div class="rating-badge">
            <span class="score">{{ formatRating(restaurant.rating) }}</span>
            <span class="label">分</span>
          </div>
        </div>

        <div class="info-meta">
          <span class="category">
            <span class="icon">{{ getCategoryIcon(restaurant.category) }}</span>
            {{ restaurant.category }}
          </span>
          <span class="price">
            {{ getPriceLabel(restaurant.priceLevel) }}
          </span>
          <span class="reviews">
            {{ restaurant.reviewCount }} 条评价
          </span>
        </div>

        <div class="info-features" v-if="restaurant.features && restaurant.features.length > 0">
          <a-tag v-for="feature in restaurant.features" :key="feature" color="blue">
            {{ feature }}
          </a-tag>
        </div>
      </div>

      <a-divider />

      <div class="contact-info">
        <div class="info-row">
          <span class="icon">📍</span>
          <div class="info-content">
            <div class="label">地址</div>
            <div class="value">{{ restaurant.address }}</div>
            <a-button type="link" size="small" @click="viewOnMap">
              在地图中查看
            </a-button>
          </div>
        </div>

        <div class="info-row" v-if="restaurant.phone">
          <span class="icon">📞</span>
          <div class="info-content">
            <div class="label">电话</div>
            <div class="value">
              <a :href="`tel:${restaurant.phone}`">{{ restaurant.phone }}</a>
            </div>
          </div>
        </div>

        <div class="info-row" v-if="restaurant.openingHours && restaurant.openingHours.length > 0">
          <span class="icon">🕐</span>
          <div class="info-content">
            <div class="label">营业时间</div>
            <div class="value">
              <div v-for="hours in restaurant.openingHours" :key="hours.day" class="hours-item">
                <span class="day">{{ getDayName(hours.day) }}</span>
                <span class="time">{{ hours.open }} - {{ hours.close }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <a-divider />

      <div class="description-section" v-if="restaurant.description">
        <h3>餐厅介绍</h3>
        <p>{{ restaurant.description }}</p>
      </div>

      <a-divider />

      <div class="reviews-section">
        <div class="section-header">
          <h3>用户评价</h3>
          <span class="review-count">{{ restaurant.reviewCount }} 条评价</span>
        </div>

        <div v-if="loadingReviews" class="reviews-loading">
          <a-spin size="small" />
          <span>加载评论中...</span>
        </div>

        <div v-else-if="reviews.length === 0" class="no-reviews">
          <a-empty description="暂无评价" />
        </div>

        <div v-else class="reviews-list">
          <div v-for="review in reviews" :key="review.id" class="review-item">
            <div class="review-header">
              <a-avatar :src="review.userAvatar" :size="40">
                {{ review.userName.charAt(0) }}
              </a-avatar>
              <div class="review-user">
                <div class="user-name">{{ review.userName }}</div>
                <div class="review-date">{{ formatDate(review.createTime) }}</div>
              </div>
              <div class="review-rating">
                <a-rate :value="review.rating" disabled allow-half />
              </div>
            </div>

            <div class="review-content">{{ review.content }}</div>

            <div v-if="review.photos && review.photos.length > 0" class="review-photos">
              <img
                v-for="(photo, index) in review.photos.slice(0, 4)"
                :key="index"
                :src="photo"
                alt="评论图片"
                class="review-photo"
              />
            </div>

            <div class="review-footer">
              <a-button type="text" size="small">
                <template #icon>
                  <span>👍</span>
                </template>
                有用 ({{ review.usefulCount }})
              </a-button>
            </div>
          </div>
        </div>

        <div v-if="hasMoreReviews" class="load-more-reviews">
          <a-button block @click="loadMoreReviews">
            加载更多评价
          </a-button>
        </div>
      </div>

      <div class="action-bar">
        <a-button type="primary" size="large" block @click="viewOnMap">
          <template #icon>
            <span>🗺️</span>
          </template>
          在地图中查看
        </a-button>
        <a-button v-if="restaurant.phone" size="large" block @click="callRestaurant">
          <template #icon>
            <span>📞</span>
          </template>
          拨打电话
        </a-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import { useRouter } from 'vue-router';
import { message } from 'ant-design-vue';
import { useRestaurantStore } from '../../stores/restaurant';
import { getCategoryIcon, getPriceLabel, formatRating } from '../../services/restaurant.service';
import type { Restaurant } from '../../types/restaurant.types';

interface Props {
  restaurantId: string;
}

const props = defineProps<Props>();

const router = useRouter();
const restaurantStore = useRestaurantStore();

const loading = computed(() => restaurantStore.isLoading);
const error = computed(() => restaurantStore.error);
const restaurant = computed(() => restaurantStore.selectedRestaurant);
const reviews = computed(() => restaurantStore.reviews);

const loadingReviews = ref(false);
const reviewsPage = ref(1);
const hasMoreReviews = ref(true);

const dayNames = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

function getDayName(day: number): string {
  return dayNames[day];
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

async function loadDetail(): Promise<void> {
  try {
    await restaurantStore.getDetail(props.restaurantId);
    await loadReviews();
  } catch {
    message.error('加载餐厅详情失败');
  }
}

async function loadReviews(): Promise<void> {
  if (!restaurant.value) return;

  loadingReviews.value = true;
  try {
    await restaurantStore.getReviews(props.restaurantId, reviewsPage.value);
    if (reviews.value.length >= (restaurant.value.reviewCount || 0)) {
      hasMoreReviews.value = false;
    }
  } catch {
    message.error('加载评论失败');
  } finally {
    loadingReviews.value = false;
  }
}

function loadMoreReviews(): void {
  reviewsPage.value++;
  loadReviews();
}

function retry(): void {
  loadDetail();
}

function viewOnMap(): void {
  if (!restaurant.value) return;
  message.info('将在地图中显示该餐厅位置');
}

function callRestaurant(): void {
  if (restaurant.value?.phone) {
    window.location.href = `tel:${restaurant.value.phone}`;
  } else {
    message.warning('该餐厅暂无电话信息');
  }
}

function goBack(): void {
  router.back();
}

onMounted(() => {
  loadDetail();
});

watch(() => props.restaurantId, () => {
  reviewsPage.value = 1;
  hasMoreReviews.value = true;
  loadDetail();
});
</script>

<style scoped>
.restaurant-detail {
  max-width: 800px;
  margin: 0 auto;
  padding: 16px;
}

.detail-header {
  margin-bottom: 16px;
}

.loading-state,
.error-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 64px 24px;
  gap: 16px;
  color: #999;
}

.image-gallery {
  border-radius: 12px;
  overflow: hidden;
  margin-bottom: 24px;
}

.gallery-item {
  height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f5f5;
}

.gallery-item img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

.custom-slick-arrow {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.5);
  color: white;
  border-radius: 50%;
  font-size: 16px;
  cursor: pointer;
}

.basic-info {
  margin-bottom: 16px;
}

.info-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 12px;
}

.restaurant-name {
  font-size: 24px;
  font-weight: 600;
  color: #333;
  margin: 0;
  flex: 1;
}

.rating-badge {
  display: flex;
  align-items: baseline;
  padding: 4px 12px;
  background: #fff7e6;
  border-radius: 8px;
}

.rating-badge .score {
  font-size: 24px;
  font-weight: 600;
  color: #ff6b00;
}

.rating-badge .label {
  font-size: 14px;
  color: #ff6b00;
  margin-left: 2px;
}

.info-meta {
  display: flex;
  gap: 16px;
  margin-bottom: 12px;
  font-size: 14px;
  color: #666;
}

.info-meta .category {
  display: flex;
  align-items: center;
  gap: 4px;
}

.info-features {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.contact-info {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.info-row {
  display: flex;
  gap: 12px;
}

.info-row .icon {
  font-size: 20px;
  width: 24px;
  text-align: center;
}

.info-content {
  flex: 1;
}

.info-content .label {
  font-size: 12px;
  color: #999;
  margin-bottom: 4px;
}

.info-content .value {
  font-size: 14px;
  color: #333;
}

.hours-item {
  display: flex;
  justify-content: space-between;
  padding: 4px 0;
}

.hours-item .day {
  color: #666;
}

.hours-item .time {
  color: #333;
}

.description-section h3 {
  font-size: 16px;
  font-weight: 500;
  margin-bottom: 8px;
}

.description-section p {
  font-size: 14px;
  color: #666;
  line-height: 1.6;
}

.reviews-section {
  margin-top: 16px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.section-header h3 {
  font-size: 16px;
  font-weight: 500;
  margin: 0;
}

.review-count {
  font-size: 12px;
  color: #999;
}

.reviews-loading,
.no-reviews {
  padding: 32px;
  text-align: center;
  color: #999;
}

.review-item {
  padding: 16px 0;
  border-bottom: 1px solid #f0f0f0;
}

.review-header {
  display: flex;
  gap: 12px;
  margin-bottom: 12px;
}

.review-user {
  flex: 1;
}

.user-name {
  font-weight: 500;
  color: #333;
}

.review-date {
  font-size: 12px;
  color: #999;
}

.review-rating {
  flex-shrink: 0;
}

.review-content {
  font-size: 14px;
  color: #333;
  line-height: 1.6;
  margin-bottom: 12px;
}

.review-photos {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
}

.review-photo {
  width: 80px;
  height: 80px;
  object-fit: cover;
  border-radius: 4px;
  cursor: pointer;
}

.review-footer {
  display: flex;
  gap: 16px;
}

.load-more-reviews {
  margin-top: 16px;
}

.action-bar {
  display: flex;
  gap: 12px;
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px solid #f0f0f0;
}

@media (max-width: 576px) {
  .gallery-item {
    height: 200px;
  }

  .info-header {
    flex-direction: column;
  }

  .action-bar {
    flex-direction: column;
  }
}
</style>
