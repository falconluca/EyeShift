import type { OverlayConfig, Preset, WhitelistRule } from "../shared/types";
import { MESSAGE_TYPES, MAX_PRESETS, MAX_PRESET_NAME_LENGTH } from "../shared/constants";
import { i18n, t, setLanguage, type Language } from "../shared/i18n";

/**
 * 比较两个 OverlayConfig 是否完全相等
 */
function configsEqual(a: OverlayConfig, b: OverlayConfig): boolean {
  return (
    a.enabled === b.enabled &&
    a.color === b.color &&
    a.customColor === b.customColor &&
    a.opacity === b.opacity &&
    a.animation === b.animation &&
    a.animationDuration === b.animationDuration
  );
}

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
  private confirmCallback: (() => void) | null = null;

  /**
   * 初始化应用
   */
  async init(): Promise<void> {
    // 缓存 DOM 元素
    this.cacheElements();

    // 绑定事件
    this.bindEvents();

    // 显示版本号
    this.displayVersion();

    // 加载初始状态
    await this.loadState();

    // 检查当前网站白名单状态
    await this.checkWhitelistStatus();

    // 更新语言显示
    this.updateLanguageDisplay();

    // 更新所有 UI 文本
    this.updateAllUIText();

    // 渲染 UI
    this.render();
  }

  /**
   * 缓存 DOM 元素
   */
  private cacheElements(): void {
    const ids = [
      "toggle-button",
      "status-indicator",
      "status-dot",
      "status-text",
      "opacity-slider",
      "opacity-value",
      "animation-type",
      "animation-duration-slider",
      "animation-duration-value",
      "add-preset-btn",
      "presets-list",
      "add-whitelist-btn",
      "whitelist-list",
      "whitelist-empty",
      "add-preset-modal",
      "preset-name-input",
      "cancel-preset-btn",
      "confirm-preset-btn",
      "add-whitelist-modal",
      "whitelist-pattern-input",
      "cancel-whitelist-btn",
      "confirm-whitelist-btn",
      "confirm-dialog",
      "confirm-title",
      "confirm-message",
      "confirm-cancel-btn",
      "confirm-ok-btn",
      "app-version",
      "language-btn",
      "language-dropdown",
      "current-lang-text",
    ];

    ids.forEach((id) => {
      const element = document.getElementById(id);
      if (element) {
        this.elements[id] = element;
      }
    });

    // 缓存标签按钮
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      const tabName = btn.getAttribute("data-tab");
      if (tabName) {
        this.elements[`tab-${tabName}`] = btn as HTMLElement;
      }
    });

    // 缓存颜色按钮
    document.querySelectorAll(".color-btn").forEach((btn) => {
      const color = btn.getAttribute("data-color");
      if (color) {
        this.elements[`color-${color}`] = btn as HTMLElement;
      }
    });
  }

  /**
   * 绑定事件
   */
  private bindEvents(): void {
    // 语言选择器
    this.elements["language-btn"]?.addEventListener("click", (e) => {
      e.stopPropagation();
      this.toggleLanguageDropdown();
    });

    // 点击外部关闭语言下拉菜单
    document.addEventListener("click", () => {
      this.hideLanguageDropdown();
    });

    // 语言选项
    document.querySelectorAll(".lang-option").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const lang = (btn as HTMLElement).getAttribute("data-lang") as Language;
        if (lang) {
          this.changeLanguage(lang);
          this.hideLanguageDropdown();
        }
      });
    });

    // 切换按钮
    this.elements["toggle-button"]?.addEventListener("click", () =>
      this.handleToggle()
    );

    // 透明度滑块
    this.elements["opacity-slider"]?.addEventListener("input", (e) => {
      const value = (e.target as HTMLInputElement).value;
      this.updateOpacity(parseInt(value));
    });

    // 动画类型选择器 - 卡片网格
    const hiddenInput = this.elements["animation-type"] as HTMLInputElement;

    // 卡片选项点击
    document.querySelectorAll(".animation-option").forEach((btn) => {
      btn.addEventListener("click", () => {
        const value = btn.getAttribute("data-value");

        if (value) {
          // 更新隐藏 input 的值
          hiddenInput.value = value;

          // 更新选中状态样式
          document.querySelectorAll(".animation-option").forEach((b) => {
            b.classList.remove("active");
          });
          btn.classList.add("active");

          // 触发动画更新
          this.updateAnimation(value as any);
        }
      });
    });

    // 动画时长滑块
    this.elements["animation-duration-slider"]?.addEventListener("input", (e) => {
      const value = (e.target as HTMLInputElement).value;
      this.updateAnimationDuration(parseInt(value));
    });

    // 颜色圆形按钮
    document.querySelectorAll(".color-circle").forEach((btn) => {
      btn.addEventListener("click", () => {
        const color = btn.getAttribute("data-color");
        if (color) {
          this.updateColor(color as any);
        }
      });
    });

    // 标签切换
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tab = btn.getAttribute("data-tab");
        if (tab === "general" || tab === "advanced" || tab === "whitelist") {
          this.switchTab(tab);
        }
      });
    });

    // 新建预设 - 同时作为"保存为预设"功能
    this.elements["add-preset-btn"]?.addEventListener("click", () =>
      this.showAddPresetModal()
    );

    // 添加预设
    this.elements["add-preset-btn"]?.addEventListener("click", () =>
      this.showAddPresetModal()
    );

    // 预设模态框
    this.elements["cancel-preset-btn"]?.addEventListener("click", () =>
      this.hideAddPresetModal()
    );
    this.elements["confirm-preset-btn"]?.addEventListener("click", () =>
      this.handleAddPreset()
    );

    // 添加白名单
    this.elements["add-whitelist-btn"]?.addEventListener("click", () =>
      this.showAddWhitelistModal()
    );

    // 白名单模态框
    this.elements["cancel-whitelist-btn"]?.addEventListener("click", () =>
      this.hideAddWhitelistModal()
    );
    this.elements["confirm-whitelist-btn"]?.addEventListener("click", () =>
      this.handleAddWhitelistRule()
    );

    // 自定义确认对话框
    this.elements["confirm-cancel-btn"]?.addEventListener("click", () =>
      this.hideConfirmDialog()
    );
    this.elements["confirm-ok-btn"]?.addEventListener("click", () =>
      this.handleConfirmOk()
    );
  }

  /**
   * 加载状态
   */
  private async loadState(): Promise<void> {
    try {
      const [configResponse, presetsResponse, whitelistResponse] =
        await Promise.all([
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
        currentUrl: "",
      };

      // 获取当前标签页 URL
      const [tab] = await chrome.tabs.query({
        active: true,
        currentWindow: true,
      });
      if (tab.url) {
        this.state.currentUrl = tab.url;
      }
    } catch (error) {
      console.error("Failed to load state:", error);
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
      console.error("Failed to check whitelist:", error);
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
  }

  /**
   * 渲染状态指示器
   */
  private renderStatus(): void {
    if (!this.state) return;

    const { config, isWhitelisted } = this.state;
    const statusDot = this.elements["status-dot"] as HTMLSpanElement;
    const statusText = this.elements["status-text"] as HTMLSpanElement;
    const toggleButton = this.elements["toggle-button"] as HTMLButtonElement;

    // 移除所有状态类
    statusDot.classList.remove(
      "status-dot-enabled",
      "status-dot-disabled",
      "status-dot-whitelisted"
    );

    if (isWhitelisted) {
      statusDot.classList.add("status-dot-whitelisted");
      statusText.textContent = t("status.whitelisted");
      toggleButton.textContent = t("toggleButton.whitelisted");
      toggleButton.disabled = true;
      toggleButton.style.opacity = "0.5";
    } else if (config.enabled) {
      statusDot.classList.add("status-dot-enabled");
      statusText.textContent = t("status.enabled");
      toggleButton.textContent = t("toggleButton.disable");
      toggleButton.disabled = false;
      toggleButton.style.opacity = "1";
    } else {
      statusDot.classList.add("status-dot-disabled");
      statusText.textContent = t("status.disabled");
      toggleButton.textContent = t("toggleButton.enable");
      toggleButton.disabled = false;
      toggleButton.style.opacity = "1";
    }
  }

  /**
   * 渲染设置表单
   */
  private renderSettings(): void {
    if (!this.state) return;

    const { config } = this.state;

    // 更新透明度滑块
    const opacitySlider = this.elements["opacity-slider"] as HTMLInputElement;
    const opacityValue = this.elements["opacity-value"] as HTMLSpanElement;
    opacitySlider.value = config.opacity.toString();
    opacityValue.textContent = config.opacity.toString();

    // 更新颜色圆形按钮
    document.querySelectorAll(".color-circle").forEach((btn) => {
      const color = btn.getAttribute("data-color");
      if (color === config.color) {
        (btn as HTMLElement).classList.add("border-gray-600", "ring-2", "ring-offset-2", "ring-primary/50");
        (btn as HTMLElement).classList.remove("border-transparent");
      } else {
        (btn as HTMLElement).classList.remove("border-gray-600", "ring-2", "ring-offset-2", "ring-primary/50");
        (btn as HTMLElement).classList.add("border-transparent");
      }
    });

    // 更新动画类型选择器 - 卡片网格
    const hiddenInput = this.elements["animation-type"] as HTMLInputElement;
    hiddenInput.value = config.animation;

    // 更新选中状态样式
    document.querySelectorAll(".animation-option").forEach((btn) => {
      const value = btn.getAttribute("data-value");
      if (value === config.animation) {
        btn.classList.add("active");
      } else {
        btn.classList.remove("active");
      }
    });

    // 更新动画时长滑块
    const animationDurationSlider = this.elements["animation-duration-slider"] as HTMLInputElement;
    const animationDurationValue = this.elements["animation-duration-value"] as HTMLSpanElement;
    animationDurationSlider.value = config.animationDuration.toString();
    animationDurationValue.textContent = (config.animationDuration / 1000).toFixed(1) + "s";
  }

  /**
   * 渲染预设列表
   */
  private renderPresets(): void {
    if (!this.state) return;

    const { presets, config } = this.state;
    const presetsList = this.elements["presets-list"] as HTMLDivElement;
    const addPresetBtn = this.elements["add-preset-btn"] as HTMLButtonElement;

    presetsList.innerHTML = "";

    // 判断哪个预设与当前配置匹配（优先匹配用户预设，再匹配默认预设）
    const matchingPreset = presets.find((p) => configsEqual(p.config, config));
    const activePresetId = matchingPreset?.id ?? null;

    presets.forEach((preset) => {
      const isActive = preset.id === activePresetId;

      const item = document.createElement("button");
      item.className = `preset-capsule group relative px-2 py-1 rounded-full text-xs font-medium cursor-pointer transition-all duration-200 ${
        isActive
          ? "bg-primary-500 text-white shadow-sm"
          : "bg-white border border-gray-200 text-text-primary hover:border-primary/50 hover:bg-primary-50"
      }`;

      const colorDot = preset.config.color === "warm"
        ? "bg-overlay-warm"
        : preset.config.color === "gray"
        ? "bg-overlay-gray"
        : "bg-overlay-sepia";

      // 对于默认预设，使用 i18n 翻译名称
      const displayName = preset.id.startsWith("default-")
        ? t(`general.defaultPresets.${preset.id}` as any)
        : preset.name;

      item.innerHTML = `
        <span class="flex items-center gap-1">
          <span class="w-1.5 h-1.5 rounded-full ${colorDot}"></span>
          <span class="leading-tight">${displayName}</span>
          ${!preset.isDefault ? `<span class="delete-preset-icon opacity-0 group-hover:opacity-100 ml-0.5 text-[10px] hover:text-red-500 transition-opacity duration-200" data-id="${preset.id}">✕</span>` : ""}
        </span>
      `;

      // 点击应用预设
      item.addEventListener("click", (e) => {
        const deleteIcon = (e.target as HTMLElement).closest(".delete-preset-icon");
        if (deleteIcon) {
          e.stopPropagation();
          this.deletePreset(preset.id);
        } else {
          this.applyPreset(preset.id);
        }
      });

      presetsList.appendChild(item);
    });

    // 根据预设数量启用/禁用新建按钮
    if (presets.length >= MAX_PRESETS) {
      addPresetBtn.disabled = true;
      addPresetBtn.classList.add("opacity-50", "cursor-not-allowed");
      addPresetBtn.title = `已达到预设上限（${MAX_PRESETS}个）`;
    } else {
      addPresetBtn.disabled = false;
      addPresetBtn.classList.remove("opacity-50", "cursor-not-allowed");
      addPresetBtn.title = "新建预设";
    }
  }

  /**
   * 渲染白名单列表
   */
  private renderWhitelist(): void {
    if (!this.state) return;

    const { whitelist } = this.state;
    const whitelistList = this.elements["whitelist-list"] as HTMLDivElement;
    const whitelistEmpty = this.elements["whitelist-empty"] as HTMLDivElement;

    if (whitelist.length === 0) {
      whitelistList.classList.add("hidden");
      whitelistEmpty.classList.remove("hidden");
      return;
    }

    whitelistList.classList.remove("hidden");
    whitelistEmpty.classList.add("hidden");

    whitelistList.innerHTML = "";

    whitelist.forEach((rule) => {
      const item = document.createElement("div");
      item.className = "whitelist-item";
      item.innerHTML = `
        <div class="flex-1">
          <div class="font-medium text-xs text-text-primary">${rule.pattern}</div>
        </div>
        <button class="delete-btn bg-red-50 hover:bg-red-100 text-red-500 border-none rounded-lg cursor-pointer transition-all duration-200" data-id="${rule.id}">
          <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      `;

      // 删除规则
      const deleteBtn = item.querySelector(
        ".delete-btn"
      ) as HTMLButtonElement;
      deleteBtn.addEventListener("click", () =>
        this.deleteWhitelistRule(rule.id)
      );

      whitelistList.appendChild(item);
    });
  }

  /**
   * 处理切换按钮点击
   */
  private async handleToggle(): Promise<void> {
    if (!this.state || this.state.isWhitelisted) return;

    try {
      const response = await chrome.runtime.sendMessage({
        type: MESSAGE_TYPES.TOGGLE_OVERLAY,
      });
      if (response.success) {
        this.state.config.enabled = response.enabled;
        this.render();
      } else {
        // 可能是 content script 未加载，提示用户刷新
        this.showToast(t("toast.refreshRequired"));
      }
    } catch (error) {
      console.error("Failed to toggle overlay:", error);
      this.showToast(t("toast.refreshRequired"));
    }
  }

  /**
   * 更新透明度
   */
  private async updateOpacity(value: number): Promise<void> {
    if (!this.state) return;

    this.state.config.opacity = value;
    (this.elements["opacity-value"] as HTMLSpanElement).textContent =
      value.toString();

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
   * 更新动画类型
   */
  private async updateAnimation(animation: any): Promise<void> {
    if (!this.state) return;

    this.state.config.animation = animation;
    await this.updateConfig();
  }

  /**
   * 更新动画时长
   */
  private async updateAnimationDuration(duration: number): Promise<void> {
    if (!this.state) return;

    this.state.config.animationDuration = duration;
    (this.elements["animation-duration-value"] as HTMLSpanElement).textContent =
      (duration / 1000).toFixed(1) + "s";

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
      console.error("Failed to update config:", error);
      this.showToast(t("toast.updateFailed"));
    }
  }

  /**
   * 切换标签
   */
  private switchTab(tab: "general" | "advanced" | "whitelist"): void {
    // 更新标签按钮状态
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      const isActive = btn.getAttribute("data-tab") === tab;
      if (isActive) {
        btn.classList.add("text-primary", "bg-white", "shadow-sm", "font-semibold");
        btn.classList.remove("text-text-muted", "font-medium");
      } else {
        btn.classList.remove("text-primary", "bg-white", "shadow-sm", "font-semibold");
        btn.classList.add("text-text-muted", "font-medium");
      }
    });

    // 更新内容显示
    document.querySelectorAll(".tab-content").forEach((content) => {
      (content as HTMLElement).classList.add("hidden");
    });

    const tabContent = document.getElementById(`${tab}-tab`);
    if (tabContent) {
      tabContent.classList.remove("hidden");
    }
  }

  /**
   * 显示添加预设模态框
   */
  private showAddPresetModal(): void {
    // 检查预设数量是否已达到上限
    if (this.state && this.state.presets.length >= MAX_PRESETS) {
      this.showToast(t("general.maxPresetsReached", { max: MAX_PRESETS }));
      return;
    }

    const modal = this.elements["add-preset-modal"] as HTMLDivElement;
    const input = this.elements["preset-name-input"] as HTMLInputElement;
    input.value = "";
    modal.classList.remove("hidden");
  }

  /**
   * 隐藏添加预设模态框
   */
  private hideAddPresetModal(): void {
    const modal = this.elements["add-preset-modal"] as HTMLDivElement;
    modal.classList.add("hidden");
  }

  /**
   * 处理添加预设
   */
  private async handleAddPreset(): Promise<void> {
    if (!this.state) return;

    const input = this.elements["preset-name-input"] as HTMLInputElement;
    const name = input.value.trim();

    if (!name) {
      this.showToast(t("toast.enterPresetName"));
      return;
    }

    // 限制预设名称长度
    if (name.length > MAX_PRESET_NAME_LENGTH) {
      this.showToast(t("toast.presetNameTooLong", { max: MAX_PRESET_NAME_LENGTH }));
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
        this.showToast(t("general.presetSaved"));
      } else if (response.error) {
        this.showToast(response.error);
      }
    } catch (error) {
      console.error("Failed to add preset:", error);
      this.showToast(t("toast.saveFailed"));
    }
  }

  /**
   * 应用预设
   */
  private async applyPreset(id: string): Promise<void> {
    if (!this.state) return;

    const preset = this.state.presets.find((p) => p.id === id);
    if (!preset) return;

    // 深拷贝预设配置，避免直接引用导致污染预设数据
    const configCopy = JSON.parse(JSON.stringify(preset.config)) as OverlayConfig;

    try {
      await chrome.runtime.sendMessage({
        type: MESSAGE_TYPES.UPDATE_CONFIG,
        config: configCopy,
      });

      this.state.config = configCopy;
      this.state.currentPresetId = id;
      this.render();
    } catch (error) {
      console.error("Failed to apply preset:", error);
      this.showToast(t("general.applyPresetFailed"));
    }
  }

  /**
   * 删除预设
   */
  private async deletePreset(id: string): Promise<void> {
    if (!this.state) return;

    // 检查是否是默认预设
    const preset = this.state.presets.find((p) => p.id === id);
    if (preset?.isDefault) {
      this.showToast(t("general.defaultPresetCannotDelete"));
      return;
    }

    // 捕获当前状态用于回调
    const currentState = this.state;

    // 使用自定义确认对话框
    this.showConfirmDialog(
      t("dialog.deletePresetTitle"),
      t("dialog.deletePresetMessage"),
      async () => {
        try {
          const response = await chrome.runtime.sendMessage({
            type: MESSAGE_TYPES.DELETE_PRESET,
            id,
          });

          if (response.success) {
            currentState.presets = currentState.presets.filter((p) => p.id !== id);
            if (this.state) {
              this.state.presets = currentState.presets;
            }
            this.renderPresets();
            this.showToast(t("general.presetDeleted"));
          } else if (response.error) {
            this.showToast(response.error);
          }
        } catch (error) {
          console.error("Failed to delete preset:", error);
          this.showToast(t("general.addFailed")); // Using generic addFailed
        }
      }
    );
  }

  /**
   * 显示添加白名单模态框
   */
  private showAddWhitelistModal(): void {
    const modal = this.elements["add-whitelist-modal"] as HTMLDivElement;
    const input = this.elements["whitelist-pattern-input"] as HTMLInputElement;
    input.value = this.state?.currentUrl
      ? new URL(this.state.currentUrl).hostname
      : "";
    modal.classList.remove("hidden");
  }

  /**
   * 隐藏添加白名单模态框
   */
  private hideAddWhitelistModal(): void {
    const modal = this.elements["add-whitelist-modal"] as HTMLDivElement;
    modal.classList.add("hidden");
  }

  /**
   * 显示自定义确认对话框
   */
  private showConfirmDialog(title: string, message: string, onConfirm: () => void): void {
    const dialog = this.elements["confirm-dialog"] as HTMLDivElement;
    const titleEl = this.elements["confirm-title"] as HTMLElement;
    const messageEl = this.elements["confirm-message"] as HTMLElement;

    titleEl.textContent = title;
    messageEl.textContent = message;
    this.confirmCallback = onConfirm;

    dialog.classList.remove("hidden");
  }

  /**
   * 隐藏自定义确认对话框
   */
  private hideConfirmDialog(): void {
    const dialog = this.elements["confirm-dialog"] as HTMLDivElement;
    dialog.classList.add("hidden");
    this.confirmCallback = null;
  }

  /**
   * 处理确认对话框的确认按钮点击
   */
  private handleConfirmOk(): void {
    if (this.confirmCallback) {
      this.confirmCallback();
      this.confirmCallback = null;
    }
    this.hideConfirmDialog();
  }

  /**
   * 处理添加白名单规则
   */
  private async handleAddWhitelistRule(): Promise<void> {
    const input = this.elements["whitelist-pattern-input"] as HTMLInputElement;
    const pattern = input.value.trim();

    if (!pattern) {
      this.showToast(t("toast.enterRule"));
      return;
    }

    try {
      const response = await chrome.runtime.sendMessage({
        type: MESSAGE_TYPES.ADD_WHITELIST_RULE,
        rule: { pattern },
      });

      if (response.success) {
        // 从 storage 重新获取完整白名单列表，而不是使用返回的单个规则
        await this.reloadWhitelist();
        // 重新检查当前网站的白名单状态
        await this.checkWhitelistStatus();
        this.render();
        this.hideAddWhitelistModal();
      }
    } catch (error) {
      console.error("Failed to add whitelist rule:", error);
      this.showToast(t("whitelist.addFailed"));
    }
  }

  /**
   * 从 storage 重新加载白名单
   */
  private async reloadWhitelist(): Promise<void> {
    if (!this.state) return;

    try {
      const response = await chrome.runtime.sendMessage({
        type: MESSAGE_TYPES.GET_WHITELIST,
      });
      this.state.whitelist = response.whitelist;
    } catch (error) {
      console.error("Failed to reload whitelist:", error);
    }
  }

  /**
   * 删除白名单规则
   */
  private async deleteWhitelistRule(id: string): Promise<void> {
    if (!this.state) return;

    // 捕获当前状态用于回调
    const currentState = this.state;

    // 使用自定义确认对话框
    this.showConfirmDialog(
      t("dialog.deleteRuleTitle"),
      t("dialog.deleteRuleMessage"),
      async () => {
        try {
          const response = await chrome.runtime.sendMessage({
            type: MESSAGE_TYPES.DELETE_WHITELIST_RULE,
            id,
          });

          if (response.success) {
            currentState.whitelist = currentState.whitelist.filter((r) => r.id !== id);
            if (this.state) {
              this.state.whitelist = currentState.whitelist;
            }
            // 重新检查当前网站的白名单状态
            await this.checkWhitelistStatus();
            this.render();
            this.showToast(t("whitelist.ruleDeleted"));
          } else if (response.error) {
            this.showToast(response.error);
          }
        } catch (error) {
          console.error("Failed to delete whitelist rule:", error);
          this.showToast(t("whitelist.deleteFailed"));
        }
      }
    );
  }

  /**
   * 显示版本号
   */
  private displayVersion(): void {
    const versionEl = this.elements["app-version"] as HTMLElement;
    if (versionEl) {
      const manifest = chrome.runtime.getManifest();
      versionEl.textContent = `v${manifest.version}`;
    }
  }

  /**
   * 显示提示消息
   */
  private showToast(message: string): void {
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => {
      toast.remove();
    }, 2000);
  }

  /**
   * 切换语言下拉菜单
   */
  private toggleLanguageDropdown(): void {
    const dropdown = this.elements["language-dropdown"] as HTMLDivElement;
    if (dropdown) {
      dropdown.classList.toggle("hidden");
    }
  }

  /**
   * 隐藏语言下拉菜单
   */
  private hideLanguageDropdown(): void {
    const dropdown = this.elements["language-dropdown"] as HTMLDivElement;
    if (dropdown) {
      dropdown.classList.add("hidden");
    }
  }

  /**
   * 更改语言
   */
  private changeLanguage(language: Language): void {
    setLanguage(language);
    this.updateLanguageDisplay();
    this.updateAllUIText();
    this.render();
  }

  /**
   * 更新语言显示
   */
  private updateLanguageDisplay(): void {
    const currentLangText = this.elements["current-lang-text"] as HTMLSpanElement;
    const lang = i18n.getLanguage();
    if (currentLangText) {
      const langMap: Record<Language, string> = {
        "zh-CN": "中",
        "en": "EN",
        "ja": "日",
      };
      currentLangText.textContent = langMap[lang];
    }

    // 更新语言选项的选中状态
    document.querySelectorAll(".lang-option").forEach((btn) => {
      const btnLang = btn.getAttribute("data-lang");
      if (btnLang === lang) {
        btn.classList.add("bg-primary-50", "text-primary");
      } else {
        btn.classList.remove("bg-primary-50", "text-primary");
      }
    });
  }

  /**
   * 更新所有 UI 文本
   */
  private updateAllUIText(): void {
    // 更新标签页
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      const tab = btn.getAttribute("data-tab");
      if (tab === "general") {
        const span = btn.querySelector("span");
        if (span) span.textContent = t("tabs.general");
      } else if (tab === "advanced") {
        const span = btn.querySelector("span");
        if (span) span.textContent = t("tabs.advanced");
      } else if (tab === "whitelist") {
        const span = btn.querySelector("span");
        if (span) span.textContent = t("tabs.whitelist");
      }
    });

    // 更新通用设置标签 - 使用 data-i18n 属性
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (key) {
        if (el.tagName === "INPUT") {
          (el as HTMLInputElement).placeholder = t(key);
        } else {
          el.textContent = t(key);
        }
      }
    });

    // 更新动画类型选项文本
    const animationOptions: Record<string, string> = {
      "expand": "advanced.animations.expand",
      "fade": "advanced.animations.fade",
      "slide-vertical": "advanced.animations.slide-vertical",
      "slide-horizontal": "advanced.animations.slide-horizontal",
      "rotate-scale": "advanced.animations.rotate-scale",
      "ripple": "advanced.animations.ripple",
    };

    document.querySelectorAll(".animation-option").forEach((btn) => {
      const value = btn.getAttribute("data-value");
      if (value && animationOptions[value]) {
        const span = btn.querySelector("span");
        if (span) span.textContent = t(animationOptions[value]);
      }
    });

    // 更新白名单通配符说明（需要保留 HTML 标签）
    const wildcardDesc = document.querySelector("#add-whitelist-modal p.text-xs.text-accent-600");
    if (wildcardDesc && wildcardDesc !== null) {
      wildcardDesc.innerHTML = t("whitelist.wildcardDescription", {
        code1: '<code class="bg-white/60 px-1.5 py-0.5 rounded font-mono">*.google.com</code>',
        code2: '<code class="bg-white/60 px-1.5 py-0.5 rounded font-mono">github.com/*</code>',
      });
    }
  }
}

// 初始化应用
document.addEventListener("DOMContentLoaded", () => {
  const app = new PopupApp();
  app.init();
});
