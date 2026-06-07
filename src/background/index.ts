import { AppSettings } from '../shared/types';
chrome.runtime.onInstalled.addListener(() => {
  chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });
  const defaultSettings: AppSettings = { connections: [], widgetHiddenIds: [], theme: 'dark' };
  chrome.storage.local.set({ settings: defaultSettings });
});