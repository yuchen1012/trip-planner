<template>
  <a-layout class="app-layout" :class="{ 'sidebar-collapsed': sidebarCollapsed }">
    <a-layout-sider
      v-if="showSidebar"
      v-model:collapsed="sidebarCollapsed"
      :trigger="null"
      collapsible
      :width="260"
      :collapsed-width="80"
      class="app-sidebar"
      :style="{ background: '#001529' }"
    >
      <div class="sidebar-logo">
        <router-link to="/">
          <img src="/logo.svg" alt="Logo" class="logo-icon" />
          <span v-if="!sidebarCollapsed" class="logo-text">AI 旅行规划</span>
        </router-link>
      </div>
      
      <a-menu
        v-model:selectedKeys="selectedKeys"
        v-model:openKeys="openKeys"
        mode="inline"
        theme="dark"
        class="sidebar-menu"
      >
        <a-menu-item key="home" @click="handleMenuClick('/')">
          <template #icon>
            <span>🏠</span>
          </template>
          <span>首页</span>
        </a-menu-item>
        
        <a-menu-item key="plans" @click="handleMenuClick('/plans')">
          <template #icon>
            <span>📋</span>
          </template>
          <span>我的计划</span>
        </a-menu-item>
        
        <a-menu-item key="favorites" @click="handleMenuClick('/favorites')">
          <template #icon>
            <span>⭐</span>
          </template>
          <span>收藏夹</span>
        </a-menu-item>
        
        <a-menu-item key="settings" @click="handleMenuClick('/settings')">
          <template #icon>
            <span>⚙️</span>
          </template>
          <span>设置</span>
        </a-menu-item>
      </a-menu>
      
      <div v-if="!sidebarCollapsed" class="sidebar-footer">
        <div class="user-info">
          <a-avatar :size="36" :style="{ backgroundColor: '#1890ff' }">
            {{ userName?.charAt(0) || 'U' }}
          </a-avatar>
          <div class="user-details">
            <span class="user-name">{{ userName || '旅行者' }}</span>
            <span class="user-plan">Premium 会员</span>
          </div>
        </div>
      </div>
    </a-layout-sider>
    
    <a-layout class="main-layout">
      <a-layout-header v-if="showHeader" class="app-header">
        <div class="header-left">
          <a-button
            v-if="showSidebar"
            type="text"
            @click="toggleSidebar"
            class="sidebar-toggle"
          >
            <template #icon>
              <span>{{ sidebarCollapsed ? '→' : '←' }}</span>
            </template>
          </a-button>
          
          <a-breadcrumb v-if="showBreadcrumb" class="breadcrumb">
            <a-breadcrumb-item>
              <router-link to="/">首页</router-link>
            </a-breadcrumb-item>
            <a-breadcrumb-item v-for="crumb in breadcrumbs" :key="crumb.path">
              <router-link v-if="crumb.path" :to="crumb.path">
                {{ crumb.title }}
              </router-link>
              <span v-else>{{ crumb.title }}</span>
            </a-breadcrumb-item>
          </a-breadcrumb>
        </div>
        
        <div class="header-right">
          <a-button type="text" @click="handleSearch" class="header-btn">
            <template #icon>
              <span>🔍</span>
            </template>
          </a-button>
          
          <a-badge :count="notificationCount" :offset="[-5, 5]">
            <a-button type="text" @click="handleNotifications" class="header-btn">
              <template #icon>
                <span>🔔</span>
              </template>
            </a-button>
          </a-badge>
          
          <a-dropdown :trigger="['click']">
            <a-button type="text" class="header-btn user-dropdown">
              <a-avatar :size="28" :style="{ backgroundColor: '#1890ff' }">
                {{ userName?.charAt(0) || 'U' }}
              </a-avatar>
            </a-button>
            <template #overlay>
              <a-menu>
                <a-menu-item key="profile">
                  <span>👤 个人中心</span>
                </a-menu-item>
                <a-menu-item key="settings">
                  <span>⚙️ 设置</span>
                </a-menu-item>
                <a-menu-divider />
                <a-menu-item key="logout">
                  <span>🚪 退出登录</span>
                </a-menu-item>
              </a-menu>
            </template>
          </a-dropdown>
        </div>
      </a-layout-header>
      
      <a-layout-content class="app-content">
        <div class="content-wrapper" :class="{ 'full-width': fullWidthContent }">
          <slot />
        </div>
      </a-layout-content>
      
      <a-layout-footer v-if="showFooter" class="app-footer">
        <div class="footer-content">
          <span>AI 智能旅行规划 © {{ currentYear }}</span>
          <div class="footer-links">
            <a href="#" @click.prevent="handleAbout">关于我们</a>
            <a href="#" @click.prevent="handleHelp">帮助中心</a>
            <a href="#" @click.prevent="handlePrivacy">隐私政策</a>
          </div>
        </div>
      </a-layout-footer>
    </a-layout>
    
    <a-drawer
      v-model:open="showMobileMenu"
      placement="left"
      :width="260"
      :closable="false"
      class="mobile-sidebar"
    >
      <div class="mobile-menu-content">
        <div class="mobile-logo">
          <img src="/logo.svg" alt="Logo" />
          <span>AI 旅行规划</span>
        </div>
        
        <a-menu mode="inline" class="mobile-menu">
          <a-menu-item key="home" @click="handleMenuClick('/')">
            <template #icon>
              <span>🏠</span>
            </template>
            <span>首页</span>
          </a-menu-item>
          
          <a-menu-item key="plans" @click="handleMenuClick('/plans')">
            <template #icon>
              <span>📋</span>
            </template>
            <span>我的计划</span>
          </a-menu-item>
          
          <a-menu-item key="favorites" @click="handleMenuClick('/favorites')">
            <template #icon>
              <span>⭐</span>
            </template>
            <span>收藏夹</span>
          </a-menu-item>
          
          <a-menu-item key="settings" @click="handleMenuClick('/settings')">
            <template #icon>
              <span>⚙️</span>
            </template>
            <span>设置</span>
          </a-menu-item>
        </a-menu>
      </div>
    </a-drawer>
  </a-layout>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useMediaQuery } from '../../composables/useMediaQuery';

