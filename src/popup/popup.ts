import type { OverlayConfig, Preset, WhitelistRule } from '../shared/types';
import { COLOR_MAP, MESSAGE_TYPES } from '../shared/constants';

/**
 * Popup 应用状态
 */
interface AppState {
  config: OverlayConfig;
  presets: Preset[];
  currentPresetId: string | null;
  whitelist: WhitelistRule[];
  isWhitelisted: boolean;
  currentUrl: string;
}

/**
 * Popup 应用类
 */
class PopupApp {
  private state: AppState | null = null;
  private elements: Record<string, HTMLElement> = {};

  /**
   * 初始化应用
   */
  async init(): Promise<void> {
    // 缓存 DOM 元素
    this.cacheElements();

    // 绑定事件
    this.bindEvents();

    // 加载初始状态
    await this.loadState();

    // 检查当前网站白名单状态
    await this.checkWhitelistStatus();

    // 渲染 UI
    this.render();
  }

  /**
   * 缓存 DOM 元素
   */
  private cacheElements(): void {
    const ids = [
      'toggle-button',
      'status-indicator',
      'status-dot',
      'status-text',
      'opacity-slider',
      'opacity-value',
      'blend-mode-select',
      'animation-toggle',
      'save-preset-btn',
      'add-preset-btn',
      'presets-list',
      'add-whitelist-btn',
      'whitelist-list',
      'whitelist-empty',
      'site-status',
      'add-preset-modal',
      'preset-name-input',
      'cancel-preset-btn',
      'confirm-preset-btn',
      'add-whitelist-modal',
      'whitelist-pattern-input',
      'cancel-whitelist-btn',
      'confirm-whitelist-btn',
    ];

    ids.forEach(id => {
      const element = document.getElementById(id);
      if (element) {
        this.elements[id] = element;
      }
    });

    // 缓存标签按钮
    document.querySelectorAll('.tab-btn').forEach(btn => {
      const tabName = btn.getAttribute('data-tab');
      if (tabName) {
        this.elements[`tab-${tabName}`] = btn as HTMLElement;
      }
    });

    // 缓存颜色按钮
    document.querySelectorAll('.color-btn').forEach(btn => {
      const color = btn.getAttribute('data-color');
      if (color) {
        this.elements[`color-${color}`] = btn as HTMLElement;
      }
    });
  }

