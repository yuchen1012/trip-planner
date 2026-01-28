export interface Weather {
  date: string;
  temperature: Temperature;
  humidity: number;
  weather: WeatherCondition;
  wind: Wind;
  visibility: number;
  uvIndex: number;
  sunrise: string;
  sunset: string;
  moonrise: string;
  moonset: string;
  moonPhase: string;
}

export interface Temperature {
  high: number;
  low: number;
  current: number;
  feelsLike: number;
}

export interface WeatherCondition {
  main: string;
  description: string;
  icon: string;
  code: number;
}

export interface Wind {
  speed: number;
  direction: string;
  directionDegree: number;
  gust: number;
}

export interface HourlyWeather {
  time: string;
  temperature: number;
  weather: WeatherCondition;
  precipitation: number;
  humidity: number;
}

export interface WeatherAlert {
  event: string;
  sender: string;
  start: string;
  end: string;
  description: string;
  severity: 'minor' | 'moderate' | 'severe' | 'extreme';
}

export interface WeatherLocation {
  name: string;
  country: string;
  timezone: string;
  coordinates: {
    lat: number;
    lng: number;
  };
}

export interface WeatherForecast {
  location: WeatherLocation;
  current: Weather;
  hourly: HourlyWeather[];
  daily: Weather[];
  alerts: WeatherAlert[];
}

export interface WeatherSearchParams {
  city?: string;
  coordinates?: [number, number];
  days?: number;
}

export interface WeatherState {
  forecast: WeatherForecast | null;
  currentWeather: Weather | null;
  hourlyWeather: HourlyWeather[];
  dailyWeather: Weather[];
  alerts: WeatherAlert[];
  location: WeatherLocation | null;
  isLoading: boolean;
  error: string | null;
  lastUpdate: string | null;
}

export type TemperatureUnit = 'celsius' | 'fahrenheit';
export type WindSpeedUnit = 'kmh' | 'mph' | 'ms';

export const WEATHER_CONDITIONS: Record<string, { icon: string; label: string; color: string }> = {
  Clear: { icon: '☀️', label: '晴朗', color: '#52c41a' },
  Clouds: { icon: '☁️', label: '多云', color: '#bae7ff' },
  Rain: { icon: '🌧️', label: '下雨', color: '#1890ff' },
  Drizzle: { icon: '🌦️', label: '小雨', color: '#69c0ff' },
  Thunderstorm: { icon: '⛈️', label: '雷暴', color: '#096dd9' },
  Snow: { icon: '❄️', label: '下雪', color: '#e6f7ff' },
  Mist: { icon: '🌫️', label: '薄雾', color: '#91d5ff' },
  Fog: { icon: '🌫️', label: '雾', color: '#91d5ff' },
  Haze: { icon: '🌫️', label: '霾', color: '#d9d9d9' },
  Dust: { icon: '🌪️', label: '沙尘', color: '#d46b08' },
  Sand: { icon: '🌪️', label: '沙尘', color: '#d46b08' },
  Ash: { icon: '🌋', label: '火山灰', color: '#874d00' },
  Squall: { icon: '🌬️', label: '阵风', color: '#adc6ff' },
  Tornado: { icon: '🌪️', label: '龙卷风', color: '#adc6ff' }
};

export function getWeatherCondition(condition: string): { icon: string; label: string; color: string } {
  return WEATHER_CONDITIONS[condition] || { icon: '🌡️', label: condition, color: '#999' };
}

export function formatTemperature(celsius: number, unit: TemperatureUnit = 'celsius'): string {
  if (unit === 'fahrenheit') {
    return `${Math.round(celsius * 9 / 5 + 32)}°F`;
  }
  return `${Math.round(celsius)}°C`;
}

export function formatWindSpeed(kmh: number, unit: WindSpeedUnit = 'kmh'): string {
  switch (unit) {
    case 'mph':
      return `${(kmh * 0.621371).toFixed(1)} mph`;
    case 'ms':
      return `${(kmh / 3.6).toFixed(1)} m/s`;
    default:
      return `${kmh.toFixed(1)} km/h`;
  }
}

export function formatTime(timeStr: string, timezone: string): string {
  const date = new Date(timeStr);
  return date.toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: timezone
  });
}

export function formatDate(dateStr: string, format: 'short' | 'long' | 'weekday' = 'short'): string {
  const date = new Date(dateStr);
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  if (date.toDateString() === today.toDateString()) {
    return '今天';
  }
  if (date.toDateString() === tomorrow.toDateString()) {
    return '明天';
  }

  switch (format) {
    case 'long':
      return date.toLocaleDateString('zh-CN', {
        month: 'long',
        day: 'numeric'
      });
    case 'weekday':
      return date.toLocaleDateString('zh-CN', { weekday: 'long' });
    default:
      return date.toLocaleDateString('zh-CN', {
        month: 'numeric',
        day: 'numeric'
      });
  }
}

export function getWindDirection(degree: number): string {
  const directions = ['北', '东北', '东', '东南', '南', '西南', '西', '西北'];
  const index = Math.round(degree / 45) % 8;
  return directions[index];
}

export function getClothingAdvice(temperature: number): string {
  if (temperature >= 28) {
    return '建议穿短袖、短裤等轻薄衣物，注意防晒';
  } else if (temperature >= 23) {
    return '建议穿长袖、薄外套，适合春季服装';
  } else if (temperature >= 18) {
    return '建议穿外套、夹克，早晚温差大';
  } else if (temperature >= 10) {
    return '建议穿毛衣、大衣，注意保暖';
  } else if (temperature >= 5) {
    return '建议穿羽绒服、厚外套，注意防寒';
  } else {
    return '非常寒冷，建议减少外出，务必保暖';
  }
}

export function getTravelAdvice(weather: Weather): string {
  const conditions = ['Rain', 'Drizzle', 'Thunderstorm', 'Snow', 'Fog', 'Haze'];
  if (conditions.includes(weather.weather.main)) {
    return `天气${getWeatherCondition(weather.weather.main).label}，建议携带雨具，注意出行安全`;
  }
  if (weather.temperature.current > 30) {
    return '气温较高，注意防暑，多喝水';
  }
  if (weather.temperature.current < 5) {
    return '气温较低，注意保暖防寒';
  }
  return '天气适宜出行，祝您旅途愉快';
}
