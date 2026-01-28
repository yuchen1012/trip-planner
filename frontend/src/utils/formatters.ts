import dayjs from 'dayjs';
import 'dayjs/locale/zh-cn';
import type { GeoLocation } from '@/types/trip.types';

dayjs.locale('zh-cn');

export function formatDate(date: string, format: string = 'YYYY-MM-DD'): string {
  return dayjs(date).format(format);
}

export function formatDateTime(date: string): string {
  return dayjs(date).format('YYYY-MM-DD HH:mm:ss');
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) {
    return `${minutes}分钟`;
  }
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  if (remainingMinutes === 0) {
    return `${hours}小时`;
  }
  return `${hours}小时${remainingMinutes}分钟`;
}

export function formatDistance(meters: number): string {
  if (meters < 1000) {
    return `${Math.round(meters)}米`;
  }
  return `${(meters / 1000).toFixed(1)}公里`;
}

export function formatTemperature(celsius: number): string {
  return `${celsius}°C`;
}

export function formatPrice(cost: number, currency: string = 'CNY'): string {
  if (currency === 'CNY') {
    return `¥${cost.toFixed(0)}`;
  }
  return `${cost} ${currency}`;
}

export function formatRating(rating: number): string {
  return rating.toFixed(1);
}

export function formatLocation(location: GeoLocation): string {
  return `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`;
}

export function calculateDaysBetween(startDate: string, endDate: string): number {
  return dayjs(endDate).diff(dayjs(startDate), 'day') + 1;
}

export function generateDateRange(startDate: string, days: number): string[] {
  const dates: string[] = [];
  for (let i = 0; i < days; i++) {
    dates.push(dayjs(startDate).add(i, 'day').format('YYYY-MM-DD'));
  }
  return dates;
}

export function getWeekday(date: string): string {
  const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  return weekdays[dayjs(date).day()];
}

export function getRelativeTime(date: string): string {
  const now = dayjs();
  const target = dayjs(date);
  const diffDays = target.diff(now, 'day');
  
  if (diffDays === 0) return '今天';
  if (diffDays === 1) return '明天';
  if (diffDays === -1) return '昨天';
  if (diffDays > 0 && diffDays < 7) return `${diffDays}天后`;
  if (diffDays < 0 && diffDays > -7) return `${Math.abs(diffDays)}天前`;
  
  return formatDate(date);
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
}

export function stripMarkdown(text: string): string {
  return text
    .replace(/#{1,6}\s/g, '')
    .replace(/\*\*|__/g, '')
    .replace(/\*|_/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\n+/g, ' ')
    .trim();
}