interface Breadcrumb {
  title: string;
  path?: string;
}

interface Props {
  showSidebar?: boolean;
  showHeader?: boolean;
  showFooter?: boolean;
  showBreadcrumb?: boolean;
  fullWidthContent?: boolean;
  userName?: string;
  notificationCount?: number;
}

const props = withDefaults(defineProps<Props>(), {
  showSidebar: true,
  showHeader: true,
  showFooter: true,
  showBreadcrumb: true,
  fullWidthContent: false,
  userName: '',
  notificationCount: 0
});

const emit = defineEmits<{
  (e: 'search'): void;
  (e: 'notifications'): void;
  (e: 'menuClick', path: string): void;
}>();

const router = useRouter();
const route = useRoute();
const isMobile = useMediaQuery('(max-width: 768px)');

const sidebarCollapsed = ref(false);
const showMobileMenu = ref(false);
const selectedKeys = ref<string[]>([]);
const openKeys = ref<string[]>([]);

const currentYear = computed(() => new Date().getFullYear());

const breadcrumbs = computed<Breadcrumb[]>(() => {
  const matched = route.matched.filter(r => r.meta?.title);
  return matched.map(r => ({
    title: r.meta.title as string,
    path: r.path !== route.path ? r.path : undefined
  }));
});

function toggleSidebar(): void {
  if (isMobile.value) {
    showMobileMenu.value = !showMobileMenu.value;
  } else {
    sidebarCollapsed.value = !sidebarCollapsed.value;
    localStorage.setItem('sidebarCollapsed', String(sidebarCollapsed.value));
  }
}

function handleMenuClick(path: string): void {
  showMobileMenu.value = false;
  emit('menuClick', path);
  if (path !== route.path) {
    router.push(path);
  }
}

function handleSearch(): void {
  emit('search');
}

function handleNotifications(): void {
  emit('notifications');
}

function handleAbout(): void {
  router.push('/about');
}

function handleHelp(): void {
  router.push('/help');
}

function handlePrivacy(): void {
  router.push('/privacy');
}

watch(() => route.path, (path) => {
  const keyMap: Record<string, string> = {
    '/': 'home',
    '/plans': 'plans',
    '/favorites': 'favorites',
    '/settings': 'settings'
  };
  selectedKeys.value = [keyMap[path] || 'home'];
}, { immediate: true });

onMounted(() => {
  const savedCollapsed = localStorage.getItem('sidebarCollapsed');
  if (savedCollapsed !== null) {
    sidebarCollapsed.value = savedCollapsed === 'true';
  }
});
</script>

<style scoped>
.app-layout {
  min-height: 100vh;
}

.app-sidebar {
  position: fixed;
  left: 0;
  top: 0;
  bottom: 0;
  z-index: 100;
  overflow: auto;
  height: 100vh;
  transition: all 0.2s ease;
}

.main-layout {
  margin-left: 260px;
  transition: margin-left 0.2s ease;
}

.sidebar-collapsed .main-layout {
  margin-left: 80px;
}

.sidebar-logo {
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  overflow: hidden;
}

.sidebar-logo a {
  display: flex;
  align-items: center;
  gap: 12px;
  color: white;
  text-decoration: none;
}

.logo-icon {
  width: 32px;
  height: 32px;
  flex-shrink: 0;
}

.logo-text {
  font-size: 16px;
  font-weight: 600;
  white-space: nowrap;
}

.sidebar-menu {
  border-right: none;
}

.sidebar-footer {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 16px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-details {
  display: flex;
  flex-direction: column;
}

.user-name {
  font-size: 14px;
  font-weight: 500;
  color: white;
}

.user-plan {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.65);
}

.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  background: white;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
  position: sticky;
  top: 0;
  z-index: 99;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.sidebar-toggle {
  font-size: 18px;
}

.breadcrumb {
  margin-left: 8px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.header-btn {
  font-size: 18px;
}

.user-dropdown {
  padding: 4px;
}

.app-content {
  min-height: calc(100vh - 64px - 70px);
  padding: 24px;
  background: #f5f5f5;
}

.content-wrapper {
  max-width: 1200px;
  margin: 0 auto;
}

.content-wrapper.full-width {
  max-width: none;
}

.app-footer {
  background: white;
  padding: 24px;
}

.footer-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  max-width: 1200px;
  margin: 0 auto;
  font-size: 14px;
  color: #666;
}

.footer-links {
  display: flex;
  gap: 24px;
}

.footer-links a {
  color: #666;
  text-decoration: none;
}

.footer-links a:hover {
  color: #1890ff;
}

.mobile-menu-content {
  padding: 0;
}

.mobile-logo {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.mobile-logo img {
  width: 32px;
  height: 32px;
}

.mobile-logo span {
  font-size: 16px;
  font-weight: 600;
}

.mobile-menu {
  border: none;
}

@media (max-width: 768px) {
  .app-sidebar {
    display: none;
  }
  
  .main-layout {
    margin-left: 0;
  }
  
  .sidebar-collapsed .main-layout {
    margin-left: 0;
  }
  
  .app-header {
    padding: 0 16px;
  }
  
  .breadcrumb {
    display: none;
  }
  
  .app-content {
    padding: 16px;
  }
  
  .footer-content {
    flex-direction: column;
    gap: 12px;
    text-align: center;
  }
}
</style>