  /**
   * 绑定事件
   */
  private bindEvents(): void {
    // 切换按钮
    this.elements['toggle-button']?.addEventListener('click', () => this.handleToggle());

    // 透明度滑块
    this.elements['opacity-slider']?.addEventListener('input', (e) => {
      const value = (e.target as HTMLInputElement).value;
      this.updateOpacity(parseInt(value));
    });

    // 混合模式选择
    this.elements['blend-mode-select']?.addEventListener('change', (e) => {
      const value = (e.target as HTMLSelectElement).value;
      this.updateBlendMode(value as any);
    });

    // 动画切换
    this.elements['animation-toggle']?.addEventListener('change', (e) => {
      const checked = (e.target as HTMLInputElement).checked;
      this.updateAnimation(checked);
    });

    // 颜色按钮
    document.querySelectorAll('.color-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const color = btn.getAttribute('data-color');
        if (color) {
          this.updateColor(color as any);
        }
      });
    });

    // 标签切换
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const tab = btn.getAttribute('data-tab');
        if (tab) {
          this.switchTab(tab);
        }
      });
    });

    // 保存预设
    this.elements['save-preset-btn']?.addEventListener('click', () => this.showAddPresetModal());

    // 添加预设
    this.elements['add-preset-btn']?.addEventListener('click', () => this.showAddPresetModal());

    // 预设模态框
    this.elements['cancel-preset-btn']?.addEventListener('click', () => this.hideAddPresetModal());
    this.elements['confirm-preset-btn']?.addEventListener('click', () => this.handleAddPreset());

    // 添加白名单
    this.elements['add-whitelist-btn']?.addEventListener('click', () => this.showAddWhitelistModal());

    // 白名单模态框
    this.elements['cancel-whitelist-btn']?.addEventListener('click', () => this.hideAddWhitelistModal());
    this.elements['confirm-whitelist-btn']?.addEventListener('click', () => this.handleAddWhitelistRule());
  }

  /**
   * 加载状态
   */
  private async loadState(): Promise<void> {
    try {
      const [configResponse, presetsResponse, whitelistResponse] = await Promise.all([
        chrome.runtime.sendMessage({ type: MESSAGE_TYPES.GET_CONFIG }),
        chrome.runtime.sendMessage({ type: MESSAGE_TYPES.GET_PRESETS }),
        chrome.runtime.sendMessage({ type: MESSAGE_TYPES.GET_WHITELIST }),
      ]);

      this.state = {
        config: configResponse.config,
        presets: presetsResponse.presets,
        currentPresetId: presetsResponse.currentPresetId,
        whitelist: whitelistResponse.whitelist,
        isWhitelisted: false,
        currentUrl: '',
      };

      // 获取当前标签页 URL
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tab.url) {
        this.state.currentUrl = tab.url;
      }
    } catch (error) {
      console.error('Failed to load state:', error);
    }
  }

  /**
   * 检查白名单状态
   */
  private async checkWhitelistStatus(): Promise<void> {
    if (!this.state || !this.state.currentUrl) return;

    try {
      const response = await chrome.runtime.sendMessage({
        type: MESSAGE_TYPES.CHECK_WHITELIST,
        url: this.state.currentUrl,
      });

      this.state.isWhitelisted = response.matched;
    } catch (error) {
      console.error('Failed to check whitelist:', error);
    }
  }

  /**
   * 渲染 UI
   */
  private render(): void {
    if (!this.state) return;

    // 更新状态指示器
    this.renderStatus();

    // 更新设置表单
    this.renderSettings();

    // 渲染预设列表
    this.renderPresets();

    // 渲染白名单列表
    this.renderWhitelist();

    // 更新网站状态
    this.renderSiteStatus();
  }

  /**
   * 渲染状态指示器
   */
  private renderStatus(): void {
    if (!this.state) return;

    const { config, isWhitelisted } = this.state;
    const statusDot = this.elements['status-dot'] as HTMLSpanElement;
    const statusText = this.elements['status-text'] as HTMLSpanElement;
    const toggleButton = this.elements['toggle-button'] as HTMLButtonElement;

    // 移除所有状态类
    statusDot.classList.remove('status-dot-enabled', 'status-dot-disabled', 'status-dot-whitelisted');

    if (isWhitelisted) {
      statusDot.classList.add('status-dot-whitelisted');
      statusText.textContent = '白名单中';
      toggleButton.textContent = '当前网站在白名单中';
      toggleButton.disabled = true;
      toggleButton.style.opacity = '0.5';
    } else if (config.enabled) {
      statusDot.classList.add('status-dot-enabled');
      statusText.textContent = '已开启';
      toggleButton.textContent = '关闭护眼模式';
      toggleButton.disabled = false;
      toggleButton.style.opacity = '1';
    } else {
      statusDot.classList.add('status-dot-disabled');
      statusText.textContent = '已关闭';
      toggleButton.textContent = '开启护眼模式';
      toggleButton.disabled = false;
      toggleButton.style.opacity = '1';
    }
  }

  /**
   * 渲染设置表单
   */
  private renderSettings(): void {
    if (!this.state) return;

    const { config } = this.state;

    // 更新透明度滑块
    const opacitySlider = this.elements['opacity-slider'] as HTMLInputElement;
    const opacityValue = this.elements['opacity-value'] as HTMLSpanElement;
    opacitySlider.value = config.opacity.toString();
    opacityValue.textContent = config.opacity.toString();

    // 更新混合模式选择
    const blendModeSelect = this.elements['blend-mode-select'] as HTMLSelectElement;
    blendModeSelect.value = config.blendMode;

    // 更新动画切换
    const animationToggle = this.elements['animation-toggle'] as HTMLInputElement;
    animationToggle.checked = config.animate;

    // 更新颜色按钮
    document.querySelectorAll('.color-btn').forEach(btn => {
      const color = btn.getAttribute('data-color');
      if (color === config.color) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
  }

  /**
   * 渲染预设列表
   */
  private renderPresets(): void {
    if (!this.state) return;

    const { presets, currentPresetId } = this.state;
    const presetsList = this.elements['presets-list'] as HTMLDivElement;

    presetsList.innerHTML = '';

    presets.forEach(preset => {
      const isActive = preset.id === currentPresetId || (preset.isDefault && !currentPresetId);

      const item = document.createElement('div');
      item.className = `preset-item ${isActive ? 'active' : ''}`;
      item.innerHTML = `
        <div class="flex-1">
          <div class="font-medium text-sm">${preset.name}</div>
          <div class="text-xs text-gray-500">
            ${COLOR_MAP[preset.config.color]?.description || preset.config.color} • ${preset.config.opacity}%
          </div>
        </div>
        <div class="flex items-center gap-2">
          ${preset.isDefault ? '<span class="text-xs text-gray-500">默认</span>' : ''}
          <button class="delete-preset-btn text-gray-400 hover:text-red-500 cursor-pointer transition-colors duration-200" data-id="${preset.id}">
            ✕
          </button>
        </div>
      `;

      // 点击应用预设
      item.addEventListener('click', (e) => {
        if (!(e.target as HTMLElement).classList.contains('delete-preset-btn')) {
          this.applyPreset(preset.id);
        }
      });

      // 删除预设
      const deleteBtn = item.querySelector('.delete-preset-btn') as HTMLButtonElement;
      deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.deletePreset(preset.id);
      });

      presetsList.appendChild(item);
    });
  }

  /**
   * 渲染白名单列表
   */
  private renderWhitelist(): void {
    if (!this.state) return;

    const { whitelist } = this.state;
    const whitelistList = this.elements['whitelist-list'] as HTMLDivElement;
    const whitelistEmpty = this.elements['whitelist-empty'] as HTMLDivElement;

    if (whitelist.length === 0) {
      whitelistList.classList.add('hidden');
      whitelistEmpty.classList.remove('hidden');
      return;
    }

    whitelistList.classList.remove('hidden');
    whitelistEmpty.classList.add('hidden');

    whitelistList.innerHTML = '';

    whitelist.forEach(rule => {
      const item = document.createElement('div');
      item.className = `whitelist-item ${rule.enabled ? 'enabled' : ''}`;
      item.innerHTML = `
        <div class="flex-1">
          <div class="font-medium text-sm">${rule.pattern}</div>
        </div>
        <div class="flex items-center gap-2">
          <button class="toggle-rule-btn text-xs ${rule.enabled ? 'text-primary' : 'text-gray-400'} hover:text-primary cursor-pointer transition-colors duration-200" data-id="${rule.id}">
            ${rule.enabled ? '✓' : '○'}
          </button>
          <button class="delete-rule-btn text-gray-400 hover:text-red-500 cursor-pointer transition-colors duration-200" data-id="${rule.id}">
            ✕
          </button>
        </div>
      `;

      // 切换规则启用状态
      const toggleBtn = item.querySelector('.toggle-rule-btn') as HTMLButtonElement;
      toggleBtn.addEventListener('click', () => this.toggleWhitelistRule(rule.id));

      // 删除规则
      const deleteBtn = item.querySelector('.delete-rule-btn') as HTMLButtonElement;
      deleteBtn.addEventListener('click', () => this.deleteWhitelistRule(rule.id));

      whitelistList.appendChild(item);
    });
  }

  /**
   * 渲染网站状态
   */
  private renderSiteStatus(): void {
    if (!this.state) return;

    const siteStatus = this.elements['site-status'] as HTMLParagraphElement;

    if (this.state.isWhitelisted) {
      siteStatus.textContent = '当前网站在白名单中，护眼模式已禁用';
      siteStatus.className = 'text-sm font-medium text-accent';
    } else if (this.state.config.enabled) {
      siteStatus.textContent = '护眼模式已启用';
      siteStatus.className = 'text-sm font-medium text-primary';
    } else {
      siteStatus.textContent = '护眼模式已关闭';
      siteStatus.className = 'text-sm font-medium text-gray-500';
    }
  }

  /**
   * 处理切换按钮点击
   */
  private async handleToggle(): Promise<void> {
    if (!this.state || this.state.isWhitelisted) return;

    try {
      const response = await chrome.runtime.sendMessage({ type: MESSAGE_TYPES.TOGGLE_OVERLAY });
      if (response.success) {
        this.state.config.enabled = response.enabled;
        this.render();
      } else {
        // 可能是 content script 未加载，提示用户刷新
        this.showToast('请刷新当前网页后重试');
      }
    } catch (error) {
      console.error('Failed to toggle overlay:', error);
      this.showToast('请刷新当前网页后重试');
    }
  }

  /**
   * 更新透明度
   */
  private async updateOpacity(value: number): Promise<void> {
    if (!this.state) return;

    this.state.config.opacity = value;
    (this.elements['opacity-value'] as HTMLSpanElement).textContent = value.toString();

    await this.updateConfig();
  }

  /**
   * 更新混合模式
   */
  private async updateBlendMode(value: any): Promise<void> {
    if (!this.state) return;

    this.state.config.blendMode = value;
    await this.updateConfig();
  }

  /**
   * 更新动画
   */
  private async updateAnimation(checked: boolean): Promise<void> {
    if (!this.state) return;

    this.state.config.animate = checked;
    await this.updateConfig();
  }

  /**
   * 更新颜色
   */
  private async updateColor(color: any): Promise<void> {
    if (!this.state) return;

    this.state.config.color = color;
    this.renderSettings();
    await this.updateConfig();
  }

  /**
   * 更新配置
   */
  private async updateConfig(): Promise<void> {
    if (!this.state) return;

    try {
      await chrome.runtime.sendMessage({
        type: MESSAGE_TYPES.UPDATE_CONFIG,
        config: this.state.config,
      });
    } catch (error) {
      console.error('Failed to update config:', error);
      this.showToast('更新失败');
    }
  }

  /**
   * 切换标签
   */
  private switchTab(tab: string): void {
    // 更新标签按钮状态
    document.querySelectorAll('.tab-btn').forEach(btn => {
      const isActive = btn.getAttribute('data-tab') === tab;
      if (isActive) {
        btn.classList.add('text-primary', 'border-primary');
        btn.classList.remove('text-gray-500', 'border-transparent');
      } else {
        btn.classList.remove('text-primary', 'border-primary');
        btn.classList.add('text-gray-500', 'border-transparent');
      }
    });

    // 更新内容显示
    document.querySelectorAll('.tab-content').forEach(content => {
      (content as HTMLElement).classList.add('hidden');
    });

    const tabContent = document.getElementById(`${tab}-tab`);
    if (tabContent) {
      tabContent.classList.remove('hidden');
    }
  }

  /**
   * 显示添加预设模态框
   */
  private showAddPresetModal(): void {
    const modal = this.elements['add-preset-modal'] as HTMLDivElement;
    const input = this.elements['preset-name-input'] as HTMLInputElement;
    input.value = '';
    modal.classList.remove('hidden');
  }

  /**
   * 隐藏添加预设模态框
   */
  private hideAddPresetModal(): void {
    const modal = this.elements['add-preset-modal'] as HTMLDivElement;
    modal.classList.add('hidden');
  }

  /**
   * 处理添加预设
   */
  private async handleAddPreset(): Promise<void> {
    if (!this.state) return;

    const input = this.elements['preset-name-input'] as HTMLInputElement;
    const name = input.value.trim();

    if (!name) {
      this.showToast('请输入预设名称');
      return;
    }

    try {
      const response = await chrome.runtime.sendMessage({
        type: MESSAGE_TYPES.ADD_PRESET,
        preset: {
          name,
          isDefault: false,
          config: { ...this.state.config },
        },
      });

      if (response.success) {
        this.state.presets = response.presets;
        this.state.currentPresetId = response.preset?.id || null;
        this.renderPresets();
        this.hideAddPresetModal();
        this.showToast('预设已保存');
      } else if (response.error) {
        this.showToast(response.error);
      }
    } catch (error) {
      console.error('Failed to add preset:', error);
      this.showToast('保存失败');
    }
  }

  /**
   * 应用预设
   */
  private async applyPreset(id: string): Promise<void> {
    if (!this.state) return;

    const preset = this.state.presets.find(p => p.id === id);
    if (!preset) return;

    try {
      await chrome.runtime.sendMessage({
        type: MESSAGE_TYPES.UPDATE_CONFIG,
        config: preset.config,
      });

      this.state.config = preset.config;
      this.state.currentPresetId = id;
      this.render();
      this.showToast(`已应用预设: ${preset.name}`);
    } catch (error) {
      console.error('Failed to apply preset:', error);
      this.showToast('应用预设失败');
    }
  }

  /**
   * 删除预设
   */
  private async deletePreset(id: string): Promise<void> {
    if (!this.state) return;

    if (!confirm('确定要删除这个预设吗？')) return;

    try {
      const response = await chrome.runtime.sendMessage({
        type: MESSAGE_TYPES.DELETE_PRESET,
        id,
      });

      if (response.success) {
        this.state.presets = this.state.presets.filter(p => p.id !== id);
        this.renderPresets();
        this.showToast('预设已删除');
      } else if (response.error) {
        this.showToast(response.error);
      }
    } catch (error) {
      console.error('Failed to delete preset:', error);
      this.showToast('删除失败');
    }
  }

  /**
   * 显示添加白名单模态框
   */
  private showAddWhitelistModal(): void {
    const modal = this.elements['add-whitelist-modal'] as HTMLDivElement;
    const input = this.elements['whitelist-pattern-input'] as HTMLInputElement;
    input.value = this.state?.currentUrl ? new URL(this.state.currentUrl).hostname : '';
    modal.classList.remove('hidden');
  }

  /**
   * 隐藏添加白名单模态框
   */
  private hideAddWhitelistModal(): void {
    const modal = this.elements['add-whitelist-modal'] as HTMLDivElement;
    modal.classList.add('hidden');
  }

  /**
   * 处理添加白名单规则
   */
  private async handleAddWhitelistRule(): Promise<void> {
    const input = this.elements['whitelist-pattern-input'] as HTMLInputElement;
    const pattern = input.value.trim();

    if (!pattern) {
      this.showToast('请输入规则');
      return;
    }

    try {
      const response = await chrome.runtime.sendMessage({
        type: MESSAGE_TYPES.ADD_WHITELIST_RULE,
        rule: { pattern, enabled: true },
      });

      if (response.success && response.rule) {
        if (!this.state) return;
        this.state.whitelist.push(response.rule);
        this.renderWhitelist();
        this.hideAddWhitelistModal();
        this.showToast('规则已添加');
      }
    } catch (error) {
      console.error('Failed to add whitelist rule:', error);
      this.showToast('添加失败');
    }
  }

  /**
   * 切换白名单规则
   */
  private async toggleWhitelistRule(id: string): Promise<void> {
    if (!this.state) return;

    const rule = this.state.whitelist.find(r => r.id === id);
    if (!rule) return;

    try {
      await chrome.runtime.sendMessage({
        type: MESSAGE_TYPES.UPDATE_WHITELIST_RULE,
        id,
        rule: { enabled: !rule.enabled },
      });

      rule.enabled = !rule.enabled;
      this.renderWhitelist();
    } catch (error) {
      console.error('Failed to toggle whitelist rule:', error);
      this.showToast('更新失败');
    }
  }

  /**
   * 删除白名单规则
   */
  private async deleteWhitelistRule(id: string): Promise<void> {
    if (!this.state) return;

    if (!confirm('确定要删除这个规则吗？')) return;

    try {
      await chrome.runtime.sendMessage({
        type: MESSAGE_TYPES.DELETE_WHITELIST_RULE,
        id,
      });

      this.state.whitelist = this.state.whitelist.filter(r => r.id !== id);
      this.renderWhitelist();
      this.showToast('规则已删除');
    } catch (error) {
      console.error('Failed to delete whitelist rule:', error);
      this.showToast('删除失败');
    }
  }

  /**
   * 显示提示消息
   */
  private showToast(message: string): void {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => {
      toast.remove();
    }, 2000);
  }
}

// 初始化应用
document.addEventListener('DOMContentLoaded', () => {
  const app = new PopupApp();
  app.init();
});
