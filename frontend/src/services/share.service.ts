import axios from 'axios';
import type {
  TripPlanShareData,
  GeneratedImage,
  GeneratedPDF,
  ShareOptions
} from '../types/share.types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

const shareApi = axios.create({
  baseURL: `${API_BASE_URL}/share`,
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json'
  }
});

shareApi.interceptors.response.use(
  (response) => response.data,
  (error) => {
    console.error('Share API Error:', error);
    throw new Error(error.response?.data?.message || '分享服务请求失败');
  }
);

export const shareService = {
  async generateShareLink(planData: TripPlanShareData): Promise<{
    shareId: string;
    shareUrl: string;
    expiry: string;
  }> {
    const response = await shareApi.post('/link', planData);
    return response;
  },

  async getShareData(shareId: string): Promise<TripPlanShareData> {
    const response = await shareApi.get(`/${shareId}`);
    return response;
  },

  async exportToPDF(planData: TripPlanShareData, options: {
    includeMap?: boolean;
    includeWeather?: boolean;
    theme?: 'light' | 'dark';
  } = {}): Promise<GeneratedPDF> {
    const response = await shareApi.post('/export/pdf', {
      plan: planData,
      options
    }, {
      responseType: 'blob'
    });

    const blob = new Blob([response], { type: 'application/pdf' });
    return {
      data: blob,
      filename: `${planData.title.replace(/\s+/g, '_')}_旅行计划.pdf`,
      pageCount: 1
    };
  },

  async exportToImage(planData: TripPlanShareData, options: {
    format?: 'png' | 'jpeg' | 'webp';
    quality?: number;
    width?: number;
  } = {}): Promise<GeneratedImage> {
    const response = await shareApi.post('/export/image', {
      plan: planData,
      options: {
        format: options.format || 'png',
        quality: options.quality || 0.92,
        width: options.width || 1080
      }
    }, {
      responseType: 'blob'
    });

    const blob = new Blob([response]);
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          resolve({
            dataUrl: reader.result as string,
            width: img.width,
            height: img.height,
            format: options.format || 'png'
          });
        };
        img.onerror = reject;
        img.src = reader.result as string;
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  },

  async exportToHTML(planData: TripPlanShareData): Promise<string> {
    const response = await shareApi.post('/export/html', planData, {
      responseType: 'blob'
    });

    const blob = new Blob([response], { type: 'text/html' });
    return blob.text();
  }
};

export function downloadFile(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function copyToClipboard(text: string): Promise<void> {
  if (navigator.clipboard) {
    return navigator.clipboard.writeText(text);
  }

  return new Promise((resolve, reject) => {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-9999px';
    document.body.appendChild(textArea);
    textArea.select();
    try {
      document.execCommand('copy');
      resolve();
    } catch (e) {
      reject(e);
    } finally {
      document.body.removeChild(textArea);
    }
  });
}

export async function shareToNative(options: ShareOptions): Promise<boolean> {
  if (navigator.share) {
    try {
      await navigator.share({
        title: options.title,
        text: options.text,
        url: options.url
      });
      return true;
    } catch (e) {
      if ((e as Error).name !== 'AbortError') {
        console.error('Share failed:', e);
      }
      return false;
    }
  }
  return false;
}

export function shareToWechat(content: {
  title: string;
  description: string;
  url: string;
  imageUrl?: string;
}): void {
  if ((window as unknown as { wx?: unknown }).wx) {
    (window as unknown as { wx: { onMenuShareTimeline: (config: unknown) => void; onMenuShareAppMessage: (config: unknown) => void } }).wx.ready(() => {
      (window as unknown as { wx: { onMenuShareTimeline: (config: unknown) => void; onMenuShareAppMessage: (config: unknown) => void } }).wx.onMenuShareTimeline({
        title: content.title,
        link: content.url,
        imgUrl: content.imageUrl || ''
      });
      (window as unknown as { wx: { onMenuShareTimeline: (config: unknown) => void; onMenuShareAppMessage: (config: unknown) => void } }).wx.onMenuShareAppMessage({
        title: content.title,
        desc: content.description,
        link: content.url,
        imgUrl: content.imageUrl || ''
      });
    });
  }
}

export async function generateShareImage(element: HTMLElement): Promise<GeneratedImage> {
  const html2canvas = (await import('html2canvas')).default;
  
  const canvas = await html2canvas(element, {
    useCORS: true,
    allowTaint: true,
    backgroundColor: '#ffffff',
    scale: 2
  });

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) {
        const reader = new FileReader();
        reader.onload = () => {
          resolve({
            dataUrl: reader.result as string,
            width: canvas.width,
            height: canvas.height,
            format: 'png'
          });
        };
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      } else {
        reject(new Error('Failed to generate image'));
      }
    }, 'image/png');
  });
}

export default shareService;
