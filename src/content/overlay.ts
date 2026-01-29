import type { OverlayConfig } from '../shared/types';
import { COLOR_MAP, OVERLAY_ELEMENT_ID, ANIMATION_STATES } from '../shared/constants';
import { Logger } from '../shared/utils/logger';

const logger = new Logger('Content');

/**
 * 蒙版管理器
 */
class OverlayManager {
  private overlay: HTMLElement | null = null;
  private animationState: keyof typeof ANIMATION_STATES = ANIMATION_STATES.IDLE;
  private currentConfig: OverlayConfig | null = null;

  /**
   * 初始化蒙版
   */
  init(): void {
    logger.log('init() called');

    // 避免重复初始化
    if (this.overlay) {
      logger.warn('Overlay already initialized, skipping');
      return;
    }

    // 创建蒙版元素
    this.overlay = document.createElement('div');
    this.overlay.id = OVERLAY_ELEMENT_ID;

    logger.log('Created overlay element:', this.overlay.id);

    // 设置初始样式
    this.setBaseStyles();

    // 插入到 document 开始，确保在最顶层
    if (document.documentElement) {
      document.documentElement.insertBefore(this.overlay, document.documentElement.firstChild);
      logger.log('Overlay inserted into document.documentElement');
    } else {
      document.appendChild(this.overlay);
      logger.log('Overlay appended to document');
    }

    // 验证蒙版是否成功插入
    const inserted = document.getElementById(OVERLAY_ELEMENT_ID);
    logger.log('Verification - overlay exists in DOM:', !!inserted);
  }

  /**
   * 设置基础样式
   */
  private setBaseStyles(): void {
    if (!this.overlay) return;

    const styles = {
      position: 'fixed',
      top: '0',
      left: '0',
      right: '0',
      bottom: '0',
      width: '100vw',
      height: '100vh',
      'pointer-events': 'none',
      'z-index': '2147483647', // 最大 z-index
      'will-change': 'opacity',
    };

    Object.assign(this.overlay.style, styles);
    logger.log('Base styles applied:', styles);
  }

  /**
   * 获取颜色值
   */
  private getColorValue(config: OverlayConfig): string {
    if (config.color === 'custom' && config.customColor) {
      return config.customColor;
    }
    return COLOR_MAP[config.color]?.rgb || COLOR_MAP.warm.rgb;
  }

  /**
   * 应用配置到蒙版
   */
  private applyConfig(config: OverlayConfig, animate = false): void {
    if (!this.overlay) {
      logger.error('applyConfig() called but overlay is null!');
      return;
    }

    const colorValue = this.getColorValue(config);
    const opacity = config.opacity / 100;
    const finalOpacity = config.enabled ? opacity : 0;

    logger.group('applyConfig()');
    logger.log('Config:', config);
    logger.log('Color value:', colorValue);
    logger.log('Opacity:', finalOpacity);
    logger.log('Animate:', animate);

    // 设置背景色和混合模式（固定使用 multiply）
    this.overlay.style.backgroundColor = `rgb(${colorValue})`;
    this.overlay.style.mixBlendMode = 'multiply';

    // 处理动画
    if (animate && config.animate) {
      const duration = config.animationDuration;
      this.overlay.style.transition = `opacity ${duration}ms ease-in-out`;
      logger.log('Animation enabled:', duration + 'ms');
    } else {
      this.overlay.style.transition = 'none';
      logger.log('Animation disabled');
    }

    // 设置透明度
    this.overlay.style.opacity = finalOpacity.toString();
    logger.log('Final opacity set to:', finalOpacity);
    logger.log('Overlay computed style:', {
      backgroundColor: this.overlay.style.backgroundColor,
      mixBlendMode: this.overlay.style.mixBlendMode,
      opacity: this.overlay.style.opacity,
      pointerEvents: this.overlay.style.pointerEvents,
      zIndex: this.overlay.style.zIndex,
    });
    logger.groupEnd();
  }

  /**
   * 更新蒙版配置
   */
  update(config: OverlayConfig): void {
    logger.group('update()');
    logger.log('New config:', config);
    logger.log('Current config:', this.currentConfig);

    this.currentConfig = config;

    if (!this.overlay) {
      logger.log('Overlay not initialized, initializing now');
      this.init();
    }

    // 检查是否需要动画
    const wasEnabled = this.currentConfig?.enabled ?? false;
    const isToggling = wasEnabled !== config.enabled;
    const shouldAnimate = isToggling && config.animate;

    logger.log('Was enabled:', wasEnabled);
    logger.log('Is toggling:', isToggling);
    logger.log('Should animate:', shouldAnimate);

    this.applyConfig(config, shouldAnimate);
    logger.groupEnd();
  }

  /**
   * 切换蒙版显示状态
   */
  toggle(enabled: boolean): void {
    logger.log('toggle() called with enabled =', enabled);

    if (!this.currentConfig) {
      logger.error('toggle() called but currentConfig is null!');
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
    logger.log('destroy() called');

    if (this.overlay && this.overlay.parentNode) {
      this.overlay.parentNode.removeChild(this.overlay);
      logger.log('Overlay removed from DOM');
    }
    this.overlay = null;
    this.currentConfig = null;
  }

  /**
   * 获取当前状态
   */
  getState(): { initialized: boolean; enabled: boolean } {
    const state = {
      initialized: this.overlay !== null,
      enabled: this.currentConfig?.enabled ?? false,
    };
    logger.log('getState():', state);
    return state;
  }
}

// 创建全局实例
const overlayManager = new OverlayManager();

/**
 * 初始化 content script
 */
async function init(): Promise<void> {
  logger.group('=== Content Script Init ===');
  logger.log('Page URL:', window.location.href);
  logger.log('Document ready state:', document.readyState);

  // 等待 DOM 加载
  if (document.readyState === 'loading') {
    logger.log('Waiting for DOMContentLoaded...');
    await new Promise(resolve => {
      document.addEventListener('DOMContentLoaded', resolve, { once: true });
    });
    logger.log('DOMContentLoaded fired');
  }

  // 初始化蒙版
  overlayManager.init();

  // 监听来自 background 的消息
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    logger.log('Received message:', message);
    handleMessage(message, sender).then(sendResponse);
    return true; // 保持消息通道开放
  });
  logger.log('Message listener registered');

  // 请求初始配置（包含当前 URL 用于白名单检查）
  logger.log('Requesting initial config from background...');
  chrome.runtime.sendMessage({ type: 'GET_CONFIG', url: window.location.href }, (response) => {
    logger.log('Received config response:', response);

    if (response?.config) {
      logger.log('Applying initial config:', response.config);
      overlayManager.update(response.config);
    } else {
      logger.error('No config in response!');
    }

    logger.log('=== Init Complete ===');
    logger.groupEnd();
  });
}

/**
 * 处理消息
 */
async function handleMessage(message: any, sender: chrome.runtime.MessageSender): Promise<any> {
  logger.log('handleMessage() called with:', message);

  switch (message.type) {
    case 'UPDATE_CONFIG':
      logger.log('UPDATE_CONFIG message, applying config:', message.config);
      overlayManager.update(message.config);
      return { success: true };

    case 'TOGGLE_OVERLAY':
      logger.log('TOGGLE_OVERLAY message, enabled =', message.enabled);
      overlayManager.toggle(message.enabled);
      return { success: true };

    default:
      logger.warn('Unknown message type:', message.type);
      return { success: false, error: 'Unknown message type' };
  }
}

// 启动
logger.log('Content script loaded, starting init...');
init().catch((error) => {
  logger.error('Init failed:', error);
});
