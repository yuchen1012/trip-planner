# 实现计划：AI 旅行流式规划前端

**分支**：`001-ai-travel-streaming` | **日期**：2026-01-28 | **规范**：[链接](../spec.md)

**输入**：基于 Vue 3 + TypeScript + Vite + Ant Design Vue + 高德地图 JavaScript API + Axios 技术栈实现 AI 旅行流式规划前端。

## 摘要

本项目旨在构建一个类似 DeepSeek 的 AI 深度思考流式展示的旅行规划 Web 前端应用。用户通过表单填写旅行偏好信息（城市、日期、交通方式、酒店类型、旅行偏好等），系统以流式方式展示 AI 思考过程和最终生成的旅行规划。用户可以查看每日行程详情、景点地图标记、交通路线、天气预报和餐饮推荐。后端 API 已就绪，前端负责完整的用户交互界面开发。

核心价值主张包括三个层面：第一，流式思考过程展示提供透明度和用户参与感，这是本应用区别于传统旅行规划工具的核心差异化特性；第二，完整的旅行计划概览和每日详情导航帮助用户快速理解和浏览行程；第三，集成地图、天气、餐饮等辅助功能提供一站式旅行规划体验。

## 技术上下文

**语言与框架**：Vue 3.4+ 搭配 TypeScript 5.0+，采用 Composition API 和 `<script setup>` 语法糖构建组件。状态管理使用 Pinia 2.0，路由管理使用 Vue Router 4。构建工具选用 Vite 5.0 提供极速的开发体验和优化的生产构建。

**UI 组件库**：Ant Design Vue 4.0 作为主要 UI 组件库，提供丰富的企业级组件。表单组件使用 a-form 和 a-form-item 及其内置验证规则。列表和卡片组件展示行程概览、餐厅推荐等信息。模态框组件用于详情展示和确认对话框。加载状态组件展示流式处理过程中的进度指示。

**地图服务**：高德地图 JavaScript API 2.0 实现交互式地图功能。Marker 标记展示景点位置和信息卡片。Polyline 绘制景点之间的游览路线。PlaceSearch 插件支持地点搜索和周边查询。Geolocation 插件获取用户位置（如需要）。地图瓦片采用高德标准地图，标记图标自定义设计以区分不同类型地点。

**HTTP 客户端**：Axios 1.6 用于处理所有 HTTP 请求。SSE（Server-Sent Events）接收流式响应。请求拦截器统一处理认证令牌和请求头。响应拦截器统一处理错误和异常。超时配置为 30 秒，流式连接超时为 60 秒。

**主要依赖版本**：Vue 3.4.21、TypeScript 5.3.3、Vite 5.2.8、Ant Design Vue 4.2.3、Pinia 2.1.7、Vue Router 4.3.0、Axios 1.6.7、高德地图 JS API 2.0。

**存储方案**：使用 localStorage 缓存用户最近的表单填写记录和收藏的餐厅/景点。敏感信息（如认证令牌）使用 sessionStorage。应用配置和用户偏好存储在本地配置文件中。

**测试方案**：单元测试使用 Vitest 配合 Vue Test Utils。组件测试覆盖表单提交、流式显示、地图交互等核心功能。E2E 测试使用 Playwright 验证完整的用户流程。测试覆盖率目标为核心业务逻辑模块达到 85% 以上。

**目标平台**：桌面端 Chrome 90+、Firefox 90+、Safari 14+；移动端 iOS 14+ Safari、Android 8+ Chrome；响应式布局适配 320px 至 2560px 屏幕宽度。

**项目类型**：单页面应用（SPA），采用模块化组件架构，代码按功能模块组织便于维护和扩展。

**性能目标**：首次内容绘制（FCP）小于 1.5 秒，最大内容绘制（LCP）小于 3 秒，累积布局偏移（CLS）小于 0.1，交互到下一次绘制（INP）小于 200 毫秒。流式文本渲染保持 60-100 字符每秒的自然阅读速度。

**约束条件**：需遵守项目宪章规定的代码质量标准、测试标准和用户体验一致性要求。所有组件必须通过 ESLint 和 TypeScript 严格模式检查，配置 Vue 3 推荐的代码风格规则。

## 宪章检查

**门禁检查：在进入 Phase 0 研究之前必须通过，重新检查 Phase 1 设计之后的结果。**

### 代码质量标准检查

| 检查项 | 状态 | 说明 |
|--------|------|------|
| 类型安全 | ✅ 通过 | TypeScript 全面使用，所有函数签名、Props、State 均有类型定义 |
| 代码风格 | ✅ 通过 | 使用 ESLint + Prettier，遵循 Vue 3 官方风格指南 |
| 文档 | ✅ 通过 | 组件使用 JSDoc 注释，复杂逻辑添加行内注释 |
| 错误处理 | ✅ 通过 | Axios 拦截器统一处理，组件内 try-catch 捕获异常 |
| 模块化 | ✅ 通过 | 组件职责单一，工具函数按功能拆分，组合式函数复用逻辑 |
| 测试覆盖 | ✅ 通过 | Vitest 单元测试，Playwright E2E 测试，目标覆盖率 85%+ |

