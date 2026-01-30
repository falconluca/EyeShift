/**
 * 默认蒙版配置
 */
export const DEFAULT_OVERLAY_CONFIG = {
  enabled: false,
  color: 'warm' as const,
  opacity: 30,
  animation: 'expand' as const,
  animationDuration: 1000,
};

/**
 * 预设限制常量
 */
export const MAX_PRESETS = 7;
export const MAX_PRESET_NAME_LENGTH = 10;

/**
 * 默认预设列表
 */
export const DEFAULT_PRESETS = [
  {
    id: 'default-warm',
    name: '暖色模式',
    isDefault: true,
    config: {
      enabled: true,
      color: 'warm' as const,
      opacity: 30,
      animation: 'expand' as const,
      animationDuration: 1000,
    },
  },
  {
    id: 'default-gray',
    name: '灰色模式',
    isDefault: false,
    config: {
      enabled: true,
      color: 'gray' as const,
      opacity: 25,
      animation: 'expand' as const,
      animationDuration: 1000,
    },
  },
  {
    id: 'default-sepia',
    name: '复古模式',
    isDefault: false,
    config: {
      enabled: true,
      color: 'sepia' as const,
      opacity: 35,
      animation: 'expand' as const,
      animationDuration: 1000,
    },
  },
];

/**
 * 预定义颜色映射
 */
export const COLOR_MAP = {
  warm: {
    hex: '#FF9E64',
    rgb: '255, 158, 100',
    description: '暖色护眼',
  },
  gray: {
    hex: '#6B7280',
    rgb: '107, 114, 128',
    description: '灰色降刺激',
  },
  sepia: {
    hex: '#D4A574',
    rgb: '212, 165, 116',
    description: '复古护眼',
  },
};

/**
 * 存储键名
 */
export const STORAGE_KEYS = {
  CONFIG: 'eyeshift_config',
  WHITELIST: 'eyeshift_whitelist',
  PRESETS: 'eyeshift_presets',
  CURRENT_PRESET_ID: 'eyeshift_current_preset_id',
} as const;

/**
 * 消息类型常量
 */
export const MESSAGE_TYPES = {
  GET_CONFIG: 'GET_CONFIG',
  UPDATE_CONFIG: 'UPDATE_CONFIG',
  TOGGLE_OVERLAY: 'TOGGLE_OVERLAY',
  CHECK_WHITELIST: 'CHECK_WHITELIST',
  GET_PRESETS: 'GET_PRESETS',
  ADD_PRESET: 'ADD_PRESET',
  UPDATE_PRESET: 'UPDATE_PRESET',
  DELETE_PRESET: 'DELETE_PRESET',
  SET_DEFAULT_PRESET: 'SET_DEFAULT_PRESET',
  GET_WHITELIST: 'GET_WHITELIST',
  ADD_WHITELIST_RULE: 'ADD_WHITELIST_RULE',
  DELETE_WHITELIST_RULE: 'DELETE_WHITELIST_RULE',
} as const;

/**
 * 蒙版元素 ID
 */
export const OVERLAY_ELEMENT_ID = 'eyeshift-overlay';

/**
 * 调试模式开关（设置为 true 启用调试日志）
 */
export const DEBUG = true;

/**
 * 调试日志前缀
 */
export const DEBUG_PREFIX = '[EyeShift]';

/**
 * 动画类型映射
 */
export const ANIMATION_TYPES = {
  expand: { name: '扩散收缩', description: '从中心扩散/收缩' },
  fade: { name: '淡入淡出', description: '简单的透明度变化' },
  'slide-vertical': { name: '上下滑动', description: '从上到下/从下到上' },
  'slide-horizontal': { name: '左右滑动', description: '从左到右/从右到左' },
  'rotate-scale': { name: '旋转缩放', description: '旋转+缩放组合效果' },
  ripple: { name: '波纹扩散', description: '从中心波纹式扩散' },
} as const;
