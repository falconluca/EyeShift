import type {
  EyeShiftStorage,
  BackgroundMessage,
  OverlayConfig,
  Preset,
  WhitelistRule,
} from '../shared/types';
import { DEFAULT_OVERLAY_CONFIG, STORAGE_KEYS, MESSAGE_TYPES, MAX_PRESETS, MAX_PRESET_NAME_LENGTH } from '../shared/constants';
import { checkWhitelist } from '../shared/utils/whitelist';
import {
  getDefaultPresets,
  addPreset,
  updatePreset,
  deletePreset,
  setDefaultPreset,
  isDuplicateName,
} from '../shared/utils/presets';
import { Logger } from '../shared/utils/logger';

const logger = new Logger('Background');

/**
 * 获取存储的配置
 */
async function getStorage(): Promise<EyeShiftStorage> {
  const result = await chrome.storage.local.get([
    STORAGE_KEYS.CONFIG,
    STORAGE_KEYS.WHITELIST,
    STORAGE_KEYS.PRESETS,
    STORAGE_KEYS.CURRENT_PRESET_ID,
  ]);

  logger.log('Raw storage data:', result);

  const storage = {
    config: result[STORAGE_KEYS.CONFIG] ?? DEFAULT_OVERLAY_CONFIG,
    whitelist: result[STORAGE_KEYS.WHITELIST] ?? [],
    presets: result[STORAGE_KEYS.PRESETS] ?? getDefaultPresets(),
    currentPresetId: result[STORAGE_KEYS.CURRENT_PRESET_ID] ?? null,
  };

  logger.log('getStorage():', storage);
  logger.log('Whitelist rules:', storage.whitelist);
  return storage;
}

/**
 * 保存存储的配置
 */
async function setStorage(storage: Partial<EyeShiftStorage>): Promise<void> {
  const updates: Record<string, any> = {};

  if (storage.config !== undefined) {
    updates[STORAGE_KEYS.CONFIG] = storage.config;
  }
  if (storage.whitelist !== undefined) {
    updates[STORAGE_KEYS.WHITELIST] = storage.whitelist;
  }
  if (storage.presets !== undefined) {
    updates[STORAGE_KEYS.PRESETS] = storage.presets;
  }
  if (storage.currentPresetId !== undefined) {
    updates[STORAGE_KEYS.CURRENT_PRESET_ID] = storage.currentPresetId;
  }

  logger.log('setStorage():', updates);
  await chrome.storage.local.set(updates);
}

/**
 * 通知所有标签页更新配置（考虑白名单）
 */
async function notifyAllTabs(): Promise<void> {
  logger.group('notifyAllTabs()');
  const tabs = await chrome.tabs.query({});
  logger.log('Found tabs:', tabs.length);

  const storage = await getStorage();

  for (const tab of tabs) {
    if (tab.id && tab.url) {
      try {
        // 为每个标签页检查白名单，生成独立的配置
        let tabConfig = { ...storage.config };

        const matchResult = checkWhitelist(tab.url, storage.whitelist);
        if (matchResult.matched) {
          logger.log(`Tab ${tab.id} (${tab.url}) in whitelist, disabling overlay`);
          tabConfig = { ...tabConfig, enabled: false };
        }

        await chrome.tabs.sendMessage(tab.id, {
          type: 'UPDATE_CONFIG',
          config: tabConfig,
        });
        logger.log(`✓ Notified tab ${tab.id} (${tab.url}), enabled = ${tabConfig.enabled}`);
      } catch (e) {
        // 标签页可能还未加载 content script
        logger.log(`✗ Failed to notify tab ${tab.id}:`, e);
      }
    }
  }
  logger.groupEnd();
}

/**
 * 检查标签页是否应该应用蒙版
 */
async function shouldApplyOverlay(tabId: number): Promise<boolean> {
  try {
    const tab = await chrome.tabs.get(tabId);
    if (!tab.url) return false;

    const storage = await getStorage();
    const matchResult = checkWhitelist(tab.url, storage.whitelist);

    return !matchResult.matched && storage.config.enabled;
  } catch {
    return false;
  }
}

