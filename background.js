/**
 * Tab Memory Saver - Background Service Worker
 * Automatically manages inactive browser tabs to save memory
 * 
 * @author Tab Memory Saver
 * @version 1.0.0
 */

'use strict';

// =============================================================================
// CONFIGURATION
// =============================================================================

const DEFAULT_SETTINGS = {
  mode: 'suspend',
  inactivityThreshold: 30,
  whitelist: [],
  excludePinned: true,
  showNotifications: true
};

const STORAGE_KEYS = {
  SETTINGS: 'settings',
  TAB_ACTIVITY: 'tabActivity',
  CLOSED_TABS: 'deletedTabs' // Keep original key for backwards compatibility
};

const MAX_CLOSED_TABS = 50;
const CHECK_INTERVAL_MINUTES = 2;

// Track tabs being closed by the extension (to avoid double-processing)
const tabsBeingClosedByExtension = new Set();

// =============================================================================
// INITIALIZATION
// =============================================================================

chrome.runtime.onInstalled.addListener(async () => {
  await initializeExtension();
});

chrome.runtime.onStartup.addListener(async () => {
  await initializeExtension();
});

async function initializeExtension() {
  // Set default settings if not exists
  const { [STORAGE_KEYS.SETTINGS]: existingSettings } = await chrome.storage.sync.get(STORAGE_KEYS.SETTINGS);
  if (!existingSettings) {
    await chrome.storage.sync.set({ [STORAGE_KEYS.SETTINGS]: DEFAULT_SETTINGS });
  }
  
  // Initialize tab activity tracking
  await initializeTabActivity();
  
  // Set up periodic alarm for checking inactive tabs
  const alarm = await chrome.alarms.get('checkInactiveTabs');
  if (!alarm) {
    chrome.alarms.create('checkInactiveTabs', { periodInMinutes: CHECK_INTERVAL_MINUTES });
  }
}

async function initializeTabActivity() {
  const tabs = await chrome.tabs.query({});
  const now = Date.now();
  const tabActivity = {};
  
  for (const tab of tabs) {
    tabActivity[tab.id] = {
      lastActiveTime: now,
      url: tab.url,
      title: tab.title,
      favIconUrl: tab.favIconUrl
    };
  }
  
  await chrome.storage.local.set({ [STORAGE_KEYS.TAB_ACTIVITY]: tabActivity });
}

// =============================================================================
// TAB EVENT LISTENERS
// =============================================================================

chrome.tabs.onActivated.addListener(async ({ tabId }) => {
  await updateTabActivity(tabId);
});

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete') {
    await updateTabActivity(tabId, tab);
  }
});

chrome.tabs.onCreated.addListener(async (tab) => {
  await updateTabActivity(tab.id, tab);
});

chrome.tabs.onRemoved.addListener((tabId) => {
  handleTabRemoved(tabId);
});

async function handleTabRemoved(tabId) {
  try {
    const { [STORAGE_KEYS.TAB_ACTIVITY]: tabActivity = {} } = await chrome.storage.local.get(STORAGE_KEYS.TAB_ACTIVITY);
    delete tabActivity[tabId];
    await chrome.storage.local.set({ [STORAGE_KEYS.TAB_ACTIVITY]: tabActivity });
    tabsBeingClosedByExtension.delete(tabId);
  } catch (error) {
    // Tab cleanup failed silently
  }
}

async function updateTabActivity(tabId, tabInfo = null) {
  try {
    if (!tabInfo) {
      try {
        tabInfo = await chrome.tabs.get(tabId);
      } catch {
        return; // Tab no longer exists
      }
    }
    
    const { [STORAGE_KEYS.TAB_ACTIVITY]: tabActivity = {} } = await chrome.storage.local.get(STORAGE_KEYS.TAB_ACTIVITY);
    
    tabActivity[tabId] = {
      lastActiveTime: Date.now(),
      url: tabInfo.url,
      title: tabInfo.title,
      favIconUrl: tabInfo.favIconUrl
    };
    
    await chrome.storage.local.set({ [STORAGE_KEYS.TAB_ACTIVITY]: tabActivity });
  } catch (error) {
    // Activity update failed silently
  }
}

