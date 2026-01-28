export interface ShareOptions {
  title: string;
  text: string;
  url: string;
}

export interface ExportOptions {
  format: 'pdf' | 'image' | 'html';
  includeMap?: boolean;
  includeWeather?: boolean;
  includeRestaurants?: boolean;
  theme?: 'light' | 'dark';
  quality?: 'low' | 'medium' | 'high';
}

export interface ShareContent {
  title: string;
  description: string;
  image?: string;
  url?: string;
}

export interface GeneratedImage {
  dataUrl: string;
  width: number;
  height: number;
  format: string;
}

export interface GeneratedPDF {
  data: Blob;
  filename: string;
  pageCount: number;
}

export interface ShareState {
  isExporting: boolean;
  exportProgress: number;
  error: string | null;
  lastExportedImage: GeneratedImage | null;
  lastExportedPDF: GeneratedPDF | null;
  shareLink: string | null;
  shareLinkExpiry: string | null;
}

export interface TripPlanShareData {
  planId: string;
  title: string;
  city: string;
  dates: {
    start: string;
    end: string;
  };
  days: Array<{
    dayNumber: number;
    date: string;
    attractions: Array<{
      name: string;
      address: string;
      coordinates?: [number, number];
    }>;
    hotels?: Array<{
      name: string;
      address: string;
    }>;
    restaurants?: Array<{
      name: string;
      address: string;
      type: string;
    }>;
  }>;
  weather?: {
    summary: string;
    temperature: string;
  };
  createdAt: string;
}

export interface ShareChannel {
  id: string;
  name: string;
  icon: string;
  color: string;
  supportNativeShare: boolean;
}

export const SHARE_CHANNELS: ShareChannel[] = [
  {
    id: 'wechat',
    name: '微信',
    icon: '💬',
    color: '#07c160',
    supportNativeShare: false
  },
  {
    id: 'moments',
    name: '朋友圈',
    icon: '🖼️',
    color: '#07c160',
    supportNativeShare: false
  },
  {
    id: 'weibo',
    name: '微博',
    icon: '📢',
    color: '#e6162d',
    supportNativeShare: false
  },
  {
    id: 'qq',
    name: 'QQ',
    icon: '💼',
    color: '#12b7f5',
    supportNativeShare: false
  },
  {
    id: 'email',
    name: '邮件',
    icon: '📧',
    color: '#1890ff',
    supportNativeShare: true
  },
  {
    id: 'link',
    name: '复制链接',
    icon: '🔗',
    color: '#722ed1',
    supportNativeShare: false
  }
];

export const EXPORT_FORMATS: Array<{
  value: ExportOptions['format'];
  label: string;
  icon: string;
  description: string;
}> = [
  {
    value: 'pdf',
    label: 'PDF 文档',
    icon: '📄',
    description: '适合打印和保存'
  },
  {
    value: 'image',
    label: '图片',
    icon: '🖼️',
    description: '适合社交媒体分享'
  },
  {
    value: 'html',
    label: '网页',
    icon: '🌐',
    description: '适合在线查看'
  }
];

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

export function generateShareUrl(planId: string, baseUrl: string = window.location.origin): string {
  return `${baseUrl}/share/${planId}`;
}

export function generateShareText(plan: TripPlanShareData): string {
  const dateRange = `${plan.dates.start} - ${plan.dates.end}`;
  const dayCount = plan.days.length;
  const attractionCount = plan.days.reduce((sum, day) => sum + day.attractions.length, 0);
  
  return `【${plan.title}】
📍 ${plan.city}
📅 ${dateRange}
🗓️ ${dayCount}天行程
🏛️ 包含${attractionCount}个景点

${plan.weather ? `🌤️ ${plan.weather.temperature} · ${plan.weather.summary}` : ''}

快来看看我的旅行计划吧！`;
}

export function generateHashtags(plan: TripPlanShareData): string[] {
  const hashtags = [
    `#${plan.city}旅行`,
    `#旅行计划`,
    `#AI旅行规划`
  ];
  
  if (plan.days.length > 0) {
    hashtags.push(`#${plan.days.length}日游`);
  }
  
  return hashtags;
}
