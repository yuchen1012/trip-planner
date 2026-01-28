<script setup lang="ts">
interface Props {
  content: string;
}

defineProps<Props>();
</script>

<template>
  <div class="thinking-process">
    <div class="thinking-header">
      <span class="thinking-icon">💭</span>
      <span class="thinking-label">AI 思考中...</span>
    </div>
    <div class="thinking-content">
      {{ content }}
    </div>
  </div>
</template>

<style lang="scss" scoped>
.thinking-process {
  background: linear-gradient(135deg, #e6f7ff 0%, #f0f5ff 100%);
  border-radius: 8px;
  padding: 16px 20px;
  margin-bottom: 16px;
  border-left: 3px solid #1890ff;
}

.thinking-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.thinking-icon {
  font-size: 18px;
}

.thinking-label {
  font-size: 14px;
  font-weight: 500;
  color: #1890ff;
}

.thinking-content {
  font-size: 14px;
  line-height: 1.7;
  color: rgba(0, 0, 0, 0.75);
  font-style: italic;
}
</style>
