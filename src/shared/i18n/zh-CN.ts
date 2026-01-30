/**
 * 中文简体翻译
 */
export const zhCN = {
  // 状态
  status: {
    enabled: "已开启",
    disabled: "已关闭",
    whitelisted: "白名单中",
  },

  // 主按钮
  toggleButton: {
    enable: "开启护眼模式",
    disable: "关闭护眼模式",
    whitelisted: "当前网站在白名单中",
  },

  // 标签页
  tabs: {
    general: "通用",
    advanced: "高级",
    whitelist: "白名单",
  },

  // 通用设置
  general: {
    color: "颜色",
    colors: {
      warm: "暖色",
      gray: "灰色",
      sepia: "复古",
    },
    opacity: "透明度",
    presets: "预设",
    addPreset: "新建预设",
    addPresetTitle: "新建预设",
    presetNamePlaceholder: "输入预设名称",
    presetNameHint: "预设名称",
    save: "保存",
    cancel: "取消",
    maxPresetsReached: "最多支持{max}个预设",
    presetSaved: "预设已保存",
    presetDeleted: "预设已删除",
    defaultPresetCannotDelete: "默认预设不可删除",
    applyPresetFailed: "应用预设失败",
    // 默认预设名称
    defaultPresets: {
      "default-warm": "暖色模式",
      "default-gray": "灰色模式",
      "default-sepia": "复古模式",
    },
  },

  // 高级设置
  advanced: {
    animationType: "动画效果",
    animations: {
      expand: "扩散收缩",
      fade: "淡入淡出",
      "slide-vertical": "上下滑动",
      "slide-horizontal": "左右滑动",
      "rotate-scale": "旋转缩放",
      ripple: "波纹扩散",
    },
    animationDuration: "动画时长",
  },

  // 白名单
  whitelist: {
    title: "白名单规则",
    addRule: "添加白名单规则",
    addRuleTitle: "添加白名单规则",
    patternPlaceholder: "*.example.com",
    wildcardHint: "通配符说明",
    wildcardDescription:
      '{code1} — 匹配所有子域名及其路径<br>{code2} — 匹配所有路径（多层）<br>** — 匹配任意字符包括 /<br>? — 匹配单个字符',
    add: "添加",
    emptyState: "暂无白名单规则",
    emptyStateHint: "点击上方按钮添加规则",
    ruleAdded: "规则已添加",
    ruleDeleted: "规则已删除",
    addFailed: "添加失败",
    deleteFailed: "删除失败",
  },

  // 确认对话框
  dialog: {
    confirmTitle: "确认操作",
    confirmMessage: "确定要执行此操作吗？",
    deletePresetTitle: "删除预设",
    deletePresetMessage: "确定要删除这个预设吗？",
    deleteRuleTitle: "删除规则",
    deleteRuleMessage: "确定要删除这个白名单规则吗？",
    confirm: "确认",
    cancel: "取消",
  },

  // 提示消息
  toast: {
    refreshRequired: "请刷新当前网页后重试",
    updateFailed: "更新失败",
    enterPresetName: "请输入预设名称",
    presetNameTooLong: "预设名称最多{max}个字符",
    enterRule: "请输入规则",
    saveFailed: "保存失败",
  },

  // 版本
  version: "v{version}",

  // 语言选择器
  language: {
    select: "选择语言",
    options: {
      "zh-CN": "简体中文",
      "en": "English",
      "ja": "日本語",
    },
  },
};

// 翻译类型定义（不使用 const 类型，允许不同语言有不同的字符串值）
export interface Translations {
  status: {
    enabled: string;
    disabled: string;
    whitelisted: string;
  };
  toggleButton: {
    enable: string;
    disable: string;
    whitelisted: string;
  };
  tabs: {
    general: string;
    advanced: string;
    whitelist: string;
  };
  general: {
    color: string;
    colors: {
      warm: string;
      gray: string;
      sepia: string;
    };
    opacity: string;
    presets: string;
    addPreset: string;
    addPresetTitle: string;
    presetNamePlaceholder: string;
    presetNameHint: string;
    save: string;
    cancel: string;
    maxPresetsReached: string;
    presetSaved: string;
    presetDeleted: string;
    defaultPresetCannotDelete: string;
    applyPresetFailed: string;
    defaultPresets: {
      "default-warm": string;
      "default-gray": string;
      "default-sepia": string;
    };
  };
  advanced: {
    animationType: string;
    animations: {
      expand: string;
      fade: string;
      "slide-vertical": string;
      "slide-horizontal": string;
      "rotate-scale": string;
      ripple: string;
    };
    animationDuration: string;
  };
  whitelist: {
    title: string;
    addRule: string;
    addRuleTitle: string;
    patternPlaceholder: string;
    wildcardHint: string;
    wildcardDescription: string;
    add: string;
    emptyState: string;
    emptyStateHint: string;
    ruleAdded: string;
    ruleDeleted: string;
    addFailed: string;
    deleteFailed: string;
  };
  dialog: {
    confirmTitle: string;
    confirmMessage: string;
    deletePresetTitle: string;
    deletePresetMessage: string;
    deleteRuleTitle: string;
    deleteRuleMessage: string;
    confirm: string;
    cancel: string;
  };
  toast: {
    refreshRequired: string;
    updateFailed: string;
    enterPresetName: string;
    presetNameTooLong: string;
    enterRule: string;
    saveFailed: string;
  };
  version: string;
  language: {
    select: string;
    options: {
      "zh-CN": string;
      "en": string;
      "ja": string;
    };
  };
}
