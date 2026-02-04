/**
 * Tab Memory Saver - Options Page Script
 * Handles the settings/configuration page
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

// =============================================================================
// DOM ELEMENTS
// =============================================================================

const elements = {
  modeGroup: document.getElementById('mode-group'),
  threshold: document.getElementById('threshold'),
  whitelist: document.getElementById('whitelist'),
  excludePinned: document.getElementById('exclude-pinned'),
  showNotifications: document.getElementById('show-notifications'),
  saveBtn: document.getElementById('save-btn'),
  resetBtn: document.getElementById('reset-btn'),
  toast: document.getElementById('toast')
};

// =============================================================================
// INITIALIZATION
// =============================================================================

document.addEventListener('DOMContentLoaded', loadSettings);

// =============================================================================
// SETTINGS MANAGEMENT
// =============================================================================

async function loadSettings() {
  try {
    const { settings = DEFAULT_SETTINGS } = await chrome.storage.sync.get('settings');
    applySettingsToUI(settings);
  } catch {
    applySettingsToUI(DEFAULT_SETTINGS);
  }
}

function applySettingsToUI(settings) {
  // Set mode
  const modeOptions = elements.modeGroup.querySelectorAll('.radio-option');
  modeOptions.forEach(option => {
    const value = option.dataset.value;
    const radio = option.querySelector('input[type="radio"]');
    const isSelected = value === settings.mode;
    
    option.classList.toggle('selected', isSelected);
    radio.checked = isSelected;
  });
  
  // Set threshold
  elements.threshold.value = settings.inactivityThreshold.toString();
  
  // Set whitelist
  elements.whitelist.value = (settings.whitelist || []).join('\n');
  
  // Set checkboxes
  elements.excludePinned.checked = settings.excludePinned !== false;
  elements.showNotifications.checked = settings.showNotifications !== false;
}

function getSettingsFromUI() {
  const selectedMode = elements.modeGroup.querySelector('.radio-option.selected');
  const whitelistText = elements.whitelist.value.trim();
  
  return {
    mode: selectedMode?.dataset.value || 'suspend',
    inactivityThreshold: parseInt(elements.threshold.value, 10) || 30,
    whitelist: whitelistText ? whitelistText.split('\n').map(line => line.trim()).filter(Boolean) : [],
    excludePinned: elements.excludePinned.checked,
    showNotifications: elements.showNotifications.checked
  };
}

async function saveSettings() {
  const settings = getSettingsFromUI();
  
  try {
    await chrome.storage.sync.set({ settings });
    showToast('Settings saved!');
  } catch {
    showToast('Failed to save settings');
  }
}

async function resetSettings() {
  try {
    await chrome.storage.sync.set({ settings: DEFAULT_SETTINGS });
    applySettingsToUI(DEFAULT_SETTINGS);
    showToast('Settings reset to defaults');
  } catch {
    showToast('Failed to reset settings');
  }
}

// =============================================================================
// UI HELPERS
// =============================================================================

function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.add('show');
  
  setTimeout(() => {
    elements.toast.classList.remove('show');
  }, 2500);
}

// =============================================================================
// EVENT LISTENERS
// =============================================================================

elements.modeGroup.addEventListener('click', (e) => {
  const option = e.target.closest('.radio-option');
  if (!option) return;
  
  // Update visual state
  elements.modeGroup.querySelectorAll('.radio-option').forEach(opt => {
    opt.classList.remove('selected');
    opt.querySelector('input[type="radio"]').checked = false;
  });
  
  option.classList.add('selected');
  option.querySelector('input[type="radio"]').checked = true;
});

elements.saveBtn.addEventListener('click', saveSettings);
elements.resetBtn.addEventListener('click', resetSettings);
