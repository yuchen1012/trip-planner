<template>
  <div class="share-panel">
    <div class="panel-header">
      <h3 class="panel-title">分享旅行计划</h3>
      <span class="plan-title" v-if="planTitle">{{ planTitle }}</span>
    </div>

    <div class="share-link-section" v-if="showShareLink">
      <div class="section-label">分享链接</div>
      <div class="share-link-box">
        <a-input
          :value="shareLink"
          readonly
          placeholder="点击下方按钮生成分享链接"
        >
          <template #prefix>
            <span>🔗</span>
          </template>
        </a-input>
        <a-button type="primary" @click="handleCopyLink" :loading="isExporting">
          <template #icon>
            <span>📋</span>
          </template>
          {{ copied ? '已复制' : '复制链接' }}
        </a-button>
      </div>
      <div class="linkExpiry" v-if="shareLinkExpiry">
        链接有效期至: {{ formatExpiry }}
      </div>
    </div>

    <div class="native-share-section" v-if="canShare && showNativeShare">
      <a-button type="primary" size="large" block @click="handleNativeShare" :loading="isExporting">
        <template #icon>
          <span>📤</span>
        </template>
        使用系统分享
      </a-button>
    </div>

    <div class="channels-section" v-if="showChannels">
      <div class="section-label">分享到</div>
      <div class="channels-grid">
        <div
          v-for="channel in channels"
          :key="channel.id"
          class="channel-item"
          :style="{ '--channel-color': channel.color }"
          @click="handleChannelClick(channel.id)"
        >
          <span class="channel-icon">{{ channel.icon }}</span>
          <span class="channel-name">{{ channel.name }}</span>
        </div>
      </div>
    </div>

    <a-divider />

    <div class="export-section">
      <div class="section-label">导出旅行计划</div>
      
      <div class="export-options">
        <div
          v-for="format in exportFormats"
          :key="format.value"
          class="export-option"
          :class="{ selected: selectedFormat === format.value }"
          @click="selectedFormat = format.value as ExportOptions['format']"
        >
          <span class="format-icon">{{ format.icon }}</span>
          <div class="format-info">
            <span class="format-name">{{ format.label }}</span>
            <span class="format-desc">{{ format.description }}</span>
          </div>
          <a-radio :checked="selectedFormat === format.value" />
        </div>
      </div>

      <div class="export-settings">
        <div class="setting-item">
          <span class="setting-label">包含地图</span>
          <a-switch v-model:checked="includeMap" />
        </div>
        <div class="setting-item">
          <span class="setting-label">包含天气</span>
          <a-switch v-model:checked="includeWeather" />
        </div>
      </div>

      <a-button
        type="primary"
        block
        size="large"
        :loading="isExporting"
        :disabled="!selectedFormat"
        @click="handleExport"
      >
        <template #icon>
          <span>⬇️</span>
        </template>
        {{ getExportButtonText }}
      </a-button>

      <div v-if="exportProgress > 0 && exportProgress < 100" class="export-progress">
        <a-progress :percent="exportProgress" :show-info="false" status="active" />
        <span class="progress-text">导出中... {{ exportProgress }}%</span>
      </div>
    </div>

    <a-modal
      v-model:open="showQRCode"
      title="分享到微信"
      :footer="null"
      centered
    >
      <div class="qrcode-container">
        <div class="qrcode-placeholder">
          <span class="qrcode-icon">📱</span>
          <p>扫描二维码分享到微信</p>
        </div>
        <div class="qrcode-instruction">
          <p>1. 打开微信扫一扫</p>
          <p>2. 扫描上方二维码</p>
          <p>3. 分享给好友或朋友圈</p>
        </div>
      </div>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue';
import { message } from 'ant-design-vue';
import { useShareStore } from '../../stores/share';
import { SHARE_CHANNELS, EXPORT_FORMATS, formatFileSize } from '../../types/share.types';
import type { TripPlanShareData, ExportOptions } from '../../types/share.types';

interface Props {
  planData: TripPlanShareData;
  showShareLink?: boolean;
  showNativeShare?: boolean;
  showChannels?: boolean;
  showExport?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  showShareLink: true,
  showNativeShare: true,
  showChannels: true,
  showExport: true
});

const emit = defineEmits<{
  (e: 'exportComplete', type: string): void;
  (e: 'shareComplete', channel: string): void;
}>();

const shareStore = useShareStore();

const channels = SHARE_CHANNELS;
const exportFormats = EXPORT_FORMATS;

const selectedFormat = ref<ExportOptions['format']>('pdf');
const includeMap = ref(true);
const includeWeather = ref(true);
const showQRCode = ref(false);
const copied = ref(false);

const isExporting = computed(() => shareStore.isExporting);
const exportProgress = computed(() => shareStore.exportProgress);
const error = computed(() => shareStore.error);
const shareLink = computed(() => shareStore.shareLink);
const shareLinkExpiry = computed(() => shareStore.shareLinkExpiry);
const canShare = computed(() => shareStore.canShare);
const planTitle = computed(() => props.planData.title);

