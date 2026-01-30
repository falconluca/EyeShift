/**
 * 日本語翻訳
 */
import type { Translations } from "./zh-CN";

export const ja: Translations = {
  // ステータス
  status: {
    enabled: "有効",
    disabled: "無効",
    whitelisted: "ホワイトリスト",
  },

  // メインボタン
  toggleButton: {
    enable: "アイケア保護を有効にする",
    disable: "アイケア保護を無効にする",
    whitelisted: "このサイトはホワイトリストに含まれています",
  },

  // タブ
  tabs: {
    general: "一般",
    advanced: "詳細",
    whitelist: "ホワイトリスト",
  },

  // 一般設定
  general: {
    color: "カラー",
    colors: {
      warm: "ウォーム",
      gray: "グレー",
      sepia: "セピア",
    },
    opacity: "不透明度",
    presets: "プリセット",
    addPreset: "新規プリセット",
    addPresetTitle: "新規プリセット",
    presetNamePlaceholder: "プリセット名を入力",
    presetNameHint: "プリセット名",
    save: "保存",
    cancel: "キャンセル",
    maxPresetsReached: "最大{max}個のプリセットまでです",
    presetSaved: "プリセットを保存しました",
    presetDeleted: "プリセットを削除しました",
    defaultPresetCannotDelete: "デフォルトプリセットは削除できません",
    applyPresetFailed: "プリセットの適用に失敗しました",
    // デフォルトプリセット名
    defaultPresets: {
      "default-warm": "ウォームモード",
      "default-gray": "グレーモード",
      "default-sepia": "セピアモード",
    },
  },

  // 詳細設定
  advanced: {
    animationType: "アニメーション",
    animations: {
      expand: "拡大・縮小",
      fade: "フェード",
      "slide-vertical": "上下スライド",
      "slide-horizontal": "左右スライド",
      "rotate-scale": "回転・拡大",
      ripple: "波紋",
    },
    animationDuration: "時間",
  },

  // ホワイトリスト
  whitelist: {
    title: "ホワイトリスト",
    addRule: "ホワイトリストに追加",
    addRuleTitle: "ホワイトリストに追加",
    patternPlaceholder: "*.example.com",
    wildcardHint: "ワイルドカードの使い方",
    wildcardDescription:
      '{code1} — すべてのサブドメイン＆パスに一致<br>{code2} — すべてのパスに一致（マルチレベル）<br>** — / を含む任意の文字に一致<br>? — 単一文字に一致',
    add: "追加",
    emptyState: "ホワイトリストがありません",
    emptyStateHint: "上のボタンをクリックしてルールを追加",
    ruleAdded: "ルールを追加しました",
    ruleDeleted: "ルールを削除しました",
    addFailed: "追加に失敗しました",
    deleteFailed: "削除に失敗しました",
  },

  // 確認ダイアログ
  dialog: {
    confirmTitle: "確認",
    confirmMessage: "この操作を実行しますか？",
    deletePresetTitle: "プリセットの削除",
    deletePresetMessage: "このプリセットを削除しますか？",
    deleteRuleTitle: "ルールの削除",
    deleteRuleMessage: "このホワイトリストルールを削除しますか？",
    confirm: "確認",
    cancel: "キャンセル",
  },

  // トーストメッセージ
  toast: {
    refreshRequired: "ページを更新してやり直してください",
    updateFailed: "更新に失敗しました",
    enterPresetName: "プリセット名を入力してください",
    presetNameTooLong: "プリセット名は{max}文字以下にしてください",
    enterRule: "ルールを入力してください",
    saveFailed: "保存に失敗しました",
  },

  // バージョン
  version: "v{version}",

  // 言語セレクター
  language: {
    select: "言語を選択",
    options: {
      "zh-CN": "简体中文",
      "en": "English",
      "ja": "日本語",
    },
  },
};
