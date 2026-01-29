/**
 * 默认蒙版配置
 */
export const DEFAULT_OVERLAY_CONFIG = {
  enabled: false,
  color: 'warm' as const,
  opacity: 30,
  blendMode: 'multiply' as const,
  animate: true,
  animationDuration: 300,
};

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
      blendMode: 'multiply' as const,
      animate: true,
      animationDuration: 300,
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
      blendMode: 'multiply' as const,
      animate: true,
      animationDuration: 300,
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
      blendMode: 'soft-light' as const,
      animate: true,
      animationDuration: 300,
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
  UPDATE_WHITELIST_RULE: 'UPDATE_WHITELIST_RULE',
  DELETE_WHITELIST_RULE: 'DELETE_WHITELIST_RULE',
} as const;

/**
 * 蒙版元素 ID
 */
export const OVERLAY_ELEMENT_ID = 'eyeshift-overlay';

/**
 * 动画状态
 */
export const ANIMATION_STATES = {
  IDLE: 'idle',
  ENTERING: 'entering',
  EXITING: 'exiting',
} as const;

/**
 * 调试模式开关（设置为 true 启用调试日志）
 */
export const DEBUG = true;

/**
 * 调试日志前缀
 */
export const DEBUG_PREFIX = '[EyeShift]';