// =============================================================================
// INACTIVE TAB PROCESSING
// =============================================================================

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === 'checkInactiveTabs') {
    await processInactiveTabs();
  }
});

async function processInactiveTabs() {
  const { [STORAGE_KEYS.SETTINGS]: settings = DEFAULT_SETTINGS } = await chrome.storage.sync.get(STORAGE_KEYS.SETTINGS);
  const { [STORAGE_KEYS.TAB_ACTIVITY]: tabActivity = {} } = await chrome.storage.local.get(STORAGE_KEYS.TAB_ACTIVITY);
  
  const tabs = await chrome.tabs.query({});
  const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const activeTabId = activeTab?.id;
  
  const now = Date.now();
  const thresholdMs = settings.inactivityThreshold * 60 * 1000;
  
  for (const tab of tabs) {
    if (tab.id === activeTabId) continue;
    if (shouldExcludeTab(tab, settings)) continue;
    if (tab.discarded) continue;
    
    const activity = tabActivity[tab.id];
    const lastActiveTime = activity?.lastActiveTime || now;
    const inactiveTime = now - lastActiveTime;
    
    if (inactiveTime >= thresholdMs) {
      if (settings.mode === 'delete') {
        await closeInactiveTab(tab, settings);
      } else {
        await suspendInactiveTab(tab);
      }
    }
  }
}

function shouldExcludeTab(tab, settings) {
  // Exclude pinned tabs if enabled
  if (settings.excludePinned && tab.pinned) return true;
  
  // Exclude browser internal pages
  const excludedProtocols = ['chrome://', 'chrome-extension://', 'edge://', 'about:', 'devtools://'];
  if (tab.url && excludedProtocols.some(protocol => tab.url.startsWith(protocol))) {
    return true;
  }
  
  // Exclude whitelisted domains
  if (settings.whitelist?.length > 0 && tab.url) {
    try {
      const tabDomain = new URL(tab.url).hostname.toLowerCase();
      for (const domain of settings.whitelist) {
        const whitelistedDomain = domain.trim().toLowerCase();
        if (whitelistedDomain && (tabDomain === whitelistedDomain || tabDomain.endsWith('.' + whitelistedDomain))) {
          return true;
        }
      }
    } catch {
      // Invalid URL, don't exclude
    }
  }
  
  return false;
}

// =============================================================================
// TAB ACTIONS
// =============================================================================

async function closeInactiveTab(tab, settings) {
  try {
    await saveTabForRecovery(tab);
    
    if (settings.showNotifications) {
      chrome.notifications.create({
        type: 'basic',
        iconUrl: 'icons/icon48.png',
        title: 'Tab Closed',
        message: `Closed inactive tab: ${tab.title || 'Untitled'}`,
        priority: 0
      });
    }
    
    tabsBeingClosedByExtension.add(tab.id);
    await chrome.tabs.remove(tab.id);
  } catch (error) {
    // Tab close failed silently
  }
}

async function suspendInactiveTab(tab) {
  try {
    await chrome.tabs.discard(tab.id);
  } catch (error) {
    // Tab suspend failed silently
  }
}

async function saveTabForRecovery(tab) {
  const { [STORAGE_KEYS.CLOSED_TABS]: closedTabs = [] } = await chrome.storage.local.get(STORAGE_KEYS.CLOSED_TABS);
  
  closedTabs.unshift({
    url: tab.url,
    title: tab.title,
    favIconUrl: tab.favIconUrl,
    closedAt: Date.now()
  });
  
  // Keep only the most recent tabs
  if (closedTabs.length > MAX_CLOSED_TABS) {
    closedTabs.length = MAX_CLOSED_TABS;
  }
  
  await chrome.storage.local.set({ [STORAGE_KEYS.CLOSED_TABS]: closedTabs });
}

// =============================================================================
// MANUAL ACTIONS (from popup)
// =============================================================================

