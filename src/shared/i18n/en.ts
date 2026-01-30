/**
 * English translations
 */
import type { Translations } from "./zh-CN";

export const en: Translations = {
  // Status
  status: {
    enabled: "Enabled",
    disabled: "Disabled",
    whitelisted: "Whitelisted",
  },

  // Main button
  toggleButton: {
    enable: "Enable Eye Protection",
    disable: "Disable Eye Protection",
    whitelisted: "Current site is whitelisted",
  },

  // Tabs
  tabs: {
    general: "General",
    advanced: "Advanced",
    whitelist: "Whitelist",
  },

  // General settings
  general: {
    color: "Color",
    colors: {
      warm: "Warm",
      gray: "Gray",
      sepia: "Sepia",
    },
    opacity: "Opacity",
    presets: "Presets",
    addPreset: "New Preset",
    addPresetTitle: "New Preset",
    presetNamePlaceholder: "Enter preset name",
    presetNameHint: "Preset name",
    save: "Save",
    cancel: "Cancel",
    maxPresetsReached: "Maximum {max} presets allowed",
    presetSaved: "Preset saved",
    presetDeleted: "Preset deleted",
    defaultPresetCannotDelete: "Default preset cannot be deleted",
    applyPresetFailed: "Failed to apply preset",
    // Default preset names
    defaultPresets: {
      "default-warm": "Warm Mode",
      "default-gray": "Gray Mode",
      "default-sepia": "Sepia Mode",
    },
  },

  // Advanced settings
  advanced: {
    animationType: "Animation",
    animations: {
      expand: "Expand",
      fade: "Fade",
      "slide-vertical": "Vertical Slide",
      "slide-horizontal": "Horizontal Slide",
      "rotate-scale": "Rotate Scale",
      ripple: "Ripple",
    },
    animationDuration: "Duration",
  },

  // Whitelist
  whitelist: {
    title: "Whitelist Rules",
    addRule: "Add Whitelist Rule",
    addRuleTitle: "Add Whitelist Rule",
    patternPlaceholder: "*.example.com",
    wildcardHint: "Wildcard Help",
    wildcardDescription:
      '{code1} — Match all subdomains & paths<br>{code2} — Match all paths (multi-level)<br>** — Match any chars including /<br>? — Match single char',
    add: "Add",
    emptyState: "No whitelist rules",
    emptyStateHint: "Click the button above to add a rule",
    ruleAdded: "Rule added",
    ruleDeleted: "Rule deleted",
    addFailed: "Failed to add",
    deleteFailed: "Failed to delete",
  },

  // Dialog
  dialog: {
    confirmTitle: "Confirm Action",
    confirmMessage: "Are you sure you want to proceed?",
    deletePresetTitle: "Delete Preset",
    deletePresetMessage: "Are you sure you want to delete this preset?",
    deleteRuleTitle: "Delete Rule",
    deleteRuleMessage: "Are you sure you want to delete this whitelist rule?",
    confirm: "Confirm",
    cancel: "Cancel",
  },

  // Toast messages
  toast: {
    refreshRequired: "Please refresh the page and try again",
    updateFailed: "Update failed",
    enterPresetName: "Please enter a preset name",
    presetNameTooLong: "Preset name must be {max} characters or less",
    enterRule: "Please enter a rule",
    saveFailed: "Save failed",
  },

  // Version
  version: "v{version}",

  // Language selector
  language: {
    select: "Select Language",
    options: {
      "zh-CN": "简体中文",
      "en": "English",
      "ja": "日本語",
    },
  },
};
