# 前端开发快速入门指南

**分支**：`001-ai-travel-streaming` | **日期**：2026-01-28

**技术栈**：Vue 3 + TypeScript + Vite + Ant Design Vue + 高德地图 JavaScript API + Axios

## 概述

本文档为 AI 旅行流式规划前端项目的开发快速入门指南，涵盖开发环境搭建、项目结构说明、本地开发流程、构建部署等关键信息。开发团队成员可按照本指南快速搭建开发环境并开始代码编写。

本项目采用 Vue 3 组合式 API 和 TypeScript 构建前端应用，使用 Vite 作为构建工具，Ant Design Vue 作为 UI 组件库，高德地图 JavaScript API 实现地图功能，Axios 处理 HTTP 请求和 SSE 流式响应。所有代码遵循项目宪章规定的代码质量标准和测试要求。

## 环境要求

### 必需软件

在开始开发之前，请确保开发环境已安装以下软件。版本号表示最低要求，使用更稳定的 LTS 版本通常更安全。

| 软件 | 版本要求 | 说明 |
|------|----------|------|
| Node.js | 18.0.0+ | 建议使用 LTS 版本（当前推荐 20.x） |
| npm | 9.0.0+ | Node.js 自带，或使用 pnpm/yarn |
| Git | 2.0.0+ | 版本控制必需 |
| VS Code | 1.80.0+ | 推荐 IDE，其他编辑器亦可 |

### 推荐 VS Code 扩展

为提升开发效率和代码质量，建议安装以下 VS Code 扩展。这些扩展提供智能代码补全、语法检查、代码格式化等功能，与项目配置无缝集成。

| 扩展名称 | 功能说明 |
|----------|----------|
| Volar | Vue 3 官方语言支持，提供语法高亮和类型检查 |
| TypeScript Vue Plugin | TypeScript Vue 语言支持 |
| ESLint | 代码规范检查 |
| Prettier - Code Formatter | 代码格式化 |
| Vue 3 Snippets | Vue 3 代码片段快速输入 |
| SCSS Formatter | SCSS 样式格式化 |

## 项目初始化

### 克隆仓库

首先克隆项目仓库并切换到功能分支。所有开发工作应在功能分支上进行，不允许直接修改 main 分支。

```bash
# 克隆仓库
git clone https://github.com/your-org/trip-planner.git
cd trip-planner

# 切换到功能分支
git checkout 001-ai-travel-streaming

# 拉取最新代码
git pull origin 001-ai-travel-streaming
```

### 安装依赖

项目依赖通过 npm 管理。首次克隆项目或依赖更新后，需要运行 npm install 安装所有依赖包。

```bash
# 进入前端目录
cd frontend

# 安装项目依赖
npm install

# 安装完成后验证依赖版本
npm list vue typescript vite ant-design-vue
```

### 环境变量配置

项目使用环境变量配置敏感信息和环境差异配置。创建 `.env` 文件并配置必要参数。

```bash
# 复制环境变量模板
cp .env.example .env

# 编辑配置文件
vim .env
```

`.示例env` 文件内容：

```env
# API 基础地址
VITE_API_BASE_URL=http://localhost:8080/api

# 高德地图 Web API 密钥
VITE_AMAP_API_KEY=your_amap_api_key_here

# 是否启用 API 日志
VITE_ENABLE_API_LOGGING=true

# 应用标题
VITE_APP_TITLE=AI 旅行规划
```