const formatExpiry = computed(() => {
  if (!shareLinkExpiry.value) return '';
  const date = new Date(shareLinkExpiry.value);
  return date.toLocaleString('zh-CN', {
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
});

const getExportButtonText = computed(() => {
  switch (selectedFormat.value) {
    case 'pdf':
      return '导出 PDF';
    case 'image':
      return '导出图片';
    case 'html':
      return '导出网页';
    default:
      return '导出';
  }
});

async function handleCopyLink(): Promise<void> {
  try {
    if (!shareLink.value) {
      await shareStore.generateShareLink(props.planData);
    }
    await shareStore.copyShareLink();
    copied.value = true;
    message.success('链接已复制到剪贴板');
    setTimeout(() => {
      copied.value = false;
    }, 2000);
  } catch (e) {
    message.error('复制失败，请稍后重试');
  }
}

async function handleNativeShare(): Promise<void> {
  const shareText = generateShareContent();
  try {
    await shareStore.shareToChannels({
      title: shareText.title,
      text: shareText.text,
      url: shareText.url
    });
    message.success('分享成功');
    emit('shareComplete', 'native');
  } catch {
    message.info('分享已取消');
  }
}

function generateShareContent(): { title: string; text: string; url: string } {
  const { planData } = props;
  return {
    title: `${planData.city} ${planData.days.length}日旅行计划`,
    text: `我在 ${planData.city} 的${planData.days.length}天旅行计划，包含${planData.days.reduce((sum, d) => sum + d.attractions.length, 0)}个景点，点击查看详情！`,
    url: shareLink.value || ''
  };
}

function handleChannelClick(channelId: string): void {
  switch (channelId) {
    case 'wechat':
    case 'moments':
      showQRCode.value = true;
      break;
    case 'link':
      handleCopyLink();
      break;
    case 'email':
      window.location.href = `mailto:?subject=${encodeURIComponent(props.planData.title)}&body=${encodeURIComponent(generateShareContent().text + '\n\n链接: ' + (shareLink.value || ''))}`;
      break;
    default:
      message.info(`${channelId} 分享功能开发中`);
  }
}

async function handleExport(): Promise<void> {
  try {
    switch (selectedFormat.value) {
      case 'pdf':
        await shareStore.exportToPDF(props.planData, {
          includeMap: includeMap.value,
          includeWeather: includeWeather.value
        });
        message.success('PDF 已下载');
        break;
      case 'image':
        await shareStore.exportToImage(props.planData);
        message.success('图片已下载');
        break;
      case 'html':
        message.info('网页导出功能开发中');
        return;
    }
    emit('exportComplete', selectedFormat.value);
  } catch (e) {
    message.error('导出失败，请稍后重试');
  }
}

watch(error, (newError) => {
  if (newError) {
    message.error(newError);
    shareStore.clearError();
  }
});

onMounted(() => {
  if (shareLink.value) {
    shareStore.clearShareLink();
  }
});
</script>

<style scoped>
.share-panel {
  background: white;
  border-radius: 12px;
  padding: 20px;
}

.panel-header {
  margin-bottom: 20px;
}

.panel-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0 0 4px;
}

.plan-title {
  font-size: 14px;
  color: #999;
}

.section-label {
  font-size: 14px;
  font-weight: 500;
  color: #333;
  margin-bottom: 12px;
}

.share-link-section {
  margin-bottom: 20px;
}

.share-link-box {
  display: flex;
  gap: 8px;
}

.share-link-box .ant-input {
  flex: 1;
}

.linkExpiry {
  margin-top: 8px;
  font-size: 12px;
  color: #999;
}

.native-share-section {
  margin-bottom: 20px;
}

.channels-section {
  margin-bottom: 20px;
}

.channels-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.channel-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 16px 12px;
  background: #fafafa;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.channel-item:hover {
  background: #f0f0f0;
  transform: translateY(-2px);
}

.channel-icon {
  font-size: 28px;
}

.channel-name {
  font-size: 12px;
  color: #666;
}

.export-section {
  margin-top: 20px;
}

.export-options {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 16px;
}

.export-option {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: #fafafa;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.export-option:hover {
  background: #f0f0f0;
}

.export-option.selected {
  background: #e6f7ff;
  border: 1px solid #1890ff;
}

.format-icon {
  font-size: 28px;
}

.format-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.format-name {
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

.format-desc {
  font-size: 12px;
  color: #999;
}

.export-settings {
  display: flex;
  gap: 24px;
  margin-bottom: 16px;
  padding: 12px;
  background: #fafafa;
  border-radius: 8px;
}

.setting-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.setting-label {
  font-size: 14px;
  color: #666;
}

.export-progress {
  margin-top: 16px;
  text-align: center;
}

.progress-text {
  font-size: 12px;
  color: #999;
  margin-top: 8px;
  display: block;
}

.qrcode-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
}

.qrcode-placeholder {
  width: 200px;
  height: 200px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: #fafafa;
  border-radius: 12px;
}

.qrcode-icon {
  font-size: 64px;
  margin-bottom: 12px;
}

.qrcode-instruction {
  text-align: left;
  font-size: 14px;
  color: #666;
}

.qrcode-instruction p {
  margin: 8px 0;
}

@media (max-width: 576px) {
  .channels-grid {
    grid-template-columns: repeat(3, 1fr);
  }

  .export-settings {
    flex-direction: column;
    gap: 12px;
  }
}
</style>
