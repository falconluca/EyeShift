/**
 * i18n 国际化模块
 */

import { zhCN } from "./zh-CN";
import { en } from "./en";
import { ja } from "./ja";
import type { Translations } from "./zh-CN";

/**
 * 支持的语言类型
 */
export type Language = "zh-CN" | "en" | "ja";

/**
 * 默认语言（中文）
 */
export const DEFAULT_LANGUAGE: Language = "zh-CN";

/**
 * 存储语言设置的 key
 */
const LANGUAGE_STORAGE_KEY = "eyeshift_language";

/**
 * 所有翻译
 */
const translations: Record<Language, Translations> = {
  "zh-CN": zhCN,
  en,
  ja,
};

/**
 * i18n 类
 */
export class I18n {
  private currentLanguage: Language;
  private listeners: Set<(lang: Language) => void> = new Set();

  constructor() {
    // 从 storage 读取语言设置，默认使用中文
    this.currentLanguage = this.loadLanguage();
  }

  /**
   * 从 storage 加载语言设置
   */
  private loadLanguage(): Language {
    try {
      const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY);
      if (stored && this.isValidLanguage(stored)) {
        return stored as Language;
      }
    } catch (e) {
      console.warn("[EyeShift][I18n] Failed to load language from storage:", e);
    }
    return DEFAULT_LANGUAGE;
  }

  /**
   * 保存语言设置到 storage
   */
  private saveLanguage(language: Language): void {
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    } catch (e) {
      console.warn("[EyeShift][I18n] Failed to save language to storage:", e);
    }
  }

  /**
   * 验证是否是有效的语言代码
   */
  private isValidLanguage(lang: string): lang is Language {
    return lang in translations;
  }

  /**
   * 获取当前语言
   */
  getLanguage(): Language {
    return this.currentLanguage;
  }

  /**
   * 设置语言
   */
  setLanguage(language: Language): void {
    if (!this.isValidLanguage(language)) {
      console.warn(`[EyeShift][I18n] Invalid language: ${language}`);
      return;
    }

    if (this.currentLanguage !== language) {
      this.currentLanguage = language;
      this.saveLanguage(language);
      this.notifyListeners();
    }
  }

  /**
   * 获取翻译文本
   * 支持嵌套路径，如 "status.enabled"
   */
  t(key: string, params?: Record<string, string | number>): string {
    const keys = key.split(".");
    let value: any = translations[this.currentLanguage];

    for (const k of keys) {
      if (value && typeof value === "object" && k in value) {
        value = value[k];
      } else {
        // 如果当前语言没有翻译，回退到中文
        value = translations[DEFAULT_LANGUAGE];
        for (const fallbackKey of keys) {
          if (value && typeof value === "object" && fallbackKey in value) {
            value = value[fallbackKey];
          } else {
            return key; // 找不到翻译，返回 key
          }
        }
        break;
      }
    }

    if (typeof value !== "string") {
      return key;
    }

    // 替换参数
    if (params) {
      return value.replace(/\{(\w+)\}/g, (_, match) => {
        return params[match]?.toString() || `{${match}}`;
      });
    }

    return value;
  }

  /**
   * 监听语言变化
   */
  onChange(callback: (lang: Language) => void): () => void {
    this.listeners.add(callback);
    return () => {
      this.listeners.delete(callback);
    };
  }

  /**
   * 通知所有监听器
   */
  private notifyListeners(): void {
    this.listeners.forEach((callback) => callback(this.currentLanguage));
  }

  /**
   * 获取所有支持的语言
   */
  getSupportedLanguages(): Language[] {
    return Object.keys(translations) as Language[];
  }
}

/**
 * 单例实例
 */
export const i18n = new I18n();

/**
 * 便捷函数：获取翻译文本
 */
export function t(key: string, params?: Record<string, string | number>): string {
  return i18n.t(key, params);
}

/**
 * 便捷函数：获取当前语言
 */
export function getLanguage(): Language {
  return i18n.getLanguage();
}

/**
 * 便捷函数：设置语言
 */
export function setLanguage(language: Language): void {
  i18n.setLanguage(language);
}
