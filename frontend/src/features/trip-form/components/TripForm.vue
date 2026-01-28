<script setup lang="ts">
import { computed } from 'vue';
import { useTripStore } from '@/stores/trip';
import { useStreaming } from '@/composables/useStreaming';
import { useRouter } from 'vue-router';
import { message } from 'ant-design-vue';
import DateRangePicker from './DateRangePicker.vue';
import PreferenceSelector from './PreferenceSelector.vue';
import { TRANSPORTATION_LABELS, HOTEL_LABELS, TRAVEL_PREFERENCE_LABELS } from '@/utils/constants';
import type { TransportationPreference, HotelPreference, TravelPreferenceTag } from '@/types/trip.types';

const tripStore = useTripStore();
const router = useRouter();
const streaming = useStreaming();

const transportationOptions = Object.entries(TRANSPORTATION_LABELS).map(([value, label]) => ({
  value,
  label
}));

const hotelOptions = Object.entries(HOTEL_LABELS).map(([value, label]) => ({
  value,
  label
}));

const preferenceOptions = Object.entries(TRAVEL_PREFERENCE_LABELS).map(([value, label]) => ({
  value,
  label
}));

const canSubmit = computed(() => 
  tripStore.isFormValid && 
  !streaming.isConnected.value && 
  !tripStore.isGeneratingPlan
);

const handleCityChange = (value: string) => {
  tripStore.updateFormField('city', value);
};

const handleTransportationChange = (value: TransportationPreference) => {
  tripStore.updateFormField('transportation', value);
};

const handleHotelChange = (value: HotelPreference) => {
  tripStore.updateFormField('hotel', value);
};

const handlePreferencesChange = (values: TravelPreferenceTag[]) => {
  tripStore.updateFormField('preferences', values);
};

const handleNotesChange = (e: Event) => {
  const target = e.target as HTMLTextAreaElement;
  tripStore.updateFormField('notes', target.value);
};

const handleSubmit = async () => {
  if (!navigator.onLine) {
    message.warning('网络连接已断开，请检查网络设置');
    return;
  }

  if (!tripStore.validateForm()) {
    message.warning('请填写完整的旅行信息');
    return;
  }

  try {
    await streaming.startStreaming(tripStore.formData);
    router.push('/plan');
  } catch (error) {
    console.error('Failed to start streaming:', error);
    message.error('连接失败，请稍后重试');
  }
};

const handleModifyAndRegenerate = () => {
  router.push('/');
};
</script>

<template>
  <div class="trip-form">
    <a-form
      :model="tripStore.formData"
      layout="vertical"
      @finish="handleSubmit"
    >
      <a-form-item
        label="目的地城市"
        required
        :help="tripStore.formData.fieldErrors.city"
        :validate-status="tripStore.formData.fieldErrors.city ? 'error' : ''"
      >
        <a-input
          v-model:value="tripStore.formData.city"
          placeholder="请输入目的地城市，如：东京、京都、大阪"
          :maxlength="50"
          @blur="handleCityChange"
        />
      </a-form-item>

      <DateRangePicker />

      <a-form-item
        label="交通方式偏好"
        required
      >
        <a-radio-group
          v-model:value="tripStore.formData.transportation"
          @change="(e: any) => handleTransportationChange(e.target.value)"
        >
          <a-radio-button
            v-for="option in transportationOptions"
            :key="option.value"
            :value="option.value"
          >
            {{ option.label }}
          </a-radio-button>
        </a-radio-group>
      </a-form-item>

      <a-form-item
        label="酒店类型"
        required
      >
        <a-radio-group
          v-model:value="tripStore.formData.hotel"
          @change="(e: any) => handleHotelChange(e.target.value)"
        >
          <a-radio-button
            v-for="option in hotelOptions"
            :key="option.value"
            :value="option.value"
          >
            {{ option.label }}
          </a-radio-button>
        </a-radio-group>
      </a-form-item>

      <PreferenceSelector
        :selected-values="tripStore.formData.preferences"
        :options="preferenceOptions"
        @update:selectedValues="handlePreferencesChange"
      />

      <a-form-item label="额外备注">
        <a-textarea
          :value="tripStore.formData.notes"
          placeholder="请输入任何额外的需求或备注，如：喜欢抹茶甜点，希望有购物时间"
          :rows="4"
          :maxlength="500"
          show-count
          @change="handleNotesChange"
        />
      </a-form-item>

      <a-form-item>
        <a-button
          type="primary"
          html-type="submit"
          :loading="tripStore.isGeneratingPlan"
          :disabled="!canSubmit"
          block
          size="large"
        >
          <template #icon>
            <span class="btn-icon">✨</span>
          </template>
          {{ tripStore.isGeneratingPlan ? '正在生成...' : '生成旅行计划' }}
        </a-button>
      </a-form-item>
    </a-form>
  </div>
</template>

<style lang="scss" scoped>
.trip-form {
  max-width: 600px;
  margin: 0 auto;
  padding: 24px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.btn-icon {
  margin-right: 8px;
}

:deep(.ant-form-item-label > label) {
  font-weight: 500;
}

:deep(.ant-input),
:deep(.ant-input-textarea textarea) {
  border-radius: 6px;
}

:deep(.ant-radio-button-wrapper) {
  border-radius: 4px;
  margin-right: 8px;
  margin-bottom: 8px;
}

:deep(.ant-btn-primary) {
  background: linear-gradient(135deg, #1890ff 0%, #096dd9 100%);
  border: none;
  height: 48px;
  font-size: 16px;
  font-weight: 500;
  border-radius: 8px;
  transition: all 0.3s ease;

  &:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(24, 144, 255, 0.4);
  }

  &:disabled {
    opacity: 0.6;
  }
}
</style>
