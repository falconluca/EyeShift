# EyeShift

> Chrome 护眼模式插件，灵感来自 macOS Night Shift

通过在网页上覆盖半透明的护眼蒙版，减少屏幕亮度与刺激感，缓解长时间浏览带来的眼睛疲劳。

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

---

## Quick Start

```bash
# 1. 安装依赖
npm install

# 2. 开发模式（监听文件变化，自动重新构建）
npm run dev

# 3. 加载到 Chrome
# 打开 chrome://extensions/ → 启用"开发者模式" → 加载已解压的扩展程序 → 选择 dist 目录
```

---

## Preview

![EyeShift Screenshot](public/screenshot.png)

---

## Features

| 功能         | 说明                                                           |
| ------------ | -------------------------------------------------------------- |
| **护眼蒙版** | 支持暖色/灰色/复古三种预设，可调节透明度                       |
| **混合模式** | 6 种 `mix-blend-mode` 效果（multiply、overlay、soft-light 等） |
| **动画效果** | 6 种开关动画（扩散、淡入淡出、滑动、旋转缩放、波纹）           |
| **预设系统** | 保存多组配置，支持自定义预设（最多 12 个）                     |
| **白名单**   | 通配符规则匹配，指定网站不启用护眼模式                         |
| **多语言**   | 支持简体中文、English、日本語                                  |

---

## Configuration

### 蒙版配置

| 参数                | 类型   | 说明                                              | 默认值 |
| ------------------- | ------ | ------------------------------------------------- | ------ |
| `color`             | string | 颜色模式：`warm` / `gray` / `sepia` / `custom`    | `warm` |
| `opacity`           | number | 透明度：0-100                                     | 50     |
| `animation`         | string | 动画类型：`fade` / `expand` / `slide-vertical` 等 | `fade` |
| `animationDuration` | number | 动画时长（毫秒）：500-2000                        | 500    |

### 白名单通配符

| 通配符 | 说明                       |
| ------ | -------------------------- |
| `*`    | 匹配任意字符（不包括 `/`） |
| `**`   | 匹配任意字符（包括 `/`）   |
| `?`    | 匹配单个字符               |

**示例：**

- `*.google.com` — 匹配所有 Google 子域名
- `github.com/*` — 匹配 GitHub 所有路径
- `*.zhihu.com/**` — 匹配知乎子域名的所有路径（多层）

---

## Architecture

```
┌─────────┐  chrome.runtime.sendMessage  ┌──────────────┐
│  Popup  │ ──────────────────────────────▶│  Background  │
└─────────┘                               │  Service     │
     ▲                                     │  Worker      │
     │                                     └──────────────┘
     │                                             │
     │ chrome.tabs.sendMessage                      │
     │                                             │
     │                                     ┌───────▼──────────┐
     └─────────────────────────────────────▶│ Content Script   │
          UPDATE_CONFIG, TOGGLE_OVERLAY      │ (creates overlay │
                                                 on every page)  │
                                                 └────────────────┘
```

### 存储结构

```typescript
{
  config: OverlayConfig,      // 当前蒙版配置
  whitelist: WhitelistRule[], // 白名单规则
  presets: Preset[],          // 预设列表
  currentPresetId: string     // 当前激活的预设 ID
}
```

### 核心文件

| 文件                                                                 | 说明                |
| -------------------------------------------------------------------- | ------------------- |
| [src/content/overlay.ts](src/content/overlay.ts)                     | 蒙版注入与动画管理  |
| [src/background/service-worker.ts](src/background/service-worker.ts) | 消息处理、状态管理  |
| [src/popup/popup.ts](src/popup/popup.ts)                             | Popup 界面逻辑      |
| [src/shared/utils/whitelist.ts](src/shared/utils/whitelist.ts)       | 白名单匹配算法      |
| [src/shared/types/index.ts](src/shared/types/index.ts)               | TypeScript 类型定义 |

---

## Development

### 构建说明

本项目使用自定义构建脚本 `build.js`，而非标准 Vite 配置：

| 构建           | 输出                 | 格式                        |
| -------------- | -------------------- | --------------------------- |
| Popup          | `dist/popup/`        | ES Modules (code splitting) |
| Content Script | `dist/content.js`    | **IIFE** (依赖内联)         |
| Background     | `dist/background.js` | ES Module                   |

> **重要：** Content Script 必须构建为 IIFE 格式，避免 Chrome Manifest V3 的模块加载问题。

### 调试

在 [src/shared/constants/index.ts](src/shared/constants/index.ts) 中设置 `DEBUG = true` 启用控制台日志。

日志格式：`[EyeShift][ModuleName]`，便于浏览器控制台过滤。

### 测试

```bash
# 运行测试
npm test

# 测试 UI
npm run test:ui

# 单次运行
npm run test:run
```

---

## Directory Structure

```
EyeShift/
├── public/                    # 静态资源
│   ├── manifest.json         # Chrome 插件配置
│   └── icon*.png             # 插件图标
├── src/
│   ├── background/           # Background Service Worker
│   ├── content/              # Content Script (蒙版注入)
│   ├── popup/                # Popup 界面
│   └── shared/               # 共享模块
│       ├── types/            # 类型定义
│       ├── utils/            # 工具函数
│       ├── i18n/             # 多语言翻译
│       └── constants/        # 常量定义
├── dist/                     # 构建输出（加载到 Chrome）
└── build.js                  # 自定义构建脚本
```

---

## Design System

| 属性   | 值                |
| ------ | ----------------- |
| 风格   | Flat Design       |
| 主色调 | Teal (#0D9488)    |
| 强调色 | Orange (#F97316)  |
| 字体   | Plus Jakarta Sans |

---

## License

[MIT](LICENSE)
