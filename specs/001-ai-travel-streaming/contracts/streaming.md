# SSE 流式接口详细规范

**分支**：`001-ai-travel-streaming` | **日期**：2026-01-28

**输入**：AI 旅行规划流式响应接口协议说明。

## 概述

本文档详细描述了旅行计划生成接口使用的 Server-Sent Events（SSE）流式响应协议。前端通过建立 SSE 连接接收 AI 思考过程和生成的旅行规划内容，实现类似 DeepSeek 的实时流式展示效果。

SSE 基于 HTTP 协议，服务器通过持续发送事件流向客户端推送数据。相比 WebSocket，SSE 只能实现服务器到客户端的单向通信，但具有更简单的协议栈、更好的浏览器兼容性，以及对现有 HTTP 基础设施的无缝支持。这些特性使 SSE 成为流式文本输出的理想选择。

## 连接建立

### 请求格式

前端通过 EventSource API 或 Fetch API 建立 SSE 连接。请求需要包含用户认证令牌，推荐在 URL 查询参数中传递以确保正确处理。

```http
GET /api/trips/generate?token=JWT_TOKEN HTTP/1.1
Host: api.trip-planner.example.com
Accept: text/event-stream
Connection: keep-alive
Cache-Control: no-cache
```

### 请求体

请求体包含用户填写的旅行偏好表单数据，JSON 格式编码。

```json
{
  "city": "Tokyo",
  "startDate": "2026-02-01",
  "endDate": "2026-02-07",
  "duration": 7,
  "transportation": "public_transit",
  "hotel": "mid_range",
  "preferences": ["culture", "food", "shopping"],
  "notes": "喜欢抹茶甜点，希望有购物时间"
}
```

### 响应头

成功的 SSE 连接响应头应包含以下关键字段。

```http
HTTP/1.1 200 OK
Content-Type: text/event-stream
Cache-Control: no-cache, no-transform
Connection: keep-alive
X-Accel-Buffering: no
Transfer-Encoding: chunked
```

Content-Type 必须设置为 `text/event-stream` 以告知浏览器按事件流处理。`X-Accel-Buffering: no` 指示 Nginx 等反向代理禁用缓冲，确保数据实时推送。`Transfer-Encoding: chunked` 表示使用分块传输编码，允许服务器在数据准备好时立即发送。

## 事件类型定义

### 事件类型枚举

流式响应包含以下事件类型，每种事件承载不同类型的数据。

| 事件类型 | 事件名称 | 含义 | 数据结构 |
|----------|----------|------|----------|
| thinking_start | AI 思考开始 | AI 开始分析用户需求 | `{timestamp: string}` |
| thinking_content | AI 思考内容 | AI 思考过程的文本片段 | `StreamContentEventData` |
| thinking_end | AI 思考结束 | AI 完成需求分析 | `{timestamp: string}` |
| itinerary_start | 行程规划开始 | AI 开始生成具体行程 | `{timestamp: string}` |
| itinerary_content | 行程内容 | 旅行计划的文本片段 | `StreamContentEventData` |
| itinerary_end | 行程规划结束 | AI 完成行程规划 | `{timestamp: string}` |
| complete | 生成完成 | 整个生成过程结束，传递计划 ID | `StreamCompleteEventData` |
| error | 错误 | 生成过程中发生错误 | `StreamErrorEventData` |

### 事件数据格式

所有事件数据以 `data:` 字段发送，JSON 格式编码。多行数据使用多个 `data:` 行，最终以空行表示事件结束。

```text
event: thinking_start
data: {"timestamp": "2026-01-28T10:00:00.000Z"}

```

#### thinking_content 事件

thinking_content 事件承载 AI 思考过程的文本片段。`chunk` 字段包含新增的文本内容，`isFinal` 标识是否为最后一个片段。

```typescript
interface StreamContentEventData {
  /** 新增的文本内容片段 */
  chunk: string;
  /** 是否为最后一个片段 */
  isFinal: boolean;
  /** 累积内容（用于断点续传） */
  accumulatedContent?: string;
}
```

事件流示例：

```text
event: thinking_content
data: {"chunk": "首先，我需要分析用户的目的地是东京，时间是2月1日至7日，共7天。", "isFinal": false}

event: thinking_content
data: {"chunk": "用户偏好公共交通和中等价位的酒店，对文化、美食和购物感兴趣。", "isFinal": false}

event: thinking_content
data: {"chunk": "根据这些信息，我将设计一个涵盖传统与现代的行程...", "isFinal": false}

```

#### itinerary_content 事件

