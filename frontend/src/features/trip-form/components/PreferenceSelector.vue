<script setup lang="ts">
import { computed } from 'vue';
import { useTripStore } from '../../../stores/trip';

interface Option {
  value: string;
  label: string;
}

const props = defineProps<{
  selectedValues: string[];
  options: Option[];
}>();

const emit = defineEmits<{
  (e: 'update:selectedValues', values: string[]): void;
}>();

const tripStore = useTripStore();

const selectedList = computed(() => {
  return props.selectedValues.filter(v => 
    props.options.some(o => o.value === v)
  );
});

const unselectedList = computed(() => {
  return props.options.filter(o => 
    !props.selectedValues.includes(o.value)
  );
});

const handleSelect = (value: string) => {
  emit('update:selectedValues', [...props.selectedValues, value]);
};

const handleDeselect = (value: string) => {
  emit('update:selectedValues', props.selectedValues.filter(v => v !== value));
};
</script>

<template>
  <div class="preference-selector">
    <a-form-item
      label="旅行偏好"
      required
      :help="tripStore.formData.fieldErrors.preferences"
      :validate-status="tripStore.formData.fieldErrors.preferences ? 'error' : ''"
    >
      <div class="selected-tags">
        <a-tag
          v-for="value in selectedList"
          :key="value"
          closable
          @close="handleDeselect(value)"
        >
          {{ options.find(o => o.value === value)?.label }}
        </a-tag>
      </div>

      <a-divider v-if="unselectedList.length > 0" style="margin: 12px 0" />

      <div class="available-options">
        <a-checkable-tag
          v-for="option in unselectedList"
          :key="option.value"
          class="preference-tag"
          @click="handleSelect(option.value)"
        >
          {{ option.label }}
        </a-checkable-tag>
      </div>
    </a-form-item>
  </div>
</template>

<style lang="scss" scoped>
.preference-selector {
  margin-bottom: 16px;
}

.selected-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  min-height: 32px;
  padding: 4px 0;

  :deep(.ant-tag) {
    margin: 0;
    padding: 4px 12px;
    font-size: 14px;
    border-radius: 16px;
    background: #e6f7ff;
    border-color: #91d5ff;
    color: #1890ff;

    &:hover {
      background: #1890ff;
      color: #fff;
    }

    :deep(.anticon-close) {
      margin-left: 6px;
      font-size: 12px;
    }
  }
}

.available-options {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 8px;
}

.preference-tag {
  padding: 6px 16px;
  font-size: 14px;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 1px solid #d9d9d9;
  background: #fafafa;

  &:hover {
    color: #1890ff;
    border-color: #1890ff;
  }

  &.ant-tag-checkable-checked {
    background: #1890ff;
    color: #fff;
    border-color: #1890ff;
  }
}
</style>
