# EyeShift 架构设计文档

## 1. 整体架构

EyeShift 采用典型的 Chrome 扩展程序三层架构：

```
┌─────────────────────────────────────────────────────────────┐
│                        User Interface                       │
│                       (Popup / HTML)                         │
└────────────────────────┬────────────────────────────────────┘
                         │ chrome.runtime.sendMessage
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                   Background Service Worker                 │
│            (消息路由 / 状态管理 / 存储同步)                   │
└────────────────────────┬────────────────────────────────────┘
                         │ chrome.tabs.sendMessage
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                      Content Scripts                        │
│                  (蒙版注入 / DOM 操作)                        │
└─────────────────────────────────────────────────────────────┘
```

## 2. 核心模块设计

### 2.1 Content Script - overlay.ts

**职责**: 在网页中注入护眼蒙版并处理渲染逻辑

**设计要点**:
- 使用 `pointer-events: none` 确保蒙版不干扰页面交互
- 使用 `mix-blend-mode` 实现自然的护眼效果
- 使用 `will-change: opacity` 优化动画性能
- 最大 `z-index: 2147483647` 确保蒙版始终在最顶层

**蒙版实现方案对比**:

| 方案 | 优点 | 缺点 | 选择 |
|------|------|------|------|
| pointer-events: none div | 简单可靠，不干扰交互 | 需要额外处理动画 | ✅ 选择 |
| CSS filter on body | 性能好，代码简单 | 效果有限，可能破坏页面样式 | ❌ |
| mix-blend-mode alone | 效果自然 | 单独使用效果不明显 | ✅ 配合使用 |

### 2.2 Background Service Worker

**职责**: 消息路由、状态管理、白名单检查

**设计要点**:
- 使用 `chrome.storage.local` 持久化配置
- 监听 `tabs.onUpdated` 事件自动应用蒙版
- 提供统一的消息处理接口

**消息类型定义**:
```typescript
type BackgroundMessage =
  | { type: 'GET_CONFIG' }
  | { type: 'UPDATE_CONFIG'; config: OverlayConfig }
  | { type: 'TOGGLE_OVERLAY' }
  | { type: 'CHECK_WHITELIST'; url: string }
  | { type: 'GET_PRESETS' }
  | { type: 'ADD_PRESET'; preset: Omit<Preset, 'id'> }
  | { type: 'UPDATE_PRESET'; id: string; preset: Partial<Preset> }
  | { type: 'DELETE_PRESET'; id: string }
  | { type: 'SET_DEFAULT_PRESET'; id: string }
  | { type: 'GET_WHITELIST' }
  | { type: 'ADD_WHITELIST_RULE'; rule: Omit<WhitelistRule, 'id'> }
  | { type: 'UPDATE_WHITELIST_RULE'; id: string; rule: Partial<WhitelistRule> }
  | { type: 'DELETE_WHITELIST_RULE'; id: string };
```

### 2.3 Popup UI

**职责**: 用户界面、配置交互

**设计要点**:
- 使用 Tailwind CSS 实现现代化 UI
- 采用 Plus Jakarta Sans 字体
- 遵循 Flat Design 风格
- 响应式布局，支持 320px 宽度

**状态管理**:
```typescript
interface AppState {
  config: OverlayConfig;
  presets: Preset[];
  currentPresetId: string | null;
  whitelist: WhitelistRule[];
  isWhitelisted: boolean;
  currentUrl: string;
}
```

## 3. 白名单匹配设计

### 3.1 通配符语法

| 符号 | 含义 | 示例 |
|------|------|------|
| `*` | 匹配任意字符（不包括 `/`） | `*.google.com` |
| `**` | 匹配任意字符（包括 `/`） | `**.google.com/**` |
| `?` | 匹配单个字符 | `?.example.com` |

### 3.2 匹配算法

将通配符模式转换为正则表达式，然后进行匹配：

