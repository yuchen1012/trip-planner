import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type {
  Restaurant,
  RestaurantFilter,
  RestaurantReview,
  RestaurantState
} from '../types/restaurant.types';
import { restaurantService } from '../services/restaurant.service';

export const useRestaurantStore = defineStore('restaurant', () => {
  const restaurants = ref<Restaurant[]>([]);
  const selectedRestaurant = ref<Restaurant | null>(null);
  const reviews = ref<RestaurantReview[]>([]);
  const isLoading = ref(false);
  const error = ref<string | null>(null);

  const filter = ref<RestaurantFilter>({
    sortBy: 'rating'
  });

  const pagination = ref({
    page: 1,
    pageSize: 20,
    total: 0
  });

  const hasMore = computed(() => {
    return pagination.value.page * pagination.value.pageSize < pagination.value.total;
  });

  const sortedRestaurants = computed(() => {
    if (!restaurants.value.length) return [];
    return restaurants.value;
  });

  async function search(
    keywords: string,
    location: [number, number],
    newFilter?: Partial<RestaurantFilter>
  ): Promise<void> {
    isLoading.value = true;
    error.value = null;

    if (newFilter) {
      filter.value = { ...filter.value, ...newFilter };
    }

    try {
      const result = await restaurantService.search({
        keywords,
        location,
        filter: filter.value,
        page: 1,
        pageSize: pagination.value.pageSize
      });

      restaurants.value = result.restaurants;
      pagination.value.total = result.total;
      pagination.value.page = result.page;
    } catch (e) {
      error.value = e instanceof Error ? e.message : '搜索餐厅失败';
      throw e;
    } finally {
      isLoading.value = false;
    }
  }

  async function loadMore(): Promise<void> {
    if (!hasMore.value || isLoading.value) return;

    isLoading.value = true;
    error.value = null;

    try {
      const result = await restaurantService.search({
        keywords: '',
        location: [0, 0],
        filter: filter.value,
        page: pagination.value.page + 1,
        pageSize: pagination.value.pageSize
      });

      restaurants.value = [...restaurants.value, ...result.restaurants];
      pagination.value.page = result.page;
    } catch (e) {
      error.value = e instanceof Error ? e.message : '加载更多餐厅失败';
    } finally {
      isLoading.value = false;
    }
  }

  async function getNearby(
    location: [number, number],
    category?: string,
    limit: number = 10
  ): Promise<Restaurant[]> {
    isLoading.value = true;
    error.value = null;

    try {
      const result = await restaurantService.getNearby({
        location,
        category: category as RestaurantFilter['category'],
        limit
      });
      restaurants.value = result;
      return result;
    } catch (e) {
      error.value = e instanceof Error ? e.message : '获取附近餐厅失败';
      throw e;
    } finally {
      isLoading.value = false;
    }
  }

  async function getDetail(id: string): Promise<Restaurant> {
    isLoading.value = true;
    error.value = null;

    try {
      const result = await restaurantService.getDetail({ id });
      selectedRestaurant.value = result;
      return result;
    } catch (e) {
      error.value = e instanceof Error ? e.message : '获取餐厅详情失败';
      throw e;
    } finally {
      isLoading.value = false;
    }
  }

  async function getReviews(restaurantId: string, page: number = 1): Promise<void> {
    isLoading.value = true;
    error.value = null;

    try {
      const result = await restaurantService.getReviews(restaurantId, page);
      if (page === 1) {
        reviews.value = result.reviews;
      } else {
        reviews.value = [...reviews.value, ...result.reviews];
      }
    } catch (e) {
      error.value = e instanceof Error ? e.message : '获取评论失败';
    } finally {
      isLoading.value = false;
    }
  }

  function setFilter(newFilter: Partial<RestaurantFilter>): void {
    filter.value = { ...filter.value, ...newFilter };
  }

  function clearFilter(): void {
    filter.value = { sortBy: 'rating' };
  }

  function selectRestaurant(restaurant: Restaurant | null): void {
    selectedRestaurant.value = restaurant;
  }

  function clearRestaurants(): void {
    restaurants.value = [];
    selectedRestaurant.value = null;
    pagination.value = {
      page: 1,
      pageSize: 20,
      total: 0
    };
  }

  function clearError(): void {
    error.value = null;
  }

  return {
    restaurants,
    selectedRestaurant,
    reviews,
    isLoading,
    error,
    filter,
    pagination,
    hasMore,
    sortedRestaurants,
    search,
    loadMore,
    getNearby,
    getDetail,
    getReviews,
    setFilter,
    clearFilter,
    selectRestaurant,
    clearRestaurants,
    clearError
  };
});
