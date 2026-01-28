import axios from 'axios';
import type { WeatherForecast, WeatherSearchParams, HourlyWeather, Weather } from '../types/weather.types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

const weatherApi = axios.create({
  baseURL: `${API_BASE_URL}/weather`,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
});

weatherApi.interceptors.response.use(
  (response) => response.data,
  (error) => {
    console.error('Weather API Error:', error);
    throw new Error(error.response?.data?.message || '天气服务请求失败');
  }
);

export const weatherService = {
  async getForecast(params: WeatherSearchParams): Promise<WeatherForecast> {
    const response = await weatherApi.get('/forecast', {
      params: {
        city: params.city,
        lat: params.coordinates?.[1],
        lng: params.coordinates?.[0],
        days: params.days || 7
      }
    });
    return response;
  },

  async getCurrent(city?: string, coordinates?: [number, number]): Promise<Weather> {
    const response = await weatherApi.get('/current', {
      params: {
        city,
        lat: coordinates?.[1],
        lng: coordinates?.[0]
      }
    });
    return response;
  },

  async getHourly(city?: string, coordinates?: [number, number]): Promise<HourlyWeather[]> {
    const response = await weatherApi.get('/hourly', {
      params: {
        city,
        lat: coordinates?.[1],
        lng: coordinates?.[0]
      }
    });
    return response;
  },

  async getAlerts(coordinates: [number, number]): Promise<Array<{
    event: string;
    sender: string;
    start: string;
    end: string;
    description: string;
    severity: 'minor' | 'moderate' | 'severe' | 'extreme';
  }>> {
    const response = await weatherApi.get('/alerts', {
      params: {
        lat: coordinates[1],
        lng: coordinates[0]
      }
    });
    return response;
  }
};

export function getWeatherEmoji(condition: string): string {
  const conditionMap: Record<string, string> = {
    'Clear': '☀️',
    'Sunny': '☀️',
    'Clouds': '☁️',
    'Cloudy': '☁️',
    'Partly Cloudy': '⛅',
    'Rain': '🌧️',
    'Rainy': '🌧️',
    'Drizzle': '🌦️',
    'Thunderstorm': '⛈️',
    'Storm': '⛈️',
    'Snow': '❄️',
    'Snowy': '❄️',
    'Mist': '🌫️',
    'Fog': '🌫️',
    'Haze': '🌫️',
    'Dust': '🌪️',
    'Sand': '🌪️',
    'Wind': '💨',
    'Windy': '💨'
  };
  return conditionMap[condition] || '🌡️';
}

export function getBackgroundGradient(weather: Weather): string {
  const condition = weather.weather.main.toLowerCase();
  
  if (condition.includes('clear') || condition.includes('sunny')) {
    return 'linear-gradient(135deg, #74ebd5 0%, #ACB6E5 100%)';
  }
  if (condition.includes('cloud')) {
    return 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
  }
  if (condition.includes('rain') || condition.includes('drizzle')) {
    return 'linear-gradient(135deg, #373B44 0%, #4286f4 100%)';
  }
  if (condition.includes('thunderstorm')) {
    return 'linear-gradient(135deg, #232526 0%, #414345 100%)';
  }
  if (condition.includes('snow')) {
    return 'linear-gradient(135deg, #83a4d4 0%, #b6fbff 100%)';
  }
  return 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
}

export function getWeatherColor(condition: string): string {
  const colorMap: Record<string, string> = {
    'Clear': '#52c41a',
    'Clouds': '#bae7ff',
    'Rain': '#1890ff',
    'Drizzle': '#69c0ff',
    'Thunderstorm': '#096dd9',
    'Snow': '#e6f7ff',
    'Mist': '#91d5ff',
    'Fog': '#91d5ff',
    'Haze': '#d9d9d9'
  };
  return colorMap[condition] || '#1890ff';
}

export default weatherService;