```typescript
export function patternToRegex(pattern: string): RegExp {
  // 移除协议前缀
  let normalizedPattern = pattern.replace(/^https?:\/\//, '');

  // 转义特殊字符，保留通配符
  const escaped = normalizedPattern.replace(/[.+^${}()|[\]\\]/g, '\\$&');

  // 替换通配符
  let regexPattern = escaped
    .replace(/\*\*/g, '.*')           // ** → .*
    .replace(/(?<!\.)\*(?!\*)/g, '[^/]*')  // * → [^/]*
    .replace(/\?/g, '.');             // ? → .

  return new RegExp(`^${regexPattern}$`, 'i');
}
```

### 3.3 白名单匹配流程

```
用户访问网站
     │
     ▼
获取 URL
     │
     ▼
遍历白名单规则
     │
     ├─→ 匹配成功 → 返回 { matched: true, rule }
     │
     └─→ 全部不匹配 → 返回 { matched: false }
```

## 4. 预设系统设计

### 4.1 预设数据结构

```typescript
interface Preset {
  id: string;              // 唯一标识
  name: string;            // 预设名称
  isDefault: boolean;      // 是否为默认预设
  config: OverlayConfig;   // 蒙版配置
}
```

### 4.2 预设管理操作

| 操作 | 描述 | 边界情况处理 |
|------|------|-------------|
| 添加 | 创建新预设 | 名称重复验证 |
| 更新 | 修改预设 | 名称冲突检查 |
| 删除 | 删除预设 | 至少保留一个预设 |
| 设为默认 | 设置默认预设 | 取消其他预设的默认状态 |

### 4.3 预设应用流程

```
用户选择预设
     │
     ▼
获取预设配置
     │
     ▼
更新当前配置
     │
     ▼
发送到 Background
     │
     ▼
通知所有标签页
     │
     ▼
Content Script 更新蒙版
```

## 5. 存储设计

### 5.1 存储结构

```typescript
interface EyeShiftStorage {
  config: OverlayConfig;          // 当前蒙版配置
  whitelist: WhitelistRule[];     // 白名单规则
  presets: Preset[];              // 预设列表
  currentPresetId: string | null; // 当前预设 ID
}
```

### 5.2 存储键设计

```typescript
const STORAGE_KEYS = {
  CONFIG: 'eyeshift_config',
  WHITELIST: 'eyeshift_whitelist',
  PRESETS: 'eyeshift_presets',
  CURRENT_PRESET_ID: 'eyeshift_current_preset_id',
} as const;
```

### 5.3 存储策略

- 使用 `chrome.storage.local` 本地存储
- 配置变更时立即持久化
- 启动时从存储加载配置

## 6. 性能优化

### 6.1 渲染性能

| 优化点 | 实现 |
|--------|------|
| 避免布局抖动 | 使用 `opacity` 而非 `transform` |
| GPU 加速 | 使用 `will-change: opacity` |
| 减少重绘 | 使用 `position: fixed` 定位 |
| 动画优化 | 使用 CSS `transition` 而非 JS 动画 |

### 6.2 消息通信优化

- 批量更新时合并消息
- 使用 `chrome.runtime.sendMessage` 的回调机制
- 避免频繁的白名单检查

## 7. 设计取舍

### 7.1 蒙版实现方案

**选择**: `pointer-events: none` + `mix-blend-mode`

**理由**:
- 不干扰页面交互
- 效果自然，视觉舒适
- 兼容性好

**权衡**:
- 比 CSS filter 稍复杂
- 需要额外的 DOM 元素

### 7.2 白名单匹配复杂度

**选择**: 简单通配符（`*`、`**`、`?`）

**理由**:
- 满足大部分使用场景
- 实现简单，易于维护
- 性能好

**权衡**:
- 不支持正则表达式
- 不支持复杂的逻辑组合

### 7.3 UI 框架选择

**选择**: Tailwind CSS + 原生 TypeScript

**理由**:
- 开发效率高
- 包体积小
- 样式一致性好

**权衡**:
- 需要构建步骤
- 不支持组件复用

### 7.4 消息通信架构

**选择**: Popup → Background → Content Script

**理由**:
- 清晰的消息流向
- 易于调试和维护
- 符合 Chrome 扩展最佳实践

**权衡**:
- 消息传递延迟
- 需要错误处理

## 8. 扩展性设计