/**
 * 处理获取配置消息
 */
async function handleGetConfig(url?: string): Promise<{ config: OverlayConfig }> {
  const storage = await getStorage();
  logger.log('handleGetConfig():', storage.config);

  // 如果提供了 URL，检查是否在白名单中
  let config = { ...storage.config };
  if (url) {
    const matchResult = checkWhitelist(url, storage.whitelist);
    if (matchResult.matched) {
      logger.log('URL in whitelist, disabling overlay:', url);
      config = { ...config, enabled: false };
    }
  }

  return { config };
}

/**
 * 处理更新配置消息
 */
async function handleUpdateConfig(config: OverlayConfig): Promise<{ success: boolean }> {
  logger.group('handleUpdateConfig()');
  logger.log('New config:', config);

  const storage = await getStorage();
  storage.config = config;
  await setStorage({ config });
  await notifyAllTabs();

  logger.groupEnd();
  return { success: true };
}

/**
 * 处理切换蒙版消息
 */
async function handleToggleOverlay(): Promise<{ success: boolean; enabled: boolean }> {
  logger.group('handleToggleOverlay()');

  const storage = await getStorage();
  const wasEnabled = storage.config.enabled;
  storage.config.enabled = !storage.config.enabled;

  logger.log('Was enabled:', wasEnabled);
  logger.log('Now enabled:', storage.config.enabled);

  await setStorage({ config: storage.config });
  await notifyAllTabs();

  logger.groupEnd();
  return { success: true, enabled: storage.config.enabled };
}

/**
 * 处理检查白名单消息
 */
async function handleCheckWhitelist(url: string): Promise<{ matched: boolean; rule?: WhitelistRule }> {
  const storage = await getStorage();
  const result = checkWhitelist(url, storage.whitelist);
  logger.log('handleCheckWhitelist():', url, '→', result);
  return result;
}

/**
 * 处理获取预设列表消息
 */
async function handleGetPresets(): Promise<{ presets: Preset[]; currentPresetId: string | null }> {
  const storage = await getStorage();
  logger.log('handleGetPresets():', storage.presets.length, 'presets');
  return { presets: storage.presets, currentPresetId: storage.currentPresetId };
}

/**
 * 处理添加预设消息
 */
async function handleAddPreset(preset: Omit<Preset, 'id'>): Promise<{ success: boolean; preset?: Preset; presets?: Preset[]; error?: string }> {
  logger.log('handleAddPreset():', preset);

  const storage = await getStorage();

  // 验证预设数量
  if (storage.presets.length >= MAX_PRESETS) {
    return { success: false, error: `最多支持${MAX_PRESETS}个预设` };
  }

  // 验证名称长度
  if (preset.name.length > MAX_PRESET_NAME_LENGTH) {
    return { success: false, error: `预设名称最多${MAX_PRESET_NAME_LENGTH}个字符` };
  }

  // 验证名称重复
  if (isDuplicateName(storage.presets, preset.name)) {
    return { success: false, error: '预设名称已存在' };
  }

  const newPresets = addPreset(storage.presets, preset);
  await setStorage({ presets: newPresets });

  const newPreset = newPresets.find(p => p.name === preset.name);
  logger.log('Preset added:', newPreset);
  return { success: true, preset: newPreset, presets: newPresets };
}

/**
 * 处理更新预设消息
 */
async function handleUpdatePreset(id: string, updates: Partial<Preset>): Promise<{ success: boolean; error?: string }> {
  logger.log('handleUpdatePreset():', id, updates);

  const storage = await getStorage();

  // 验证名称
  if (updates.name && isDuplicateName(storage.presets, updates.name, id)) {
    return { success: false, error: '预设名称已存在' };
  }

  const newPresets = updatePreset(storage.presets, id, updates);
  await setStorage({ presets: newPresets });
  return { success: true };
}

/**
 * 处理删除预设消息
 */
