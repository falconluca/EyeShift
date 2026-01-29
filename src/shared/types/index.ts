/**
 * 蒙版颜色类型
 */
export type OverlayColor = 'warm' | 'gray' | 'sepia' | 'custom';

/**
 * 蒙版混合模式
 */
export type BlendMode = 'multiply' | 'overlay' | 'soft-light' | 'hard-light' | 'color' | 'luminosity';

/**
 * 单个预设配置
 */
export interface Preset {
  /** 预设 ID */
  id: string;
  /** 预设名称 */
  name: string;
  /** 是否为默认预设 */
  isDefault: boolean;
  /** 蒙版配置 */
  config: OverlayConfig;
}

/**
 * 蒙版配置
 */
export interface OverlayConfig {
  /** 是否启用 */
  enabled: boolean;
  /** 蒙版颜色 */
  color: OverlayColor;
  /** 自定义颜色（hex） */
  customColor?: string;
  /** 透明度 (0-100) */
  opacity: number;
  /** 混合模式 */
  blendMode: BlendMode;
  /** 是否启用动画 */
  animate: boolean;
  /** 动画持续时间 (ms) */
  animationDuration: number;
}

/**
 * 白名单规则
 */
export interface WhitelistRule {
  /** 规则 ID */
  id: string;
  /** 规则表达式（支持通配符 *） */
  pattern: string;
  /** 是否启用 */
  enabled: boolean;
}

/**
 * 插件存储配置
 */
export interface EyeShiftStorage {
  /** 当前蒙版配置 */
  config: OverlayConfig;
  /** 白名单规则列表 */
  whitelist: WhitelistRule[];
  /** 预设列表 */
  presets: Preset[];
  /** 当前选中的预设 ID */
  currentPresetId: string | null;
}

/**
 * 网站匹配结果
 */
export interface MatchResult {
  /** 是否匹配 */
  matched: boolean;
  /** 匹配的规则（如果匹配） */
  rule?: WhitelistRule;
}

/**
 * Content Script 消息类型
 */
export type ContentMessage =
  | { type: 'GET_CONFIG'; config: OverlayConfig }
  | { type: 'UPDATE_CONFIG'; config: OverlayConfig }
  | { type: 'TOGGLE_OVERLAY'; enabled: boolean }
  | { type: 'CHECK_WHITELIST'; url: string; result: MatchResult };

/**
 * Background 消息类型
 */
export type BackgroundMessage =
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