### 8.1 预留扩展点

| 扩展点 | 描述 | 实现 |
|--------|------|------|
| 定时模式 | 日落自动开启 | 预留时间配置字段 |
| 快捷键 | 快速切换 | 预留命令 API |
| 云同步 | 跨设备同步 | 预留 sync storage |
| 统计 | 使用时长统计 | 预留统计数据结构 |

### 8.2 模块化设计

- 白名单匹配独立模块
- 预设管理独立模块
- 工具函数独立模块
- 类型定义统一管理

## 9. 安全性考虑

### 9.1 输入验证

- 白名单模式格式验证
- 预设名称长度限制
- 透明度范围检查（0-100）

### 9.2 XSS 防护

- 使用 `textContent` 而非 `innerHTML`
- 避免动态执行脚本
- CSP 策略配置

## 10. 测试策略

### 10.1 单元测试

- 白名单匹配逻辑
- 预设管理操作
- 工具函数

### 10.2 集成测试

- 消息通信
- 存储操作
- UI 交互

### 10.3 手动测试

- 不同网站的兼容性
- 边界情况处理
- 性能测试

## 11. 配置参数（蒙版）

本节为配置参数的单一信息源（README 仅保留功能粒度），与 `src/shared/constants/index.ts` 对齐：

| 参数 | 类型 | 取值 / 说明 | 默认值 |
| ---- | ---- | ----------- | ------ |
| `enabled` | boolean | 蒙版开关 | `false` |
| `color` | string | `warm` / `gray` / `sepia` / `custom` | `warm` |
| `opacity` | number | 0–100（Popup 滑杆） | `30` |
| `animation` | string | 6 种，见下方动画清单 | `expand` |
| `animationDuration` | number | 500–2000 ms（滑杆步进 100） | `1000` |

- 动画清单（`ANIMATION_TYPES`，constants:127）：扩散收缩（expand）、淡入淡出（fade）、上下滑动（slide-vertical）、左右滑动（slide-horizontal）、旋转缩放（rotate-scale）、波纹扩散（ripple）。
- 预设约束：`MAX_PRESETS = 7`，预设名长度上限 10（constants:15–16）。
- 调试开关：`DEBUG = true`（constants:117，当前源码默认开启），日志前缀 `[EyeShift]`。

## 12. 设计系统（实际生效）

以 `tailwind.config.js` 为准绳；本文档其他小节的历史描述与之不一致时，以本节为准。

| 属性 | 值 |
| ---- | -- |
| 风格 | Flat Design |
| 主色调 | Indigo `#4F46E5` |
| 强调色 | Orange `#F97316` |
| 字体 | Fredoka（display 标题）/ Nunito（body 正文） |

## 13. 核心文件与目录

仅列核心文件与目录，完整结构以仓库为准：

| 文件 / 目录 | 职责 |
| ----------- | ---- |
| [src/content/overlay.ts](src/content/overlay.ts) | 蒙版注入与动画管理 |
| [src/background/service-worker.ts](src/background/service-worker.ts) | 消息处理、状态管理 |
| [src/popup/](src/popup/) | Popup 界面（Tailwind CSS） |
| [src/shared/utils/whitelist.ts](src/shared/utils/whitelist.ts) | 白名单匹配算法（whitelist.test.ts 覆盖） |
| [src/shared/types/index.ts](src/shared/types/index.ts) | TypeScript 类型定义 |
| [src/shared/constants/index.ts](src/shared/constants/index.ts) | 常量：默认配置 / 预设 / 动画 / 调试开关 |
| [src/shared/i18n/](src/shared/i18n/) | 多语言（zh-CN / en / ja） |
| [public/](public/) | 静态资源：manifest.json 与插件图标 |
| `build.js` | 自定义构建脚本 |
| `dist/` | 构建输出（加载到 Chrome 的目录） |

构建产物格式（`build.js`）：

| 构建 | 输出 | 格式 |
| ---- | ---- | ---- |
| Popup | `dist/popup/` | ES Modules（code splitting） |
| Content Script | `dist/content.js` | IIFE（依赖内联） |
| Background | `dist/background.js` | ES Module |
