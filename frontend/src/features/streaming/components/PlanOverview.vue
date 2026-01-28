<script setup lang="ts">
import { computed } from 'vue';
import { useTripStore } from '@/stores/trip';
import DayNavigation from '../trip-plan/components/DayNavigation.vue';
import DayCard from '../trip-plan/components/DayCard.vue';
import { formatDate, getWeekday } from '@/utils/formatters';

const tripStore = useTripStore();

const plan = computed(() => tripStore.currentPlan);
const currentDay = computed(() => tripStore.selectedDay);
const totalDays = computed(() => plan.value?.days.length || 0);

const handleDaySelect = (index: number) => {
  tripStore.selectDay(index);
};

const handleViewDetails = (dayIndex: number) => {
  window.location.href = `/day/${dayIndex}`;
};

const handleModifyPlan = () => {
  tripStore.saveToLocalStorage();
  window.location.href = '/';
};
</script>

<template>
  <div class="plan-overview">
    <div v-if="!plan" class="empty-state">
      <a-empty description="暂无旅行计划" />
      <a-button type="primary" href="/">
        创建新计划
      </a-button>
    </div>

    <template v-else>
      <div class="plan-header">
        <div class="plan-info">
          <h2 class="plan-title">{{ plan.request.city }} 旅行计划</h2>
          <p class="plan-period">
            {{ formatDate(plan.request.startDate) }} - {{ formatDate(plan.request.endDate) }}
            <span class="divider">|</span>
            {{ plan.request.duration }}天
          </p>
        </div>
        <div class="plan-actions">
          <a-button @click="handleModifyPlan">
            <template #icon>✏️</template>
            修改并重新生成
          </a-button>
        </div>
      </div>

      <div class="plan-summary">
        <a-card size="small" title="行程概览">
          <p>{{ plan.summary }}</p>
        </a-card>
      </div>

      <DayNavigation
        :total-days="totalDays"
        :selected-index="tripStore.selectedDayIndex"
        :days="plan.days"
        @select="handleDaySelect"
      />

      <div class="days-container">
        <DayCard
          v-for="(day, index) in plan.days"
          :key="day.dayNumber"
          :day="day"
          :is-selected="index === tripStore.selectedDayIndex"
          :day-index="index"
          @select="handleDaySelect"
          @view-details="handleViewDetails"
        />
      </div>

      <div v-if="plan.days.length > 0" class="action-bar">
        <a-button type="primary" size="large" @click="handleViewDetails(tripStore.selectedDayIndex)">
          查看当日详情
          <template #icon>→</template>
        </a-button>
      </div>
    </template>
  </div>
</template>

<style lang="scss" scoped>
.plan-overview {
  max-width: 900px;
  margin: 0 auto;
  padding: 24px;
}

.empty-state {
  text-align: center;
  padding: 48px 24px;
}

.plan-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.plan-title {
  font-size: 24px;
  font-weight: 600;
  color: rgba(0, 0, 0, 0.85);
  margin: 0 0 8px;
}

.plan-period {
  font-size: 14px;
  color: rgba(0, 0, 0, 0.45);
  margin: 0;

  .divider {
    margin: 0 8px;
    color: #d9d9d9;
  }
}

.plan-summary {
  margin-bottom: 24px;

  :deep(.ant-card) {
    border-radius: 8px;
    background: linear-gradient(135deg, #f6ffed 0%, #f0f5ff 100%);
  }

  p {
    margin: 0;
    line-height: 1.6;
    color: rgba(0, 0, 0, 0.75);
  }
}

.days-container {
  margin-top: 24px;
}

.action-bar {
  text-align: center;
  margin-top: 32px;
  padding-top: 24px;
  border-top: 1px solid #f0f0f0;

  .ant-btn {
    min-width: 200px;
    height: 44px;
    font-size: 16px;
  }
}

@media (max-width: 576px) {
  .plan-header {
    flex-direction: column;
    gap: 16px;
  }

  .plan-actions {
    width: 100%;

    .ant-btn {
      width: 100%;
    }
  }
}
</style>
