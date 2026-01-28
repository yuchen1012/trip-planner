<template>
  <error-boundary>
    <template #fallback>
      <a-config-provider :theme="theme">
        <a-result
          status="500"
          title="页面错误"
          sub-title="抱歉，页面发生了错误，请刷新重试"
        >
          <template #extra>
            <a-button type="primary" @click="reload">
              刷新页面
            </a-button>
          </template>
        </a-result>
      </a-config-provider>
    </template>
    
    <a-config-provider :theme="theme">
      <app-layout>
        <router-view v-slot="{ Component, route }">
          <transition name="page-fade" mode="out-in">
            <keep-alive :include="cachedViews">
              <component :is="Component" :key="route.path" />
            </keep-alive>
          </transition>
        </router-view>
      </app-layout>
      
      <global-loading :visible="globalLoading" :text="loadingText" />
      
      <toast-container />
    </a-config-provider>
  </error-boundary>
</template>

<script setup lang="ts">
import { ref, computed, provide, watch, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { ErrorBoundary } from './components/ErrorBoundary';
import { GlobalLoading } from './components/Loading';
import { ToastContainer } from './components/Toast/toast';
import AppLayout from './components/Layout/AppLayout.vue';

const route = useRoute();

const cachedViews = ref<string[]>(['HomeView']);

const globalLoading = ref(false);
const loadingText = ref('');

function showLoading(text: string = '加载中...'): void {
  loadingText.value = text;
  globalLoading.value = true;
}

function hideLoading(): void {
  globalLoading.value = false;
  loadingText.value = '';
}

provide('loading', { showLoading, hideLoading });
provide('toast', {
  success: (msg: string) => console.log('Success:', msg),
  error: (msg: string) => console.log('Error:', msg),
  warning: (msg: string) => console.log('Warning:', msg),
  info: (msg: string) => console.log('Info:', msg)
});

const theme = {
  token: {
    colorPrimary: '#1890ff',
    borderRadius: 8,
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
  }
};

function reload(): void {
  window.location.reload();
}

watch(() => route.path, (newPath) => {
  if (!cachedViews.value.includes(route.name as string)) {
    cachedViews.value.push(route.name as string);
  }
});

onMounted(() => {
  console.log('App mounted');
});
</script>

<style>
@import './styles/variables.css';
@import './styles/global.css';

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html {
  font-size: 16px;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  line-height: 1.5;
  color: #333;
  background-color: #f5f5f5;
}

#app {
  min-height: 100vh;
}

a {
  color: #1890ff;
  text-decoration: none;
  transition: color 0.2s ease;
}

a:hover {
  color: #40a9ff;
}

button {
  cursor: pointer;
  font-family: inherit;
}

input, textarea, select {
  font-family: inherit;
}

.page-fade-enter-active,
.page-fade-leave-active {
  transition: opacity 0.2s ease;
}

.page-fade-enter-from,
.page-fade-leave-to {
  opacity: 0;
}

.page-fade-enter-to,
.page-fade-leave-from {
  opacity: 1;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.slide-up-enter-active,
.slide-up-leave-active {
  transition: all 0.3s ease;
}

.slide-up-enter-from,
.slide-up-leave-to {
  opacity: 0;
  transform: translateY(20px);
}

.slide-down-enter-active,
.slide-down-leave-active {
  transition: all 0.3s ease;
}

.slide-down-enter-from,
.slide-down-leave-to {
  opacity: 0;
  transform: translateY(-20px);
}

@media (max-width: 576px) {
  html {
    font-size: 14px;
  }
}
</style>
