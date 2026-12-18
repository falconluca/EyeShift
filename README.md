# EyeShift

> Chrome 护眼模式插件

通过在网页上覆盖半透明的护眼蒙版，减少屏幕亮度与刺激感，缓解长时间浏览带来的眼睛疲劳。

## 预览

![EyeShift Screenshot](public/screenshot.png)

## 功能特性

| 功能 | 说明 |
| ---- | ---- |
| **护眼蒙版** | 暖色（warm）/ 灰色（gray）/ 复古（sepia）/ 自定义（custom）四种颜色模式，透明度 0–100 可调 |
| **叠加方式** | 蒙版以 multiply 混合模式叠加网页内容，保持文字与图片可读 |
| **动画效果** | 6 种开关动画：扩散收缩、淡入淡出、上下滑动、左右滑动、旋转缩放、波纹扩散 |
| **预设系统** | 保存多组配置，最多 7 个预设 |
| **白名单** | 通配符规则匹配，指定网站不启用护眼模式 |
| **多语言** | 支持简体中文、English、日本語 |

## 快速开始

```bash
# 1. 安装依赖
npm install

# 2. 构建扩展
npm run build

# 3. 加载到 Chrome
# 打开 chrome://extensions/ → 启用"开发者模式" → 加载已解压的扩展程序 → 选择 dist 目录
```

## 开发

```bash
npm run dev   # 开发模式：监听文件变化，自动重新构建
npm test      # 运行测试
```

构建由自定义脚本 `build.js` 完成：Popup 输出至 `dist/popup/`（ES Modules），Content Script 构建为 IIFE，Background 为 ES Module。

## 深入阅读

- [ARCHITECTURE.md](ARCHITECTURE.md)：架构设计、配置参数（§11）、设计系统（§12）、核心文件与目录（§13）
- [CLAUDE.md](CLAUDE.md)：开发命令与工程约定

## License

本项目采用 MIT 许可证发布。