async function manualSuspendTab(tabId) {
  try {
    await chrome.tabs.discard(tabId);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

async function manualCloseTab(tabId) {
  const numericTabId = parseInt(tabId, 10);
  
  if (isNaN(numericTabId)) {
    return { success: false, error: 'Invalid tab ID' };
  }
  
  try {
    const tab = await chrome.tabs.get(numericTabId);
    await saveTabForRecovery(tab);
    tabsBeingClosedByExtension.add(numericTabId);
    await chrome.tabs.remove(numericTabId);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

async function suspendAllTabs() {
  const { [STORAGE_KEYS.SETTINGS]: settings = DEFAULT_SETTINGS } = await chrome.storage.sync.get(STORAGE_KEYS.SETTINGS);
  const tabs = await chrome.tabs.query({});
  const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const activeTabId = activeTab?.id;
  
  let count = 0;
  
  for (const tab of tabs) {
    if (tab.id === activeTabId) continue;
    if (shouldExcludeTab(tab, settings)) continue;
    if (tab.discarded) continue;
    
    try {
      await chrome.tabs.discard(tab.id);
      count++;
    } catch {
      // Skip failed tabs
    }
  }
  
  return { count };
}

async function closeAllTabs() {
  const { [STORAGE_KEYS.SETTINGS]: settings = DEFAULT_SETTINGS } = await chrome.storage.sync.get(STORAGE_KEYS.SETTINGS);
  const tabs = await chrome.tabs.query({});
  const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const activeTabId = activeTab?.id;
  
  const { [STORAGE_KEYS.CLOSED_TABS]: closedTabs = [] } = await chrome.storage.local.get(STORAGE_KEYS.CLOSED_TABS);
  
  let count = 0;
  
  for (const tab of tabs) {
    if (tab.id === activeTabId) continue;
    if (shouldExcludeTab(tab, settings)) continue;
    
    try {
      closedTabs.unshift({
        url: tab.url,
        title: tab.title,
        favIconUrl: tab.favIconUrl,
        closedAt: Date.now()
      });
      
      tabsBeingClosedByExtension.add(tab.id);
      await chrome.tabs.remove(tab.id);
      count++;
    } catch {
      // Skip failed tabs
    }
  }
  
  if (closedTabs.length > MAX_CLOSED_TABS) {
    closedTabs.length = MAX_CLOSED_TABS;
  }
  
  await chrome.storage.local.set({ [STORAGE_KEYS.CLOSED_TABS]: closedTabs });
  
  return { count };
}

async function restoreTab(url, index) {
  await chrome.tabs.create({ url });
  
  const { [STORAGE_KEYS.CLOSED_TABS]: closedTabs = [] } = await chrome.storage.local.get(STORAGE_KEYS.CLOSED_TABS);
  
  if (index >= 0 && index < closedTabs.length) {
    closedTabs.splice(index, 1);
    await chrome.storage.local.set({ [STORAGE_KEYS.CLOSED_TABS]: closedTabs });
  }
}

async function getClosedTabs() {
  const { [STORAGE_KEYS.CLOSED_TABS]: closedTabs = [] } = await chrome.storage.local.get(STORAGE_KEYS.CLOSED_TABS);
  return closedTabs;
}

// =============================================================================
// MESSAGE HANDLING
// =============================================================================

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  handleMessage(request, sendResponse);
  return true; // Keep channel open for async response
});

async function handleMessage(request, sendResponse) {
  try {
    switch (request.action) {
      case 'getTabCount': {
        const tabs = await chrome.tabs.query({});
        sendResponse({ total: tabs.length });
        break;
      }
      
      case 'getClosedTabs': {
        const closedTabs = await getClosedTabs();
        sendResponse(closedTabs);
        break;
      }
      
      case 'restoreTab': {
        await restoreTab(request.url, request.index);
        sendResponse({ success: true });
        break;
      }
      
      case 'suspendTab': {
        const result = await manualSuspendTab(request.tabId);
        sendResponse(result);
        break;
      }
      
      case 'closeTab': {
        const result = await manualCloseTab(request.tabId);
        sendResponse(result);
        break;
      }
      
      case 'suspendAll': {
        const result = await suspendAllTabs();
        sendResponse(result);
        break;
      }
      
      case 'closeAll': {
        const result = await closeAllTabs();
        sendResponse(result);
        break;
      }
      
      default:
        sendResponse({ error: 'Unknown action' });
    }
  } catch (error) {
    sendResponse({ error: error.message });
  }
}
