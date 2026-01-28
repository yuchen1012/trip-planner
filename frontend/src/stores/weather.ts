import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { WeatherForecast, Weather, HourlyWeather, WeatherAlert, WeatherLocation } from '../types/weather.types';
import { weatherService } from '../services/weather.service';

export const useWeatherStore = defineStore('weather', () => {
  const forecast = ref<WeatherForecast | null>(null);
  const isLoading = ref(false);
  const error = ref<string | null>(null);
  const lastUpdate = ref<string | null>(null);
  const temperatureUnit = ref<'celsius' | 'fahrenheit'>('celsius');

  const currentWeather = computed(() => forecast.value?.current || null);
  const hourlyWeather = computed(() => forecast.value?.hourly || []);
  const dailyWeather = computed(() => forecast.value?.daily || []);
  const alerts = computed(() => forecast.value?.alerts || []);
  const location = computed(() => forecast.value?.location || null);

  async function getForecast(
    city?: string,
    coordinates?: [number, number],
    days: number = 7
  ): Promise<WeatherForecast | null> {
    isLoading.value = true;
    error.value = null;

    try {
      const result = await weatherService.getForecast({
        city,
        coordinates,
        days
      });

      forecast.value = result;
      lastUpdate.value = new Date().toISOString();
      return result;
    } catch (e) {
      error.value = e instanceof Error ? e.message : '获取天气预报失败';
      throw e;
    } finally {
      isLoading.value = false;
    }
  }

  async function getCurrent(city?: string, coordinates?: [number, number]): Promise<Weather | null> {
    isLoading.value = true;
    error.value = null;

    try {
      const result = await weatherService.getCurrent(city, coordinates);
      if (forecast.value) {
        forecast.value.current = result;
      }
      return result;
    } catch (e) {
      error.value = e instanceof Error ? e.message : '获取当前天气失败';
      throw e;
    } finally {
      isLoading.value = false;
    }
  }

  async function getHourly(city?: string, coordinates?: [number, number]): Promise<HourlyWeather[]> {
    isLoading.value = true;
    error.value = null;

    try {
      const result = await weatherService.getHourly(city, coordinates);
      if (forecast.value) {
        forecast.value.hourly = result;
      }
      return result;
    } catch (e) {
      error.value = e instanceof Error ? e.message : '获取逐小时天气预报失败';
      throw e;
    } finally {
      isLoading.value = false;
    }
  }

  async function getAlerts(coordinates: [number, number]): Promise<WeatherAlert[]> {
    isLoading.value = true;
    error.value = null;

    try {
      const result = await weatherService.getAlerts(coordinates);
      if (forecast.value) {
        forecast.value.alerts = result;
      }
      return result;
    } catch (e) {
      error.value = e instanceof Error ? e.message : '获取天气预警失败';
      throw e;
    } finally {
      isLoading.value = false;
    }
  }

  function setTemperatureUnit(unit: 'celsius' | 'fahrenheit'): void {
    temperatureUnit.value = unit;
  }

  function toggleTemperatureUnit(): void {
    temperatureUnit.value = temperatureUnit.value === 'celsius' ? 'fahrenheit' : 'celsius';
  }

  function clearForecast(): void {
    forecast.value = null;
    lastUpdate.value = null;
    error.value = null;
  }

  function clearError(): void {
    error.value = null;
  }

  function isStale(): boolean {
    if (!lastUpdate.value) return true;
    const thirtyMinutes = 30 * 60 * 1000;
    return Date.now() - new Date(lastUpdate.value).getTime() > thirtyMinutes;
  }

  return {
    forecast,
    isLoading,
    error,
    lastUpdate,
    temperatureUnit,
    currentWeather,
    hourlyWeather,
    dailyWeather,
    alerts,
    location,
    getForecast,
    getCurrent,
    getHourly,
    getAlerts,
    setTemperatureUnit,
    toggleTemperatureUnit,
    clearForecast,
    clearError,
    isStale
  };
});
