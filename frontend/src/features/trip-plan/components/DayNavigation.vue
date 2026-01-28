<script setup lang="ts">
import { computed } from 'vue';
import type { DayPlan } from '@/types/trip.types';
import { formatDate, getWeekday } from '@/utils/formatters';

interface Props {
  totalDays: number;
  selectedIndex: number;
  days: DayPlan[];
}

const props = defineProps<Props>();

const emit = defineEmits<{
  (e: 'select', index: number): void;
}>();

const dayTabs = computed(() => {
  return Array.from({ length: props.totalDays }, (_, i) => ({
    index: i,
    label: `第${i + 1}天`,
    date: props.days[i]?.date ? `${formatDate(props.days[i].date)} ${getWeekday(props.days[i].date)}` : ''
  }));
});

const handleSelect = (index: number) => {
  emit('select', index);
};
</script>

<template>
  <div class="day-navigation">
    <div class="day-tabs">
      <div
        v-for="day in dayTabs"
        :key="day.index"
        class="day-tab"
        :class="{ active: selectedIndex === day.index }"
        @click="handleSelect(day.index)"
      >
        <span class="day-label">{{ day.label }}</span>
        <span class="day-date">{{ day.date }}</span>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.day-navigation {
  margin-bottom: 24px;
}

.day-tabs {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding-bottom: 8px;
  scrollbar-width: thin;
  scrollbar-color: #d9d9d9 transparent;

  &::-webkit-scrollbar {
    height: 4px;
  }

  &::-webkit-scrollbar-thumb {
    background: #d9d9d9;
    border-radius: 4px;
  }
}

.day-tab {
  flex: 0 0 auto;
  padding: 12px 20px;
  background: #fff;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 1px solid #f0f0f0;
  text-align: center;
  min-width: 100px;

  &:hover {
    border-color: #1890ff;
    color: #1890ff;
  }

  &.active {
    background: #1890ff;
    border-color: #1890ff;
    color: #fff;

    .day-date {
      color: rgba(255, 255, 255, 0.85);
    }
  }
}

.day-label {
  display: block;
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 4px;
}

.day-date {
  display: block;
  font-size: 12px;
  color: rgba(0, 0, 0, 0.45);
}
</style>
