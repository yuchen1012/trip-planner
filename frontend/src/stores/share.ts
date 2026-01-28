import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { TripPlanShareData, GeneratedImage, GeneratedPDF, ShareState } from '../types/share.types';
import { shareService, downloadFile, copyToClipboard, shareToNative } from '../services/share.service';

export const useShareStore = defineStore('share', () => {
  const isExporting = ref(false);
  const exportProgress = ref(0);
  const error = ref<string | null>(null);
  const lastExportedImage = ref<GeneratedImage | null>(null);
  const lastExportedPDF = ref<GeneratedPDF | null>(null);
  const shareLink = ref<string | null>(null);
  const shareLinkExpiry = ref<string | null>(null);

  const canShare = computed(() => {
    return typeof navigator !== 'undefined' && 'share' in navigator;
  });

  async function generateShareLink(planData: TripPlanShareData): Promise<string> {
    isExporting.value = true;
    error.value = null;
    exportProgress.value = 10;

    try {
      const result = await shareService.generateShareLink(planData);
      shareLink.value = result.shareUrl;
      shareLinkExpiry.value = result.expiry;
      exportProgress.value = 100;
      return result.shareUrl;
    } catch (e) {
      error.value = e instanceof Error ? e.message : '生成分享链接失败';
      throw e;
    } finally {
      isExporting.value = false;
    }
  }

  async function exportToPDF(planData: TripPlanShareData, options: {
    includeMap?: boolean;
    includeWeather?: boolean;
    theme?: 'light' | 'dark';
  } = {}): Promise<void> {
    isExporting.value = true;
    error.value = null;
    exportProgress.value = 0;

    try {
      exportProgress.value = 30;
      const pdf = await shareService.exportToPDF(planData, options);
      exportProgress.value = 80;
      downloadFile(pdf.data, pdf.filename);
      lastExportedPDF.value = pdf;
      exportProgress.value = 100;
    } catch (e) {
      error.value = e instanceof Error ? e.message : '导出 PDF 失败';
      throw e;
    } finally {
      isExporting.value = false;
    }
  }

  async function exportToImage(planData: TripPlanShareData, options: {
    format?: 'png' | 'jpeg' | 'webp';
    quality?: number;
    width?: number;
  } = {}): Promise<GeneratedImage> {
    isExporting.value = true;
    error.value = null;
    exportProgress.value = 0;

    try {
      exportProgress.value = 30;
      const image = await shareService.exportToImage(planData, options);
      exportProgress.value = 80;
      downloadFile(
        await (await fetch(image.dataUrl)).blob(),
        `${planData.title.replace(/\s+/g, '_')}.${image.format}`
      );
      lastExportedImage.value = image;
      exportProgress.value = 100;
      return image;
    } catch (e) {
      error.value = e instanceof Error ? e.message : '导出图片失败';
      throw e;
    } finally {
      isExporting.value = false;
    }
  }

  async function copyShareLink(): Promise<void> {
    if (!shareLink.value) {
      throw new Error('请先生成分享链接');
    }
    await copyToClipboard(shareLink.value);
  }

  async function shareToChannels(options: {
    title: string;
    text: string;
    url: string;
  }): Promise<void> {
    const success = await shareToNative(options);
    if (!success && shareLink.value) {
      await copyToClipboard(`${options.title}\n${options.text}\n链接: ${options.url}`);
    }
  }

  async function shareViaWechat(content: {
    title: string;
    description: string;
    url: string;
    imageUrl?: string;
  }): Promise<void> {
    shareService.shareToWechat(content);
  }

  function clearExport(): void {
    lastExportedImage.value = null;
    lastExportedPDF.value = null;
    exportProgress.value = 0;
  }

  function clearShareLink(): void {
    shareLink.value = null;
    shareLinkExpiry.value = null;
  }

  function clearError(): void {
    error.value = null;
  }

  function reset(): void {
    isExporting.value = false;
    exportProgress.value = 0;
    error.value = null;
    lastExportedImage.value = null;
    lastExportedPDF.value = null;
    shareLink.value = null;
    shareLinkExpiry.value = null;
  }

  return {
    isExporting,
    exportProgress,
    error,
    lastExportedImage,
    lastExportedPDF,
    shareLink,
    shareLinkExpiry,
    canShare,
    generateShareLink,
    exportToPDF,
    exportToImage,
    copyShareLink,
    shareToChannels,
    shareViaWechat,
    clearExport,
    clearShareLink,
    clearError,
    reset
  };
});
