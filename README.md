# EyeShift

> 护眼模式浏览器插件，灵感来自 macOS Night Shift

EyeShift 是一款 Chrome 浏览器插件，通过在网页上覆盖半透明的灰色/暖色蒙版，降低屏幕亮度与刺激感，减少长时间使用浏览器带来的眼睛疲劳。

## 功能特性

### 1. 护眼模式
- 开启后，在当前网页最顶层覆盖一层蒙版（不影响页面交互）
- 蒙版支持 opacity、颜色（偏灰/偏暖）调节
- 使用 `mix-blend-mode` 实现自然的护眼效果
- 开关时带有平滑过渡动画（fade / easing）

### 2. 网站白名单（支持通配符）
- 用户可配置白名单，匹配的网站不启用护眼蒙版
- 支持通配符规则匹配：
  - `*.google.com` - 匹配所有 Google 子域名
  - `github.com/*` - 匹配 GitHub 所有路径
  - `*.zhihu.com/*` - 匹配知乎子域名的所有路径

### 3. 预设系统
- 用户可以保存多组护眼配置
- 每个预设包含：蒙版颜色、透明度、混合模式、动画设置
- 支持切换、删除、设为默认预设
- 内置三个默认预设：暖色模式、灰色模式、复古模式

### 4. 现代化 UI / UX
- Popup 界面简洁、现代，采用 macOS / Linear / Raycast 风格
- 合理的层级、留白、动效
- 状态反馈清晰（开启 / 关闭 / 白名单中）

## 技术栈

- **运行时**: Chrome Manifest V3
- **语言**: TypeScript
- **样式**: Tailwind CSS
- **构建工具**: Vite
- **字体**: Plus Jakarta Sans

## 项目结构

```
EyeShift/
├── public/                    # 静态资源
│   ├── manifest.json         # Chrome 插件配置
│   └── icon*.png             # 插件图标
├── src/
│   ├── background/           # 后台服务
│   │   └── service-worker.ts # Service Worker（消息处理、状态管理）
│   ├── content/              # Content Script
│   │   └── overlay.ts        # 蒙版注入与动画
│   ├── popup/                # Popup 界面
│   │   ├── index.html        # Popup HTML
│   │   ├── popup.css         # Popup 样式
│   │   └── popup.ts          # Popup 逻辑
│   └── shared/               # 共享模块
│       ├── types/            # 类型定义
│       │   └── index.ts
│       ├── utils/            # 工具函数
│       │   ├── whitelist.ts  # 白名单匹配
│       │   └── presets.ts    # 预设管理
│       └── constants/        # 常量定义
│           └── index.ts
├── design-system/            # 设计系统（UI/UX Pro Max 生成）
│   └── eyeshift/
│       └── MASTER.md
├── dist/                     # 构建输出
├── package.json
├── tsconfig.json
├── tailwind.config.js
├── postcss.config.js
├── vite.config.ts
└── README.md
```

## 安装与开发

### 快速开始

```bash
# 1. 安装依赖
npm install

# 2. 开发模式（监听文件变化，自动重新构建）
npm run dev

# 3. 首次加载到 Chrome
# 打开 chrome://extensions/ → 启用"开发者模式" → 加载已解压的扩展程序 → 选择 dist 目录
```

### 开发工作流

```
┌─────────────────────────────────────────────────────────────┐
│  1. 终端运行 npm run dev                                     │
│     ↓ Vite 开始监听文件变化                                  │
│  2. 首次构建完成，生成 dist 目录                             │
│     ↓                                                        │
│  3. Chrome 加载 dist 目录                                    │
│     ↓                                                        │
│  4. 修改源代码 → Vite 自动重新构建                           │
│     ↓                                                        │
│  5. 在 chrome://extensions/ 点击"重新加载"按钮               │
└─────────────────────────────────────────────────────────────┘
```

### 详细步骤

#### 1. 安装依赖

```bash
npm install
```

#### 2. 启动开发模式

```bash
npm run dev
```

这将启动 Vite 的监听模式，每次保存文件时自动重新构建到 `dist` 目录。

#### 3. 加载到 Chrome（首次）

1. 打开 Chrome，访问 `chrome://extensions/`
2. 打开右上角的**"开发者模式"**开关
3. 点击**"加载已解压的扩展程序"**按钮
4. 选择项目的 `dist` 目录
5. 扩展加载成功，会在 Chrome 工具栏显示 EyeShift 图标

#### 4. 开发过程中的更新

当你修改代码后：

1. **Vite 会自动重新构建**（终端会显示构建信息）
2. **在 Chrome 中更新扩展**：
   - 方法 1：访问 `chrome://extensions/`，找到 EyeShift，点击**"重新加载"**图标 🔄
   - 方法 2：在扩展图标上右键 → 选择"重新加载"
3. **刷新网页**查看效果

### 构建生产版本

```bash
npm run build
```

生成优化后的生产版本到 `dist` 目录。

### 目录结构说明

构建后的 `dist` 目录结构：

```
dist/
├── manifest.json          # 扩展配置文件
├── background.js          # 后台服务
├── content.js             # Content Script
└── popup/
    ├── popup.html         # Popup 页面
    ├── popup.js           # Popup 脚本
    └── popup.css          # Popup 样式
```

## 核心架构

### 消息通信

```
┌─────────┐     chrome.runtime.sendMessage     ┌──────────────┐
│  Popup  │ ───────────────────────────────────▶ │   Background │
└─────────┘                                      │  Service     │
                                                  └──────┬───────┘
                                                          │
                                                          │ chrome.tabs.sendMessage
                                                          ▼
                                                  ┌──────────────┐
                                                  │ Content      │
                                                  │ Script       │
                                                  └──────────────┘
```

### 白名单匹配

使用简单通配符匹配，支持：
- `*` - 匹配任意字符（不包括 `/`）
- `**` - 匹配任意字符（包括 `/`）
- `?` - 匹配单个字符

匹配逻辑在 [src/shared/utils/whitelist.ts](src/shared/utils/whitelist.ts) 中实现。

### 蒙版实现

使用 `mix-blend-mode` 实现自然的护眼效果：
- `multiply` - 正片叠底（默认）
- `overlay` - 叠加
- `soft-light` - 柔光
- `hard-light` - 强光
- `color` - 颜色
- `luminosity` - 亮度

蒙版元素使用 `pointer-events: none` 确保不干扰页面交互。

## 设计系统

项目使用 UI/UX Pro Max 生成的专业设计系统：

- **风格**: Flat Design
- **主色调**: Teal (#0D9488)
- **强调色**: Orange (#F97316)
- **字体**: Plus Jakarta Sans

详细设计规范见 [design-system/eyeshift/MASTER.md](design-system/eyeshift/MASTER.md)。

## 后续扩展

- [ ] 定时模式（日落自动开启）
- [ ] 快捷键切换
- [ ] 更多混合模式
- [ ] 自定义颜色选择器
- [ ] 同步设置到云端
- [ ] 统计使用时长

## License

MIT
