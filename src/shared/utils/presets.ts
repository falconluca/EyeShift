import type { Preset } from '../types';
import { DEFAULT_PRESETS } from '../constants';

/**
 * 生成唯一 ID
 */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * 获取默认预设列表
 */
export function getDefaultPresets(): Preset[] {
  return JSON.parse(JSON.stringify(DEFAULT_PRESETS));
}

/**
 * 查找默认预设
 */
export function findDefaultPreset(presets: Preset[]): Preset | null {
  return presets.find(p => p.isDefault) || null;
}

/**
 * 根据ID查找预设
 */
export function findPresetById(presets: Preset[], id: string): Preset | null {
  return presets.find(p => p.id === id) || null;
}

/**
 * 添加预设
 *
 * @param presets - 当前预设列表
 * @param preset - 要添加的预设（不包含 id）
 * @returns 新的预设列表
 */
export function addPreset(presets: Preset[], preset: Omit<Preset, 'id'>): Preset[] {
  const newPreset: Preset = {
    ...preset,
    id: generateId(),
  };

  // 如果设置为默认预设，取消其他预设的默认状态
  if (preset.isDefault) {
    return presets.map(p => ({ ...p, isDefault: false })).concat(newPreset);
  }

  return [...presets, newPreset];
}

/**
 * 更新预设
 *
 * @param presets - 当前预设列表
 * @param id - 预设 ID
 * @param updates - 要更新的字段
 * @returns 新的预设列表
 */
export function updatePreset(
  presets: Preset[],
  id: string,
  updates: Partial<Preset>
): Preset[] {
  // 如果设置为默认预设，取消其他预设的默认状态
  if (updates.isDefault) {
    return presets.map(p =>
      p.id === id
        ? { ...p, ...updates }
        : { ...p, isDefault: false }
    );
  }

  return presets.map(p => (p.id === id ? { ...p, ...updates } : p));
}

/**
 * 删除预设
 *
 * @param presets - 当前预设列表
 * @param id - 要删除的预设 ID
 * @returns 新的预设列表
 */
export function deletePreset(presets: Preset[], id: string): Preset[] {
  return presets.filter(p => p.id !== id);
}

/**
 * 设置默认预设
 *
 * @param presets - 当前预设列表
 * @param id - 要设置为默认的预设 ID
 * @returns 新的预设列表
 */
export function setDefaultPreset(presets: Preset[], id: string): Preset[] {
  return presets.map(p => ({
    ...p,
    isDefault: p.id === id,
  }));
}

/**
 * 获取当前激活的预设配置
 *
 * @param presets - 预设列表
 * @param currentPresetId - 当前选中的预设 ID，如果为 null 则使用默认预设
 * @returns 预设配置或 null
 */
export function getCurrentPreset(presets: Preset[], currentPresetId: string | null): Preset | null {
  if (currentPresetId) {
    return findPresetById(presets, currentPresetId);
  }
  return findDefaultPreset(presets);
}

/**
 * 验证预设名称是否重复
 */
export function isDuplicateName(presets: Preset[], name: string, excludeId?: string): boolean {
  return presets.some(p => p.name === name && p.id !== excludeId);
}

/**
 * 创建预设副本
 */
export function duplicatePreset(presets: Preset[], id: string): Preset[] {
  const preset = findPresetById(presets, id);
  if (!preset) {
    return presets;
  }

  const duplicate: Omit<Preset, 'id'> = {
    ...preset,
    name: `${preset.name} 副本`,
    isDefault: false,
  };

  return addPreset(presets, duplicate);
}
