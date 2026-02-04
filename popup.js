/**
 * Tab Memory Saver - Popup Script
 * Handles the extension popup UI and user interactions
 */

'use strict';

// =============================================================================
// DOM ELEMENTS
// =============================================================================

const elements = {
  totalTabs: document.getElementById('total-tabs'),
  modeIcon: document.getElementById('mode-icon'),
  modeTitle: document.getElementById('mode-title'),
  modeDesc: document.getElementById('mode-desc'),
  actionAllBtn: document.getElementById('suspend-all-btn'),
  actionCurrentBtn: document.getElementById('suspend-current-btn'),
  settingsLink: document.getElementById('open-settings'),
  recoverySection: document.getElementById('recovery-section'),
  recoveryList: document.getElementById('recovery-list'),
  recoveryCount: document.getElementById('recovery-count')
};

// Current mode state
let currentMode = 'suspend';

// =============================================================================
// INITIALIZATION
// =============================================================================

document.addEventListener('DOMContentLoaded', async () => {
  await loadAllData();
  setupEventListeners();
});

async function loadAllData() {
  await Promise.all([
    loadTabCount(),
    loadSettings(),
    loadClosedTabs()
  ]);
}

// =============================================================================
// DATA LOADING
// =============================================================================

async function loadTabCount() {
  try {
    const response = await chrome.runtime.sendMessage({ action: 'getTabCount' });
    elements.totalTabs.textContent = response?.total || 0;
  } catch {
    elements.totalTabs.textContent = '?';
  }
}

async function loadSettings() {
  try {
    const { settings = { mode: 'suspend' } } = await chrome.storage.sync.get('settings');
    currentMode = settings.mode;
    updateModeUI(settings.mode);
  } catch {
    updateModeUI('suspend');
  }
}

function updateModeUI(mode) {
  if (mode === 'delete') {
    elements.modeIcon.textContent = '✖️';
    elements.modeTitle.textContent = 'Close Mode';
    elements.modeDesc.textContent = 'Inactive tabs are closed';
    elements.actionAllBtn.innerHTML = '<span class="btn-icon">✖️</span> Close All Inactive Tabs';
    elements.actionCurrentBtn.innerHTML = '<span class="btn-icon">✖️</span> Close Current Tab';
  } else {
    elements.modeIcon.textContent = '💤';
    elements.modeTitle.textContent = 'Suspend Mode';
    elements.modeDesc.textContent = 'Inactive tabs are suspended';
    elements.actionAllBtn.innerHTML = '<span class="btn-icon">💤</span> Suspend All Inactive Tabs';
    elements.actionCurrentBtn.innerHTML = '<span class="btn-icon">⏸️</span> Suspend Current Tab';
  }
}

async function loadClosedTabs() {
  try {
    const closedTabs = await chrome.runtime.sendMessage({ action: 'getClosedTabs' });
    
    if (closedTabs?.length > 0) {
      elements.recoverySection.style.display = 'block';
      elements.recoveryCount.textContent = closedTabs.length;
      
      elements.recoveryList.innerHTML = closedTabs.slice(0, 10).map((tab, index) => `
        <div class="recovery-item" data-url="${escapeHtml(tab.url)}" data-index="${index}">
          <img class="recovery-favicon" src="${tab.favIconUrl || 'icons/icon16.png'}" onerror="this.src='icons/icon16.png'" alt="">
          <span class="recovery-title">${escapeHtml(tab.title || tab.url || 'Untitled')}</span>
          <span class="recovery-restore">Restore</span>
        </div>
      `).join('');
    } else {
      elements.recoverySection.style.display = 'none';
    }
  } catch {
    elements.recoverySection.style.display = 'none';
  }
}

// =============================================================================
// UTILITIES
// =============================================================================