itinerary_content 事件承载生成的旅行计划内容。Markdown 格式的行程内容逐块发送，前端负责将片段拼接成完整的文档。

```text
event: itinerary_content
data: {"chunk": "# 第一天：城市探索\n\n## 上午（09:00-12:00）\n\n### 09:00 - 抵达酒店办理入住\n\n建议选择新宿或涩谷附近的酒店，交通便利且购物方便。\n\n", "isFinal": false}

event: itinerary_content
data: {"chunk": "### 10:30 - 明治神宫\n\n明治神宫是东京最神圣的神社之一，位于原宿站附近。\n\n- 游览时间：约90分钟\n- 门票：免费\n- 亮点：巨大的鸟居、传统婚礼仪式\n\n", "isFinal": false}

```

#### complete 事件

complete 事件表示整个生成过程成功完成。`processingTime` 记录处理耗时（毫秒），`planId` 用于后续查询完整的计划数据。

```typescript
interface StreamCompleteEventData {
  /** 处理耗时（毫秒） */
  processingTime: number;
  /** 旅行计划唯一标识符 */
  planId: string;
}
```

事件示例：

```text
event: complete
data: {"processingTime": 15234, "planId": "trip_abc123xyz"}

```

#### error 事件

error 事件表示生成过程中发生错误。`retryable` 指示错误是否可重试，`retryAfter` 建议的重试等待时间（毫秒）。

```typescript
interface StreamErrorEventData {
  /** 错误代码 */
  errorCode: string;
  /** 错误消息 */
  message: string;
  /** 是否可重试 */
  retryable: boolean;
  /** 建议的重试等待时间（毫秒） */
  retryAfter?: number;
}
```

常见错误代码：

| 错误代码 | 含义 | 是否可重试 | 处理建议 |
|----------|------|------------|----------|
| AI_SERVICE_UNAVAILABLE | AI 服务不可用 | 是 | 等待后重试 |
| AI_REQUEST_TIMEOUT | AI 请求超时 | 是 | 可重试，减少偏好复杂度 |
| VALIDATION_ERROR | 请求参数验证失败 | 否 | 检查并修正输入数据 |
| QUOTA_EXCEEDED | API 调用配额超出 | 是 | 等待配额刷新或升级套餐 |
| INTERNAL_ERROR | 服务器内部错误 | 是 | 稍后重试 |

事件示例：

```text
event: error
data: {"errorCode": "AI_SERVICE_UNAVAILABLE", "message": "AI 服务暂时不可用，请稍后重试", "retryable": true, "retryAfter": 5000}

```

## 前端实现指南

### EventSource 方式

使用浏览器原生 EventSource API 建立 SSE 连接是推荐方式，代码简洁且自动处理断线重连。

```typescript
interface StreamEventHandler {
  onThinkingStart?: (data: {timestamp: string}) => void;
  onThinkingContent?: (data: StreamContentEventData) => void;
  onThinkingEnd?: (data: {timestamp: string}) => void;
  onItineraryStart?: (data: {timestamp: string}) => void;
  onItineraryContent?: (data: StreamContentEventData) => void;
  onItineraryEnd?: (data: {timestamp: string}) => void;
  onComplete?: (data: StreamCompleteEventData) => void;
  onError?: (data: StreamErrorEventData) => void;
  onConnectionChange?: (status: 'connecting' | 'open' | 'closed') => void;
}

class StreamingClient {
  private eventSource: EventSource | null = null;
  private handlers: StreamEventHandler;

  constructor(handlers: StreamEventHandler) {
    this.handlers = handlers;
  }

  connect(url: string, requestData: TripRequest): void {
    const params = new URLSearchParams({
      token: getAuthToken(),
      url: url
    });

    this.eventSource = new EventSource(`${url}/trips/generate?${params}`);
    
    this.eventSource.onopen = () => {
      this.handlers.onConnectionChange?.('open');
    };

    this.eventSource.onerror = (event) => {
      this.handlers.onConnectionChange?.('closed');
      // EventSource 会自动重连，无需手动处理
    };

    this.eventSource.addEventListener('thinking_start', (e: MessageEvent) => {
      this.handlers.onThinkingStart?.(JSON.parse(e.data));
    });

    this.eventSource.addEventListener('thinking_content', (e: MessageEvent) => {
      this.handlers.onThinkingContent?.(JSON.parse(e.data));
    });

    // ... 其他事件监听器
  }

  disconnect(): void {
    this.eventSource?.close();
    this.eventSource = null;
  }
}
```

### Fetch 方式

对于需要发送请求体的场景，需要使用 Fetch API 配合 ReadableStream 处理响应体。