### 测试标准检查

| 检查项 | 状态 | 说明 |
|--------|------|------|
| 单元测试 | ✅ 通过 | 组件测试覆盖表单验证、流式显示、地图交互等 |
| 集成测试 | ✅ 通过 | API 调用测试验证请求响应契约，Pinia 状态测试 |
| 测试独立性 | ✅ 通过 | 每个测试用例独立运行，使用 beforeEach 重置状态 |
| 测试隔离 | ✅ 通过 | 外部服务（高德地图 API）使用 vi.mock 模拟 |
| 持续测试 | ✅ 通过 | CI 流水线配置测试步骤，测试失败阻断合并 |

### 用户体验一致性检查

| 检查项 | 状态 | 说明 |
|--------|------|------|
| 响应格式 | ✅ 通过 | 统一错误响应结构，成功响应包含 data 字段 |
| 错误消息 | ✅ 通过 | 用户友好错误提示，技术细节在控制台日志 |
| 反馈机制 | ✅ 通过 | 加载动画显示当前状态，流式输出实时反馈 |
| 响应式设计 | ✅ 通过 | Ant Design Grid 系统实现响应式布局 |

### 性能要求检查

| 检查项 | 状态 | 说明 |
|--------|------|------|
| 响应时间 | ✅ 通过 | 流式首字符显示目标 2 秒内，地图加载目标 3 秒内 |
| 资源效率 | ✅ 通过 | 地图按需加载，路由懒加载组件 |
| 缓存策略 | ✅ 通过 | 接口数据缓存，localStorage 持久化用户数据 |

**宪章检查结论**：全部通过，无需要复杂度追踪的违规项。

## 项目结构

### 文档结构（本功能）

```text
specs/001-ai-travel-streaming/
├── plan.md              # 本文件（/speckit.plan 命令输出）
├── research.md          # Phase 0 输出（技术调研结果）
├── data-model.md        # Phase 1 输出（前端数据模型）
├── contracts/           # Phase 1 输出（API 契约）
│   ├── openapi.yaml     # OpenAPI 3.0 格式 API 规范
│   └── streaming.md     # SSE 流式接口详细说明
├── quickstart.md        # Phase 1 输出（前端开发快速入门）
└── tasks.md             # Phase 2 输出（/speckit.tasks 命令输出）
```

### 源代码结构（仓库根目录）

```text
frontend/                    # 前端项目根目录
├── src/
│   ├── main.ts              # 应用入口
│   ├── App.vue              # 根组件
│   ├── router/
│   │   └── index.ts         # Vue Router 配置
│   ├── stores/              # Pinia 状态管理
│   │   ├── trip.ts          # 行程相关状态
│   │   ├── streaming.ts     # 流式数据状态
│   │   └── user.ts          # 用户相关状态
│   ├── services/            # API 服务层
│   │   ├── api.ts           # Axios 实例配置
│   │   ├── trip.service.ts  # 行程相关 API
│   │   └── streaming.service.ts  # SSE 流式 API
│   ├── composables/         # 组合式函数
│   │   ├── useStreaming.ts  # 流式数据处理
│   │   ├── useForm.ts       # 表单处理
│   │   └── useMap.ts        # 地图操作封装
│   ├── components/          # 通用组件
│   │   ├── ui/              # 基础 UI 组件
│   │   │   ├── LoadingSpinner.vue
│   │   │   ├── ErrorAlert.vue
│   │   │   └── EmptyState.vue
│   │   ├── form/            # 表单相关组件
│   │   │   ├── TripForm.vue
│   │   │   ├── DateRangePicker.vue
│   │   │   ├── PreferenceSelector.vue
│   │   │   └── FormField.vue
│   │   └── streaming/       # 流式展示组件
│   │       ├── StreamingViewer.vue
│   │       ├── ThinkingProcess.vue
│   │       └── StreamControls.vue
│   ├── views/               # 页面视图
│   │   ├── HomeView.vue     # 首页/表单页
│   │   ├── PlanView.vue     # 行程概览页
│   │   └── DayDetailView.vue # 每日详情页
│   ├── pages/               # 页面组件（路由组件）
│   │   ├── TripPlanner.vue
│   │   └── DayDetail.vue
│   ├── features/            # 功能模块
│   │   ├── trip-form/       # 行程表单模块
│   │   │   ├── components/
│   │   │   └── index.ts
│   │   ├── streaming/       # 流式展示模块
│   │   │   ├── components/
│   │   │   └── index.ts
│   │   ├── map/             # 地图模块
│   │   │   ├── components/
│   │   │   │   ├── MapView.vue
│   │   │   │   ├── MarkerLayer.vue
│   │   │   │   └── RouteLine.vue
│   │   │   └── index.ts
│   │   ├── weather/         # 天气模块
│   │   │   ├── components/
│   │   │   │   ├── WeatherCard.vue
│   │   │   │   └── WeatherDetail.vue
│   │   │   └── index.ts
│   │   └── restaurant/      # 餐饮模块
│   │       ├── components/
│   │       │   ├── RestaurantList.vue
│   │       │   └── RestaurantCard.vue
│   │       └── index.ts
│   ├── utils/               # 工具函数
│   │   ├── validators.ts    # 表单验证规则
│   │   ├── formatters.ts    # 数据格式化
│   │   └── constants.ts     # 常量定义
│   ├── types/               # TypeScript 类型定义
│   │   ├── trip.types.ts    # 行程相关类型
│   │   ├── api.types.ts     # API 响应类型
│   │   └── map.types.ts     # 地图相关类型
│   ├── assets/              # 静态资源
│   │   ├── styles/          # 全局样式
│   │   │   ├── main.scss
│   │   │   ├── variables.scss
│   │   │   └── theme.scss
│   │   └── images/          # 图片资源
│   └── locales/             # 国际化
│       ├── zh-CN.ts         # 中文语言包
│       └── en-US.ts         # 英文语言包
├── public/
│   └── amap-key.js          # 高德地图密钥配置
├── tests/
│   ├── unit/                # 单元测试
│   │   ├── components/
│   │   ├── composables/
│   │   └── services/
│   └── e2e/                 # E2E 测试
│       └── specs/
├── index.html               # HTML 入口
├── vite.config.ts           # Vite 配置
├── tsconfig.json            # TypeScript 配置
├── eslint.config.js         # ESLint 配置
├── .env                     # 环境变量
└── package.json             # 项目依赖
```