async function handleDeletePreset(id: string): Promise<{ success: boolean; error?: string }> {
  logger.log('handleDeletePreset():', id);

  const storage = await getStorage();

  // 不允许删除最后一个预设
  if (storage.presets.length <= 1) {
    return { success: false, error: '至少需要保留一个预设' };
  }

  // 如果删除的是当前预设或默认预设，需要重新设置
  const presetToDelete = storage.presets.find(p => p.id === id);
  if (!presetToDelete) {
    return { success: false, error: '预设不存在' };
  }

  let newPresets = deletePreset(storage.presets, id);
  let newCurrentPresetId = storage.currentPresetId;

  // 如果删除的是当前预设，切换到默认预设
  if (storage.currentPresetId === id) {
    const defaultPreset = newPresets.find(p => p.isDefault);
    if (defaultPreset) {
      newCurrentPresetId = defaultPreset.id;
    } else {
      newCurrentPresetId = newPresets[0].id;
    }
  }

  // 如果删除的是默认预设，设置第一个预设为默认
  if (presetToDelete.isDefault) {
    newPresets = setDefaultPreset(newPresets, newPresets[0].id);
  }

  await setStorage({ presets: newPresets, currentPresetId: newCurrentPresetId });
  return { success: true };
}

/**
 * 处理设置默认预设消息
 */
async function handleSetDefaultPreset(id: string): Promise<{ success: boolean }> {
  logger.log('handleSetDefaultPreset():', id);

  const storage = await getStorage();
  const newPresets = setDefaultPreset(storage.presets, id);
  await setStorage({ presets: newPresets });
  return { success: true };
}

/**
 * 处理获取白名单消息
 */
async function handleGetWhitelist(): Promise<{ whitelist: WhitelistRule[] }> {
  const storage = await getStorage();
  logger.log('handleGetWhitelist():', storage.whitelist.length, 'rules');
  logger.log('Whitelist rules:', storage.whitelist);

  // 直接从 chrome.storage.local 验证
  const direct = await chrome.storage.local.get(STORAGE_KEYS.WHITELIST);
  logger.log('Direct storage read:', direct);

  return { whitelist: storage.whitelist };
}

/**
 * 处理添加白名单规则消息
 */
async function handleAddWhitelistRule(rule: Omit<WhitelistRule, 'id'>): Promise<{ success: boolean; rule?: WhitelistRule }> {
  logger.group('handleAddWhitelistRule()');
  logger.log('Input rule:', rule);

  const storage = await getStorage();
  logger.log('Current whitelist:', storage.whitelist);

  const newRule: WhitelistRule = {
    ...rule,
    id: `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`,
  };

  const newWhitelist = [...storage.whitelist, newRule];
  logger.log('New whitelist:', newWhitelist);

  // 直接使用 chrome.storage.local.set 保存
  await chrome.storage.local.set({ [STORAGE_KEYS.WHITELIST]: newWhitelist });

  // 验证保存是否成功 - 等待一下再读取
  await new Promise(resolve => setTimeout(resolve, 50));
  const verify = await chrome.storage.local.get(STORAGE_KEYS.WHITELIST);
  logger.log('Verified storage:', verify);
  logger.log('Verified whitelist length:', verify[STORAGE_KEYS.WHITELIST]?.length);

  // 通知所有标签页（考虑白名单）
  await notifyAllTabs();

  logger.groupEnd();
  return { success: true, rule: newRule };
}

/**
 * 处理删除白名单规则消息
 */
async function handleDeleteWhitelistRule(id: string): Promise<{ success: boolean }> {
  logger.log('handleDeleteWhitelistRule():', id);

  const storage = await getStorage();
  const newWhitelist = storage.whitelist.filter(rule => rule.id !== id);
  await setStorage({ whitelist: newWhitelist });

  // 通知所有标签页（考虑白名单）
  await notifyAllTabs();

  return { success: true };
}

/**
 * 消息路由器
 */
