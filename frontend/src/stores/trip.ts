import { defineStore } from 'pinia';
import { ref, computed, watch } from 'vue';
import type { TripRequest, TripFormData, TravelPlan } from '@/types/trip.types';
import { STORAGE_KEYS, APP_CONFIG } from '@/utils/constants';

export const useTripStore = defineStore('trip', () => {
  const formData = ref<TripFormData>({
    city: '',
    startDate: '',
    endDate: '',
    duration: 1,
    transportation: 'mixed',
    hotel: 'any',
    preferences: [],
    notes: '',
    validationStatus: 'pending',
    fieldErrors: {},
    isSubmitting: false
  });

  const currentPlan = ref<TravelPlan | null>(null);
  const selectedDayIndex = ref<number>(0);
  const isGeneratingPlan = ref<boolean>(false);

  const isFormValid = computed(() => formData.value.validationStatus === 'valid');
  const selectedDay = computed(() => currentPlan.value?.days[selectedDayIndex.value] || null);
  const totalDays = computed(() => currentPlan.value?.days.length || 0);

  function updateFormField<K extends keyof TripRequest>(field: K, value: TripRequest[K]): void {
    (formData.value as TripRequest)[field] = value;
    formData.value.fieldErrors[field] = undefined;
    validateField(field);
    
    if (field === 'startDate' || field === 'endDate') {
      updateDuration();
    }
  }

  function updateDuration(): void {
    if (formData.value.startDate && formData.value.endDate) {
      const start = new Date(formData.value.startDate);
      const end = new Date(formData.value.endDate);
      const diffTime = Math.abs(end.getTime() - start.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
      formData.value.duration = Math.max(1, Math.min(30, diffDays));
    }
  }

  function validateField(field: keyof TripRequest): boolean {
    const value = formData.value[field];
    let isValid = true;
    let errorMessage = '';

    switch (field) {
      case 'city':
        if (!value || (value as string).length < 2) {
          isValid = false;
          errorMessage = '城市名称至少2个字符';
        }
        break;
      case 'startDate':
        if (!value) {
          isValid = false;
          errorMessage = '请选择开始日期';
        } else if (new Date(value as string) < new Date()) {
          isValid = false;
          errorMessage = '开始日期不能早于今天';
        }
        break;
      case 'endDate':
        if (!value) {
          isValid = false;
          errorMessage = '请选择结束日期';
        } else if (formData.value.startDate && new Date(value as string) <= new Date(formData.value.startDate)) {
          isValid = false;
          errorMessage = '结束日期必须晚于开始日期';
        }
        break;
      case 'duration':
        if (typeof value !== 'number' || value < 1 || value > 30) {
          isValid = false;
          errorMessage = '旅行天数应为1-30天';
        }
        break;
      case 'preferences':
        if (!Array.isArray(value) || (value as string[]).length === 0) {
          isValid = false;
          errorMessage = '请至少选择一个旅行偏好';
        }
        break;
    }

    if (isValid) {
      formData.value.fieldErrors[field] = undefined;
    } else {
      formData.value.fieldErrors[field] = errorMessage;
    }

    return isValid;
  }

  function validateForm(): boolean {
    const fields: (keyof TripRequest)[] = ['city', 'startDate', 'endDate', 'duration', 'transportation', 'hotel', 'preferences'];
    let allValid = true;
    
    fields.forEach(field => {
      if (!validateField(field)) {
        allValid = false;
      }
    });

    formData.value.validationStatus = allValid ? 'valid' : 'invalid';
    return allValid;
  }

  function selectDay(index: number): void {
    if (index >= 0 && index < totalDays.value) {
      selectedDayIndex.value = index;
    }
  }

  function setCurrentPlan(plan: TravelPlan): void {
    currentPlan.value = plan;
    selectedDayIndex.value = 0;
  }

  function clearPlan(): void {
    currentPlan.value = null;
    selectedDayIndex.value = 0;
  }

  function setSubmitting(submitting: boolean): void {
    formData.value.isSubmitting = submitting;
    isGeneratingPlan.value = submitting;
  }

  function saveToLocalStorage(): void {
    try {
      const dataToSave = {
        city: formData.value.city,
        startDate: formData.value.startDate,
        endDate: formData.value.endDate,
        duration: formData.value.duration,
        transportation: formData.value.transportation,
        hotel: formData.value.hotel,
        preferences: formData.value.preferences,
        notes: formData.value.notes
      };
      localStorage.setItem(STORAGE_KEYS.LAST_FORM_DATA, JSON.stringify(dataToSave));
    } catch (e) {
      console.warn('Failed to save form data to localStorage:', e);
    }
  }

  function loadFromLocalStorage(): void {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.LAST_FORM_DATA);
      if (saved) {
        const data = JSON.parse(saved);
        formData.value.city = data.city || '';
        formData.value.startDate = data.startDate || '';
        formData.value.endDate = data.endDate || '';
        formData.value.duration = data.duration || 1;
        formData.value.transportation = data.transportation || 'mixed';
        formData.value.hotel = data.hotel || 'any';
        formData.value.preferences = data.preferences || [];
        formData.value.notes = data.notes || '';
      }
    } catch (e) {
      console.warn('Failed to load form data from localStorage:', e);
    }
  }

  function resetForm(): void {
    formData.value = {
      city: '',
      startDate: '',
      endDate: '',
      duration: 1,
      transportation: 'mixed',
      hotel: 'any',
      preferences: [],
      notes: '',
      validationStatus: 'pending',
      fieldErrors: {},
      isSubmitting: false
    };
    currentPlan.value = null;
    selectedDayIndex.value = 0;
    isGeneratingPlan.value = false;
  }

  watch([() => formData.value.city, () => formData.value.preferences], () => {
    saveToLocalStorage();
  }, { deep: true });

  return {
    formData,
    currentPlan,
    selectedDayIndex,
    isGeneratingPlan,
    isFormValid,
    selectedDay,
    totalDays,
    updateFormField,
    validateForm,
    selectDay,
    setCurrentPlan,
    clearPlan,
    setSubmitting,
    saveToLocalStorage,
    loadFromLocalStorage,
    resetForm
  };
});