高德地图 API 密钥需要前往[高德开放平台](https://lbs.amap.com/)注册账号并创建应用后获取。密钥必须在高德平台配置为当前开发域名，否则地图功能无法正常工作。

## 项目结构

### 目录结构说明

前端项目采用功能模块化的目录结构，相关代码按功能组织在一起，便于维护和团队协作。

```
frontend/
├── src/
│   ├── main.ts              # 应用入口文件
│   ├── App.vue              # 根组件
│   ├── router/              # 路由配置
│   │   └── index.ts
│   ├── stores/              # Pinia 状态管理
│   │   ├── trip.ts
│   │   ├── streaming.ts
│   │   └── user.ts
│   ├── services/            # API 服务层
│   │   ├── api.ts           # Axios 实例配置
│   │   ├── trip.service.ts
│   │   └── streaming.service.ts
│   ├── composables/         # 组合式函数
│   │   ├── useStreaming.ts
│   │   ├── useForm.ts
│   │   └── useMap.ts
│   ├── components/          # 通用组件
│   │   ├── ui/
│   │   ├── form/
│   │   └── streaming/
│   ├── views/               # 页面视图
│   │   ├── HomeView.vue
│   │   ├── PlanView.vue
│   │   └── DayDetailView.vue
│   ├── features/            # 功能模块
│   │   ├── trip-form/
│   │   ├── streaming/
│   │   ├── map/
│   │   ├── weather/
│   │   └── restaurant/
│   ├── utils/               # 工具函数
│   │   ├── validators.ts
│   │   ├── formatters.ts
│   │   └── constants.ts
│   ├── types/               # TypeScript 类型
│   │   ├── trip.types.ts
│   │   ├── api.types.ts
│   │   └── map.types.ts
│   ├── assets/              # 静态资源
│   │   ├── styles/
│   │   └── images/
│   └── locales/             # 国际化
│       ├── zh-CN.ts
│       └── en-US.ts
├── tests/                   # 测试文件
│   ├── unit/
│   └── e2e/
├── public/                  # 公共静态资源
│   └── amap-key.js
├── index.html
├── vite.config.ts
├── tsconfig.json
├── eslint.config.js
└── package.json
```

### 核心文件说明

理解核心文件的职责有助于快速定位和修改代码。以下是项目中最核心的文件及其作用。

`main.ts` 是应用入口文件，负责创建 Vue 应用实例、挂载根组件、配置 Pinia 状态管理和 Vue Router 路由。应用初始化逻辑、插件安装和全局配置均在此文件完成。

`App.vue` 是根组件，定义应用的整体布局结构。根组件通常包含全局导航栏、主要内容区域和底部版权信息等。页面级别的组件通过 router-view 渲染。

`router/index.ts` 定义应用的路由配置，包括各页面的路径、组件映射、路由守卫等。路由懒加载配置可优化首屏加载性能。

`stores/` 目录下的文件是 Pinia 状态存储，每个 store 负责管理特定领域的状态。trip store 管理行程相关状态，streaming store 管理流式数据状态，user store 管理用户相关状态。

`services/` 目录包含 API 服务层代码。api.ts 配置文件 Axios 实例、请求拦截器和响应拦截器。各个功能模块的服务文件封装具体的 API 调用。

## 本地开发

### 启动开发服务器

使用 Vite 提供的开发服务器进行本地开发，支持热模块替换（HMR），代码修改后无需刷新页面即可看到更新。

```bash
# 在 frontend 目录下执行
npm run dev
```

开发服务器默认运行在 `http://localhost:5173`。启动成功后，终端会显示访问地址和控制台信息。修改代码后，页面会自动更新，保留当前状态。

### 配置代理

开发环境通常需要配置代理解决跨域问题。在 `vite.config.ts` 中配置代理，将 API 请求转发到后端服务器。

```typescript
// vite.config.ts
export default defineConfig({
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true
      }
    }
  }
});
```

### 代码检查与格式化

项目配置了 ESLint 和 Prettier 进行代码规范检查和格式化。开发过程中应定期运行检查命令确保代码质量。

```bash
# 检查代码问题
npm run lint

# 自动格式化代码
npm run format

# 同时检查并尝试修复
npm run lint:fix
```

代码检查会在提交时自动运行（通过 husky 钩子），如果检查不通过，提交将被拒绝。确保在提交前解决所有 lint 错误。

### 运行测试

项目使用 Vitest 进行单元测试，Playwright 进行端到端测试。开发过程中应编写测试并确保测试通过。

```bash
# 运行单元测试
npm run test

# 运行单元测试并查看覆盖率
npm run test:coverage

# 运行 E2E 测试
npm run test:e2e

# 监听模式运行测试（开发时使用）
npm run test:watch
```

## 常用命令

以下是开发过程中常用的 npm 命令，熟练使用这些命令可以提升开发效率。

| 命令 | 功能说明 |
|------|----------|
| `npm run dev` | 启动开发服务器 |
| `npm run build` | 构建生产版本 |
| `npm run preview` | 预览生产构建 |
| `npm run lint` | 检查代码规范 |
| `npm run format` | 格式化代码 |
| `npm run test` | 运行单元测试 |
| `npm run test:e2e` | 运行端到端测试 |
| `npm run typecheck` | TypeScript 类型检查 |
| `npm run build:dll` | 预构建 DLL 提升构建速度 |

## 开发规范

### 代码风格

项目遵循 Vue 3 官方风格指南和项目宪章规定的代码质量标准。关键规范包括以下几个方面。

组件文件使用 PascalCase 命名法，如 `TripForm.vue`、`StreamingViewer.vue`。组合式函数使用 use 前缀命名，如 `useStreaming.ts`、`useForm.ts`。工具函数使用 camelCase 命名，如 `validators.ts`、`formatters.ts`。

组件使用 `<script setup>` 语法糖，模板和脚本分离。Props 和 Emits 使用 TypeScript 类型定义。复杂组件应添加 JSDoc 注释说明功能和使用方法。

### Git 提交规范

提交信息应遵循 conventional commits 规范，格式为 `type(scope): description`。常用的 type 包括 feat（新功能）、fix（修复 bug）、docs（文档更新）、refactor（代码重构）、test（测试相关）和 chore（构建配置）。

```bash
# 提交信息示例
git commit -m "feat(trip-form): add city autocomplete functionality"
git commit -m "fix(streaming): resolve connection drop issue"
git commit -m "docs(readme): update quickstart guide"
```

### 分支管理

所有开发工作应在功能分支上进行。分支命名采用 `feature/xxx` 或 `序号-功能名` 的格式，如 `feature/map-integration` 或 `001-ai-travel-streaming`。主分支和发布分支受保护，不能直接推送代码。

## 构建与部署

### 生产构建

使用 Vite 进行生产构建，优化后的代码输出到 `dist/` 目录。

```bash
# 执行生产构建
npm run build

# 构建产物分析
npm run build -- --report
```

构建产物会自动进行代码分割、资源压缩和缓存优化。`dist/` 目录下的文件可直接部署到静态资源服务器。

### 部署配置

生产环境部署时，需要正确配置服务器将所有请求指向 `index.html`，确保 Vue Router 的 history 模式正常工作。

```nginx
# Nginx 配置示例
server {
    listen 80;
    server_name trip-planner.example.com;
    root /var/www/trip-planner/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass http://backend:8080;
    }
}
```

## 常见问题

### 依赖安装失败

如果 npm install 安装依赖失败，尝试以下步骤解决。首先清除 npm 缓存：`npm cache clean --force`。然后删除 node_modules 目录和 package-lock.json 文件，重新安装：`rm -rf node_modules package-lock.json && npm install`。

如果问题仍然存在，检查网络连接和 npm 镜像配置。npm 官方镜像在国内访问较慢，建议使用国内镜像源：`npm config set registry https://registry.npmmirror.com`。

### 类型检查错误

TypeScript 类型检查不通过时，首先阅读错误信息定位问题代码。常见问题包括：类型声明缺失、泛型参数不匹配、对象属性拼写错误等。可运行 `npm run typecheck` 获取完整的类型错误列表。

### 地图加载失败

高德地图加载失败通常是 API 密钥配置问题。检查 `.env` 文件中的 `VITE_AMAP_API_KEY` 是否正确，高德平台是否配置了当前域名。查看浏览器控制台是否有具体的错误信息。

### 热更新不生效

如果修改代码后页面没有自动更新，尝试重启开发服务器：`Ctrl+C` 停止后重新运行 `npm run dev`。确保没有使用不兼容的 VS Code 扩展导致编辑器与 Vite HMR 冲突。

## 相关资源

以下是开发过程中可能需要参考的官方文档和技术资源。

| 资源 | 链接 |
|------|------|
| Vue 3 文档 | https://vuejs.org/ |
| TypeScript 文档 | https://www.typescriptlang.org/ |
| Vite 文档 | https://vitejs.dev/ |
| Ant Design Vue | https://antdv.com/ |
| 高德地图 JS API | https://lbs.amap.com/api/jsapi-v2/ |
| Pinia 文档 | https://pinia.vuejs.org/ |
| Vue Router | https://router.vuejs.org/ |