async function handleMessage(message: BackgroundMessage, sender: chrome.runtime.MessageSender): Promise<any> {
  logger.group(`handleMessage(): ${message.type}`);
  logger.log('Message:', message);
  logger.log('Sender:', sender);

  let result;
  switch (message.type) {
    case MESSAGE_TYPES.GET_CONFIG:
      result = await handleGetConfig(message.url);
      break;

    case MESSAGE_TYPES.UPDATE_CONFIG:
      result = await handleUpdateConfig(message.config);
      break;

    case MESSAGE_TYPES.TOGGLE_OVERLAY:
      result = await handleToggleOverlay();
      break;

    case MESSAGE_TYPES.CHECK_WHITELIST:
      result = await handleCheckWhitelist(message.url);
      break;

    case MESSAGE_TYPES.GET_PRESETS:
      result = await handleGetPresets();
      break;

    case MESSAGE_TYPES.ADD_PRESET:
      result = await handleAddPreset(message.preset);
      break;

    case MESSAGE_TYPES.UPDATE_PRESET:
      result = await handleUpdatePreset(message.id, message.preset);
      break;

    case MESSAGE_TYPES.DELETE_PRESET:
      result = await handleDeletePreset(message.id);
      break;

    case MESSAGE_TYPES.SET_DEFAULT_PRESET:
      result = await handleSetDefaultPreset(message.id);
      break;

    case MESSAGE_TYPES.GET_WHITELIST:
      result = await handleGetWhitelist();
      break;

    case MESSAGE_TYPES.ADD_WHITELIST_RULE:
      result = await handleAddWhitelistRule(message.rule);
      break;

    case MESSAGE_TYPES.DELETE_WHITELIST_RULE:
      result = await handleDeleteWhitelistRule(message.id);
      break;

    default:
      logger.error('Unknown message type:', (message as any).type);
      result = { success: false, error: 'Unknown message type' };
  }

  logger.log('Result:', result);
  logger.groupEnd();
  return result;
}

// 初始化时设置默认配置（如果不存在）
chrome.runtime.onInstalled.addListener(async () => {
  logger.group('=== Extension Installed ===');

  const storage = await getStorage();
  logger.log('Current storage:', storage);

  // 如果没有预设，初始化默认预设
  if (!storage.presets || storage.presets.length === 0) {
    logger.log('Initializing default presets');
    await setStorage({ presets: getDefaultPresets() });
  }

  // 如果没有配置，初始化默认配置
  if (!storage.config) {
    logger.log('Initializing default config');
    await setStorage({ config: DEFAULT_OVERLAY_CONFIG });
  }

  // 确保白名单存在（可能是 undefined）
  if (!storage.whitelist) {
    logger.log('Initializing empty whitelist');
    await setStorage({ whitelist: [] });
  }

  // 验证所有数据
  const verify = await chrome.storage.local.get([
    STORAGE_KEYS.CONFIG,
    STORAGE_KEYS.WHITELIST,
    STORAGE_KEYS.PRESETS,
    STORAGE_KEYS.CURRENT_PRESET_ID,
  ]);
  logger.log('Final storage state:', verify);

  logger.groupEnd();
});

// 监听消息
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  logger.log('Received message from:', sender);
  handleMessage(message, sender).then(sendResponse).catch((error) => {
    logger.error('Message handling error:', error);
    sendResponse({ success: false, error: error.message });
  });
  return true; // 保持消息通道开放
});

// 监听标签页更新，检查是否需要应用蒙版
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url) {
    logger.log(`Tab ${tabId} updated: ${tab.url}`);

    const shouldApply = await shouldApplyOverlay(tabId);
    logger.log(`Tab ${tabId} should apply overlay:`, shouldApply);

    // 如果需要应用蒙版，发送消息到 content script
    if (shouldApply) {
      try {
        const storage = await getStorage();
        await chrome.tabs.sendMessage(tabId, {
          type: 'UPDATE_CONFIG',
          config: storage.config,
        });
        logger.log(`Sent config to tab ${tabId}`);
      } catch (e) {
        logger.log(`Failed to send config to tab ${tabId}:`, e);
      }
    }
  }
});

logger.log('Background service worker loaded');