**结构决策说明**：采用功能模块目录（features/）组织代码，每个模块包含内聚的组件、服务和类型定义。这种结构便于团队并行开发和功能复用。通用组件集中在 components/ 目录，页面级组件在 views/ 目录，路由组件在 pages/ 目录。状态管理和服务层独立于组件层，通过组合式函数和 Pinia store 提供数据。

## Phase 0：调研

### 技术调研任务

1. **Vue 3 + TypeScript 项目最佳实践**：研究 Vue 3 组合式 API 的推荐用法，TypeScript 在 Vue 3 中的最佳配置，包括类型推断、泛型组件和 VueUse 库的使用模式。参考 Vue 官方示例和主流开源项目（如 Vitest、Pinia）的代码组织方式。

2. **SSE 流式响应在前端的技术实现**：研究 Server-Sent Events 在浏览器中的兼容性处理，断线重连机制的实现方案，以及 Vue 3 响应式系统与流式数据的结合方式。调研 Axios 拦截器处理 SSE 的配置方案。

3. **高德地图 JS API 与 Vue 3 的集成方式**：研究在 Vue 3 组件中安全加载和初始化高德地图 SDK 的最佳实践。调研第三方封装库（如 vue-amap）的优缺点，决定是否使用或自行封装原生 API 调用。关注地图标记自定义样式和交互事件的处理。

4. **Ant Design Vue 4.0 表单验证与动态表单**：研究 Ant Design Vue 的表单验证规则配置方式，动态表单字段的渲染方法，以及复杂验证逻辑的实现。调研多级联动选择器（城市-景点-餐厅）的数据联动机制。

5. **Vue 3 性能优化与懒加载策略**：研究路由组件懒加载的实现方式，大型组件的代码分割策略，以及地图等重型组件的按需加载方案。调研 Vue 3 的响应式系统性能优化技巧。

### 调研输出

所有调研结果将记录在 `research.md` 文件中，包含决策结论、选用方案的理由以及备选方案的比较分析。

## Phase 1：设计与契约

### 数据模型设计

前端数据模型定义存储在 `data-model.md`，包括 TypeScript 类型定义、接口契约和状态管理结构。

### API 契约

RESTful API 和 SSE 流式接口的详细规范存储在 `contracts/` 目录：

- `openapi.yaml`：符合 OpenAPI 3.0 标准的 REST API 规范
- `streaming.md`：SSE 流式接口的详细协议说明，包括事件类型、数据格式和错误处理规范

### 快速入门指南

前端开发环境搭建、配置说明和本地开发流程记录在 `quickstart.md`。

## 复杂度追踪

> 仅当宪章检查存在违规且需要论证时填写

本实现方案无需填写复杂度追踪表格，所有宪章检查项均已通过，无需额外论证。

## 待办事项

- [ ] Phase 0 调研完成（research.md）
- [ ] Phase 1 数据模型设计完成（data-model.md）
- [ ] Phase 1 API 契约生成完成（contracts/）
- [ ] Phase 1 快速入门指南完成（quickstart.md）
- [ ] Phase 2 任务分解完成（tasks.md）
