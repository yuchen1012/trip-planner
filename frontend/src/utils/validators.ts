import type { Rule } from 'ant-design-vue/es/form';
import { TransportationPreference, HotelPreference } from '@/types/trip.types';

export const requiredRule: Rule = {
  required: true,
  message: '此项为必填项'
};

export const cityRule: Rule = {
  required: true,
  message: '请输入目的地城市',
  min: 2,
  max: 50,
  trigger: 'blur'
};

export function dateRangeRule(startField: string, endField: string): Rule {
  return {
    validator: async (_rule: unknown, value: string) => {
      const startDateInput = document.querySelector(`[name="${startField}"]`) as HTMLInputElement;
      if (value && startDateInput?.value && new Date(value) <= new Date(startDateInput.value)) {
        return Promise.reject(new Error('结束日期必须晚于开始日期'));
      }
      return Promise.resolve();
    },
    trigger: 'change'
  };
}

export const durationRule: Rule = {
  required: true,
  type: 'number',
  min: 1,
  max: 30,
  message: '旅行天数应在 1-30 天之间'
};

export const transportationRule: Rule = {
  required: true,
  type: 'string',
  enum: Object.values(TransportationPreference),
  message: '请选择交通方式'
};

export const hotelRule: Rule = {
  required: true,
  type: 'string',
  enum: Object.values(HotelPreference),
  message: '请选择酒店类型'
};

export const preferencesRule: Rule = {
  required: true,
  type: 'array',
  min: 1,
  message: '请至少选择一个旅行偏好'
};

export const notesRule: Rule = {
  type: 'string',
  max: 500,
  message: '备注信息不能超过 500 个字符'
};

export function createTripFormRules(): Record<string, Rule[]> {
  return {
    city: [requiredRule, cityRule],
    startDate: [requiredRule],
    endDate: [requiredRule, dateRangeRule('startDate', 'endDate')],
    duration: [requiredRule, durationRule],
    transportation: [requiredRule, transportationRule],
    hotel: [requiredRule, hotelRule],
    preferences: [requiredRule, preferencesRule],
    notes: [notesRule]
  };
}