function escapeHtml(text) {
  if (!text) return '';
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function setButtonState(button, icon, text, disabled = false) {
  button.innerHTML = `<span class="btn-icon">${icon}</span> ${text}`;
  button.disabled = disabled;
}

// =============================================================================
// EVENT LISTENERS
// =============================================================================

function setupEventListeners() {
  // Open settings
  elements.settingsLink.addEventListener('click', (e) => {
    e.preventDefault();
    chrome.runtime.openOptionsPage();
  });
  
  // Action all tabs
  elements.actionAllBtn.addEventListener('click', handleActionAll);
  
  // Action current tab
  elements.actionCurrentBtn.addEventListener('click', handleActionCurrent);
  
  // Recovery list
  elements.recoveryList.addEventListener('click', handleRecoveryClick);
}

async function handleActionAll() {
  elements.actionAllBtn.disabled = true;
  
  const isCloseMode = currentMode === 'delete';
  const action = isCloseMode ? 'closeAll' : 'suspendAll';
  const actionText = isCloseMode ? 'Closing' : 'Suspending';
  const doneText = isCloseMode ? 'Closed' : 'Suspended';
  const icon = isCloseMode ? '✖️' : '💤';
  const buttonText = isCloseMode ? 'Close All Inactive Tabs' : 'Suspend All Inactive Tabs';
  
  setButtonState(elements.actionAllBtn, '⏳', `${actionText}...`, true);
  
  try {
    const response = await chrome.runtime.sendMessage({ action });
    setButtonState(elements.actionAllBtn, '✓', `${doneText} ${response?.count || 0} tabs`, true);
    
    setTimeout(async () => {
      setButtonState(elements.actionAllBtn, icon, buttonText, false);
      await loadAllData();
    }, 1500);
  } catch {
    setButtonState(elements.actionAllBtn, '⚠️', 'Error occurred', true);
    setTimeout(() => {
      setButtonState(elements.actionAllBtn, icon, buttonText, false);
    }, 1500);
  }
}

async function handleActionCurrent() {
  // Get active tab (excluding extension pages)
  const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
  const tab = tabs.find(t => t.url && !t.url.startsWith('chrome://') && !t.url.startsWith('chrome-extension://'));
  
  const isCloseMode = currentMode === 'delete';
  const icon = isCloseMode ? '✖️' : '⏸️';
  const buttonText = isCloseMode ? 'Close Current Tab' : 'Suspend Current Tab';
  const actionText = isCloseMode ? 'close' : 'suspend';
  
  if (!tab) {
    setButtonState(elements.actionCurrentBtn, '⚠️', `Cannot ${actionText} this tab`);
    setTimeout(() => {
      setButtonState(elements.actionCurrentBtn, icon, buttonText);
    }, 1500);
    return;
  }
  
  const action = isCloseMode ? 'closeTab' : 'suspendTab';
  const processingText = isCloseMode ? 'Closing...' : 'Suspending...';
  const doneText = isCloseMode ? 'Closed!' : 'Suspended!';
  
  setButtonState(elements.actionCurrentBtn, '⏳', processingText);
  
  try {
    const response = await chrome.runtime.sendMessage({ action, tabId: tab.id });
    
    if (response?.success) {
      setButtonState(elements.actionCurrentBtn, '✓', doneText);
    } else {
      setButtonState(elements.actionCurrentBtn, '⚠️', `Failed to ${actionText}`);
      setTimeout(() => {
        setButtonState(elements.actionCurrentBtn, icon, buttonText);
      }, 2000);
    }
  } catch {
    // Message port closed - tab was likely closed successfully
  }
}

async function handleRecoveryClick(e) {
  const item = e.target.closest('.recovery-item');
  if (!item) return;
  
  const url = item.dataset.url;
  const index = parseInt(item.dataset.index, 10);
  
  try {
    await chrome.runtime.sendMessage({ action: 'restoreTab', url, index });
    await loadClosedTabs();
    await loadTabCount();
  } catch {
    // Restore failed silently
  }
}
