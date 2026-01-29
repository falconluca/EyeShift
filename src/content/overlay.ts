import type { OverlayConfig } from '../shared/types';
import { COLOR_MAP, OVERLAY_ELEMENT_ID } from '../shared/constants';
import { Logger } from '../shared/utils/logger';

const logger = new Logger('Content');

// 动画配置常量
const ANIMATION = {
  DURATION: 1000, // 动画时长（毫秒）
  EASING: 'cubic-bezier(0.34, 1.56, 0.64, 1)', // 弹性缓动函数
} as const;

/**
 * 蒙版管理器
 */
class OverlayManager {
  private overlay: HTMLElement | null = null;
  private currentConfig: OverlayConfig | null = null;

  /**
   * 初始化蒙版
   */
  init(): void {
    if (this.overlay) {
      logger.warn('Overlay already initialized');
      return;
    }

    this.overlay = document.createElement('div');
    this.overlay.id = OVERLAY_ELEMENT_ID;
    this.setBaseStyles();

    // 插入到 document 开始，确保在最顶层
    if (document.documentElement) {
      document.documentElement.insertBefore(this.overlay, document.documentElement.firstChild);
    } else {
      document.appendChild(this.overlay);
    }

    logger.log('Overlay initialized');
  }

  /**
   * 设置基础样式
   */
  private setBaseStyles(): void {
    if (!this.overlay) return;

    const styles: Record<string, string> = {
      position: 'fixed',
      top: '0',
      left: '0',
      right: '0',
      bottom: '0',
      width: '100vw',
      height: '100vh',
      'pointer-events': 'none',
      'z-index': '2147483647',
      'will-change': 'opacity, transform',
      'transform-origin': 'center center',
    };

    Object.assign(this.overlay.style, styles);
  }

  /**
   * 获取颜色 RGB 值
   */
  private getColorValue(config: OverlayConfig): string {
    if (config.color === 'custom' && config.customColor) {
      return this.hexToRgb(config.customColor);
    }
    return COLOR_MAP[config.color]?.rgb || COLOR_MAP.warm.rgb;
  }

  /**
   * 将十六进制颜色转换为 RGB 值
   */
  private hexToRgb(hex: string): string {
    // 移除 # 号
    const cleanHex = hex.replace('#', '');

    // 解析 RGB
    const r = parseInt(cleanHex.substring(0, 2), 16);
    const g = parseInt(cleanHex.substring(2, 4), 16);
    const b = parseInt(cleanHex.substring(4, 6), 16);

    return `${r}, ${g}, ${b}`;
  }

  /**
   * 应用配置到蒙版
   */
  private applyConfig(config: OverlayConfig, animate = false): void {
    if (!this.overlay) {
      logger.error('Overlay not initialized');
      return;
    }

    const colorValue = this.getColorValue(config);
    const targetOpacity = config.enabled ? config.opacity / 100 : 0;

    // 设置背景色和混合模式
    this.overlay.style.backgroundColor = `rgb(${colorValue})`;
    this.overlay.style.mixBlendMode = 'multiply';

    if (animate) {
      this.applyWithAnimation(config.enabled, targetOpacity);
    } else {
      this.applyWithoutAnimation(targetOpacity);
    }
  }

  /**
   * 应用动画效果
   */
  private applyWithAnimation(enabled: boolean, targetOpacity: number): void {
    const { DURATION, EASING } = ANIMATION;

    this.overlay!.style.transition = `transform ${DURATION}ms ${EASING}, opacity ${DURATION}ms ease-in-out`;

    if (enabled) {
      // 启用时：从中心扩散
      this.overlay!.style.transform = 'scale(0)';
      this.overlay!.style.opacity = '0';

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (this.overlay) {
            this.overlay.style.transform = 'scale(1)';
            this.overlay.style.opacity = targetOpacity.toString();
          }
        });
      });
    } else {
      // 禁用时：收缩到中心
      this.overlay!.style.transform = 'scale(1)';
      this.overlay!.style.opacity = targetOpacity.toString();

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (this.overlay) {
            this.overlay.style.transform = 'scale(0)';
            this.overlay.style.opacity = '0';
          }
        });
      });
    }
  }

  /**
   * 无动画直接应用
   */
  private applyWithoutAnimation(targetOpacity: number): void {
    this.overlay!.style.transition = 'none';
    this.overlay!.style.transform = 'scale(1)';
    this.overlay!.style.opacity = targetOpacity.toString();
  }

  /**
   * 更新蒙版配置
   */
  update(config: OverlayConfig): void {
    const wasEnabled = this.currentConfig?.enabled ?? false;
    const shouldAnimate = wasEnabled !== config.enabled;

    this.currentConfig = config;

    if (!this.overlay) {
      this.init();
    }

    this.applyConfig(config, shouldAnimate);
  }

  /**
   * 切换蒙版显示状态
   */
  toggle(enabled: boolean): void {
    if (!this.currentConfig) {
      logger.error('No current config');
      return;
    }

    this.update({
      ...this.currentConfig,
      enabled,
    });
  }

  /**
   * 移除蒙版
   */
  destroy(): void {
    if (this.overlay?.parentNode) {
      this.overlay.parentNode.removeChild(this.overlay);
    }
    this.overlay = null;
    this.currentConfig = null;
  }

  /**
   * 获取当前状态
   */
  getState(): { initialized: boolean; enabled: boolean } {
    return {
      initialized: this.overlay !== null,
      enabled: this.currentConfig?.enabled ?? false,
    };
  }
}

// 创建全局实例
const overlayManager = new OverlayManager();

/**
 * 初始化 content script
 */
async function init(): Promise<void> {
  // 等待 DOM 加载
  if (document.readyState === 'loading') {
    await new Promise<void>(resolve => {
      document.addEventListener('DOMContentLoaded', () => resolve(), { once: true });
    });
  }

  // 初始化蒙版
  overlayManager.init();

  // 监听来自 background 的消息
  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    handleMessage(message).then(sendResponse);
    return true; // 保持消息通道开放
  });

  // 请求初始配置
  chrome.runtime.sendMessage(
    { type: 'GET_CONFIG', url: window.location.href },
    (response) => {
      if (response?.config) {
        overlayManager.update(response.config);
      }
    }
  );
}

/**
 * 处理消息
 */
async function handleMessage(message: any): Promise<any> {
  switch (message.type) {
    case 'UPDATE_CONFIG':
      overlayManager.update(message.config);
      return { success: true };

    case 'TOGGLE_OVERLAY':
      overlayManager.toggle(message.enabled);
      return { success: true };

    default:
      return { success: false, error: 'Unknown message type' };
  }
}

// 启动
init().catch((error) => {
  logger.error('Init failed:', error);
});