```typescript
async function* generateTripPlan(
  url: string, 
  requestData: TripRequest
): AsyncGenerator<StreamEvent> {
  const response = await fetch(`${url}/trips/generate`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${getAuthToken()}`
    },
    body: JSON.stringify(requestData)
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message);
  }

  const reader = response.body?.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (reader) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      if (line.startsWith('event:')) {
        const eventType = line.slice(6).trim();
        // 等待对应的 data 行
      }
    }
  }
}
```

### 状态管理

建议使用 Pinia store 统一管理流式状态，确保组件间状态同步。

```typescript
// src/stores/streaming.ts
import { defineStore } from 'pinia';
import { ref, computed } from 'vue';

export const useStreamingStore = defineStore('streaming', () => {
  const connectionStatus = ref<'idle' | 'connecting' | 'streaming' | 'paused' | 'closed'>('idle');
  const thinkingContent = ref('');
  const itineraryContent = ref('');
  const isThinkingPhase = ref(true);
  const currentPlanId = ref<string | null>(null);
  const error = ref<StreamErrorEventData | null>(null);

  const hasContent = computed(() => thinkingContent.value || itineraryContent.value);
  const totalContent = computed(() => thinkingContent.value + itineraryContent.value);

  function appendThinking(chunk: string) {
    thinkingContent.value += chunk;
  }

  function appendItinerary(chunk: string) {
    itineraryContent.value += chunk;
  }

  function clearContent() {
    thinkingContent.value = '';
    itineraryContent.value = '';
    error.value = null;
    currentPlanId.value = null;
  }

  return {
    connectionStatus,
    thinkingContent,
    itineraryContent,
    isThinkingPhase,
    currentPlanId,
    error,
    hasContent,
    totalContent,
    appendThinking,
    appendItinerary,
    clearContent
  };
});
```

## 断线重连机制

### 自动重连策略

EventSource 内置自动重连功能，但可自定义重连间隔。实现断点续传需要在重连时传递已接收的内容偏移量。

```typescript
class ResilientStreamingClient {
  private lastOffset = 0;
  private reconnectInterval = 1000;
  private maxReconnectInterval = 30000;

  connect(url: string, requestData: TripRequest): void {
    const reconnectWithBackoff = () => {
      const currentOffset = store.totalContent.length;
      
      if (currentOffset > this.lastOffset) {
        // 有新内容，等待用户确认是否继续
        return;
      }

      setTimeout(() => {
        this.lastOffset = currentOffset;
        this.doConnect(url, requestData);
        this.reconnectInterval = Math.min(this.reconnectInterval * 1.5, this.maxReconnectInterval);
      }, this.reconnectInterval);
    };

    this.doConnect(url, requestData, reconnectWithBackoff);
  }
}
```

### 手动控制重连

当检测到连接断开时，界面应展示明确的用户选项：自动重连、暂停或取消。这种设计给予用户控制权，同时在可恢复错误场景下提供无缝体验。

## 性能优化

### 批处理渲染

为避免高频 DOM 更新导致的性能问题，建议对流式内容进行批处理渲染。使用 requestAnimationFrame 或 microtask 队列控制更新频率。

```typescript
const UPDATE_BATCH_SIZE = 50; // 字符数
const UPDATE_INTERVAL = 16; // 毫秒

class StreamingRenderer {
  private pendingContent = '';
  private updateTimer: number | null = null;

  appendContent(chunk: string) {
    this.pendingContent += chunk;

    if (this.pendingContent.length >= UPDATE_BATCH_SIZE) {
      this.scheduleUpdate();
    }
  }

  private scheduleUpdate() {
    if (this.updateTimer) return;

    this.updateTimer = requestAnimationFrame(() => {
      const content = this.pendingContent;
      this.pendingContent = '';
      this.updateTimer = null;
      this.renderContent(content);
    });
  }
}
```

### 虚拟滚动

对于长文本流式显示（如完整行程文档），实现虚拟滚动技术只渲染可视区域内容，显著降低内存占用和渲染开销。

## 安全考虑

### 认证令牌传递

认证令牌应在 URL 查询参数中传递，而非请求头中，以确保 SSE 连接正确建立。部分代理服务器和 CDN 可能修改或过滤自定义请求头。

### 内容过滤

前端应实现基本的内容过滤机制，检测并处理可能的不当内容。敏感数据脱敏处理，确保个人信息不被泄露。

### XSS 防护

流式内容在渲染前必须进行 HTML 转义，防止注入攻击。使用 Vue 的文本插值语法 `{{content}}` 自动进行转义，避免使用 `v-html` 指令渲染不可信内容。
