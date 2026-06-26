# AIChat00

> 一个本地优先的 AI 聊天 Demo：`Vue 3 + TypeScript + Tailwind CSS 4 + Element Plus` 前端，`Express + OpenAI SDK` 后端，默认接本地 `Ollama` 的 OpenAI 兼容接口。

---

## What It Is

这不是一个只有界面壳子的聊天页，而是一套已经打通前后端链路的最小可运行 AI Chat 工程：

- 前端负责聊天窗口、消息渲染、滚动吸底、输入提交
- 后端负责调用大模型并把结果以 `SSE` 流式推回前端
- 协议层已经预留了 `text / markdown / component` 三类消息能力

如果你想快速做一个：

- 本地大模型聊天面板
- 流式输出体验验证
- AI 助手类产品原型
- 后续可继续扩展为工具调用 / 卡片消息 / 数据组件消息

这个项目是一个合适起点。

---

## Highlights

- `Stream First`：后端按 chunk 推送，前端逐段拼接消息
- `Markdown Ready`：支持 Markdown 渲染，并经过 `DOMPurify` 清洗
- `Component Protocol Reserved`：协议中已预留组件型消息结构
- `UI Clean`：`Element Plus` 组件 + `Tailwind CSS 4` 的轻量聊天界面
- `Auto Scroll`：消息区使用 `el-scrollbar`，流式更新时保持底部吸附
- `Local LLM Friendly`：默认接 `Ollama`，可直接跑本地模型

---

## Stack

| Layer               | Tech                         |
| ------------------- | ---------------------------- |
| Frontend            | Vue 3, TypeScript, Vite 8    |
| UI                  | Element Plus, Tailwind CSS 4 |
| Message Rendering   | Markdown-It, DOMPurify       |
| State / Composition | Vue Composition API          |
| Backend             | Express 5, TypeScript        |
| Model Access        | OpenAI SDK                   |
| Model Runtime       | Ollama OpenAI-Compatible API |
| Transport           | SSE                          |

---

## Architecture

```mermaid
flowchart LR
    U["User Input"] --> F["Vue AIChat Window"]
    F --> C["useAiChat / useMessageAssembler"]
    C --> API["POST /api/ai-chat"]
    API --> B["Express Server"]
    B --> O["Ollama / OpenAI-Compatible API"]
    O --> B
    B -->|SSE chunks| C
    C --> R["ChatMessageList / Renderer"]
    R --> U
```

---

## Monorepo Layout

虽然当前 README 位于 `frontend` 目录，但项目实际是前后端双目录结构：

```text
AIChat00/
├─ backend/
│  ├─ src/
│  │  └─ index.ts
│  └─ package.json
├─ frontend/
│  ├─ src/
│  │  ├─ components/AIChat/
│  │  │  ├─ api/
│  │  │  ├─ components/
│  │  │  ├─ composables/
│  │  │  ├─ constants/
│  │  │  ├─ types/
│  │  │  └─ utils/
│  │  ├─ App.vue
│  │  └─ main.ts
│  └─ package.json
└─ .gitignore
```

---

## Core Frontend Modules

### `src/components/AIChat/components`

- `AiChatWindow.vue`
  聊天窗口主容器
- `chatInput/index.vue`
  输入区，负责提交消息
- `chatMessage/ChatMessageList.vue`
  消息列表和滚动区域
- `chatMessage/ChatMessageItem.vue`
  单条消息布局
- `chatMessage/messageRender/*`
  按消息类型分发渲染器

### `src/components/AIChat/composables`

- `useAiChat.ts`
  聊天主流程：发消息、收流、错误兜底
- `useMessageAssembler.ts`
  按 `messageId` 组装流式消息
- `useChatScroll.ts`
  管理消息列表底部吸附和自动滚动

### `src/components/AIChat/api`

- `chatApi.ts`
  发起聊天请求，消费 SSE
- `sseParser.ts`
  解析后端 `data:` 文本块

---

## Backend Behavior

后端入口在：

- [backend/src/index.ts](/E:/Project/AIChat00/backend/src/index.ts)

当前逻辑：

- 接口：`POST /api/ai-chat`
- 输入：`{ message: string }`
- 调用模型：`deepseek-r1:8b`
- 连接地址：`http://localhost:11434/v1`
- 返回方式：`text/event-stream`
- 每条 assistant 回复在一次请求内复用同一个 `messageId`

前端开发环境通过 Vite 代理把 `/api` 转发到：

- `http://localhost:3001`

---

## Message Protocol

前端协议定义在：

- [protocol.ts](/E:/Project/AIChat00/frontend/src/components/AIChat/types/protocol.ts)

当前支持三类消息：

- `text`
- `markdown`
- `component`

服务端 chunk 的关键字段：

```ts
{
  messageId: string
  type: 'text' | 'markdown' | 'component'
  done?: boolean
}
```

这意味着项目后面可以很自然地扩展到：

- 表格卡片
- 数据摘要组件
- 工具调用结果块
- 图表类消息

---

## Quick Start

### 1. 启动 Ollama

确保本地已安装并运行 `Ollama`，并准备好模型：

```bash
ollama pull deepseek-r1:8b
ollama serve
```

### 2. 启动后端

在一个终端中：

```bash
cd ../backend
npm install
npm run dev
```

默认监听：

- `http://localhost:3001`

### 3. 启动前端

在当前目录：

```bash
npm install
npm run dev
```

默认打开：

- `http://localhost:5173`

---

## Available Scripts

### Frontend

```bash
npm run dev
npm run build
npm run preview
npm run lint
npm run lint:fix
npm run format
npm run format:check
```

### Backend

```bash
cd ../backend
npm run dev
npm run build
npm run start
```

---

## Current Product Shape

现在这个版本已经具备这些交互基础：

- 聊天窗口布局完成
- 流式文本消息展示
- Markdown 消息展示
- 消息按 `messageId` 增量组装
- 底部输入区与消息区联动
- 自动滚动吸底
- 基础错误兜底

---

## Known Limits

这部分不藏着，直接说实际情况：

- 当前后端模型名写死为 `deepseek-r1:8b`
- 后端配置暂时直接写在代码里，没有独立 `.env` 配置层
- 前端对“后端进程突然死亡”的识别仍依赖浏览器底层连接行为
- `component` 协议已预留，但完整组件渲染链路还没有真正展开
- 还没有会话持久化、历史记录、鉴权、限流、重试策略

---

## Next Good Steps

如果你准备继续把它往产品方向推进，优先级建议是：

1. 把后端模型配置改成 `.env`
2. 给流式协议增加明确的错误块和心跳机制
3. 完成 `component` 消息的真实渲染能力
4. 增加会话存储和历史列表
5. 增加消息重试、停止生成、重新生成
6. 做更细的消息状态和观测日志

---

## Why This Repo Is Useful

这个项目的价值不在“聊天界面长什么样”，而在于它已经把这些关键问题串起来了：

- 前端如何组织 AI Chat 组件
- 流式数据如何进入页面
- 消息如何按 `messageId` 归并
- Markdown 和未来组件消息如何共存
- 本地模型如何通过 OpenAI 兼容层接入

对做 AI 应用原型来说，这比一个静态页面更有用。
