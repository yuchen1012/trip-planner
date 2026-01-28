<script setup lang="ts">
import { computed, watch } from 'vue';
import { useTripStore } from '@/stores/trip';
import { Dayjs } from 'dayjs';
import dayjs from 'dayjs';

const tripStore = useTripStore();

const disabledDate = (current: Dayjs) => {
  return current && current < dayjs().startOf('day');
};

const dateValue = computed<[Dayjs | null, Dayjs | null]>(() => {
  if (tripStore.formData.startDate && tripStore.formData.endDate) {
    return [dayjs(tripStore.formData.startDate), dayjs(tripStore.formData.endDate)];
  }
  return [null, null];
});

const handleDateChange = (dates: [Dayjs | null, Dayjs | null] | null) => {
  if (dates && dates[0] && dates[1]) {
    tripStore.updateFormField('startDate', dates[0].format('YYYY-MM-DD'));
    tripStore.updateFormField('endDate', dates[1].format('YYYY-MM-DD'));
  } else {
    tripStore.updateFormField('startDate', '');
    tripStore.updateFormField('endDate', '');
  }
};

watch(() => tripStore.formData.duration, (newDuration) => {
  if (newDuration && tripStore.formData.startDate && !tripStore.formData.endDate) {
    const endDate = dayjs(tripStore.formData.startDate).add(newDuration - 1, 'day').format('YYYY-MM-DD');
    tripStore.updateFormField('endDate', endDate);
  }
});
</script>

<template>
  <div class="date-range-picker">
    <a-row :gutter="16">
      <a-col :xs="24" :sm="12">
        <a-form-item
          label="开始日期"
          required
          :help="tripStore.formData.fieldErrors.startDate"
          :validate-status="tripStore.formData.fieldErrors.startDate ? 'error' : ''"
        >
          <a-date-picker
            :value="dateValue[0]"
            placeholder="选择开始日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            :disabled-date="disabledDate"
            style="width: 100%"
            @change="(date: Dayjs | null) => {
              if (date) {
                tripStore.updateFormField('startDate', date.format('YYYY-MM-DD'));
              }
            }"
          />
        </a-form-item>
      </a-col>
      <a-col :xs="24" :sm="12">
        <a-form-item
          label="结束日期"
          required
          :help="tripStore.formData.fieldErrors.endDate"
          :validate-status="tripStore.formData.fieldErrors.endDate ? 'error' : ''"
        >
          <a-date-picker
            :value="dateValue[1]"
            placeholder="选择结束日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            :disabled-date="disabledDate"
            style="width: 100%"
            @change="(date: Dayjs | null) => {
              if (date) {
                tripStore.updateFormField('endDate', date.format('YYYY-MM-DD'));
              }
            }"
          />
        </a-form-item>
      </a-col>
    </a-row>

    <a-form-item
      label="旅行天数"
      required
      :help="tripStore.formData.fieldErrors.duration"
      :validate-status="tripStore.formData.fieldErrors.duration ? 'error' : ''"
    >
      <a-input-number
        :value="tripStore.formData.duration"
        :min="1"
        :max="30"
        style="width: 100%"
        @change="(value: number | null) => {
          if (value) {
            tripStore.updateFormField('duration', value);
          }
        }"
      >
        <template #suffix>天</template>
      </a-input-number>
    </a-form-item>
  </div>
</template>

<style lang="scss" scoped>
.date-range-picker {
  margin-bottom: 16px;
}

:deep(.ant-picker) {
  width: 100%;
  border-radius: 6px;
}

:deep(.ant-input-number) {
  width: 100%;
  border-radius: 6px;
}
</style>
