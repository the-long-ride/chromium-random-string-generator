// ===== CONSTANTS =====
const ELEMENT_IDS = {
  ENABLE_LIVE_POPUP: 'enableLivePopup',
  AUTO_FILL_RANDOM_STRING: 'autoFillRandomString',
  SHOW_LOCATOR_RETRIEVER: 'showLocatorRetriever',
  SHOW_REGEX_PATTERNS: 'showRegexPatterns',
  DEFAULT_CHAR_COUNT: 'defaultCharCount',
  DEFAULT_TEMPLATE: 'defaultStringTemplate',
  TOAST: 'toast',
  TOAST_MESSAGE: 'toastMessage',
  PATTERNS_GRID: 'patternsGrid',
  PATTERN_ACTIONS: 'patternActions',
  ADD_PATTERN_BTN: 'addPatternBtn',
  SAVE_PATTERNS_BTN: 'savePatternsBtn',
  CANCEL_PATTERNS_BTN: 'cancelPatternsBtn',
  THEME_TOGGLE: 'themeToggle'
  ,COPY_SETTINGS_BTN: 'copySettingsBtn'
};

const CLASS_NAMES = {
  SUCCESS: 'success',
  ERROR: 'error',
  SHOW: 'show',
  HIDE: 'hide',
  VISIBLE: 'visible',
  PATTERN_ROW: 'pattern-row',
  BTN_DELETE: 'btn-delete',
  TRASH_ICON: 'trash-icon',
  EMPTY_STATE: 'empty-state'
};

const STORAGE_KEYS = {
  SETTINGS: 'settings',
  THEME: 'theme',
  REGEX_PATTERNS: 'regexPatterns'
};

const TIMING = {
  TOAST_SHOW_DELAY: 10,
  TOAST_DURATION: 3000,
  TOAST_HIDE_DELAY: 400
};

const LIMITS = {
  MIN_STRING_LENGTH: 1,
  MAX_STRING_LENGTH: 99999,
  DEFAULT_CHAR_COUNT: 50
};

const THEMES = {
  LIGHT: 'light',
  DARK: 'dark'
};

const DEFAULT_SETTINGS = {
  enableLivePopup: true,
  autoFillRandomString: false,
  showLocatorRetriever: false,
  showRegexPatterns: true,
  defaultCharCount: LIMITS.DEFAULT_CHAR_COUNT,
  defaultStringTemplate: 'alphanumeric'
};

const MESSAGES = {
  SETTINGS_SAVED: 'Settings saved successfully',
  PATTERNS_SAVED: 'Patterns saved successfully',
  CHANGES_CANCELLED: 'Changes cancelled',
  THEME_CHANGE_FAILED: 'Failed to change theme',
  SETTINGS_LOAD_FAILED: 'Failed to load settings',
  PATTERNS_LOAD_FAILED: 'Failed to load patterns',
  PATTERN_ADD_FAILED: 'Failed to add pattern',
  PATTERN_SAVE_FAILED: 'Failed to save patterns',
  CANCEL_FAILED: 'Failed to cancel changes',
  SETTINGS_SAVE_FAILED: 'Failed to save settings',
  DUPLICATE_PATTERN_NAMES: 'Failure: Each pattern must have a unique name',
  INCOMPLETE_PATTERN: 'Failure: All fields must be filled'
};

// ===== STATE =====
let tempPatterns = [];
let hasUnsavedChanges = false;

// ===== UTILITY FUNCTIONS =====

/**
 * Get element by ID
 */
function getEl(id) {
  return document.getElementById(id);
}

/**
 * Constrain number within range
 */
function constrainNumber(value, min = LIMITS.MIN_STRING_LENGTH, max = LIMITS.MAX_STRING_LENGTH) {
  const num = parseInt(value);
  if (isNaN(num) || num < min) return min;
  if (num > max) return max;
  return num;
}

// ===== TOAST FUNCTIONS =====

/**
 * Show toast notification
 */
function showToast(message, type = CLASS_NAMES.SUCCESS) {
  const toast = getEl(ELEMENT_IDS.TOAST);
  const toastMessage = getEl(ELEMENT_IDS.TOAST_MESSAGE);
  
  // Reset classes
  toast.classList.remove(CLASS_NAMES.SUCCESS, CLASS_NAMES.ERROR, CLASS_NAMES.SHOW, CLASS_NAMES.HIDE);
  
  // Set message and type
  toastMessage.textContent = message;
  toast.classList.add(type);
  
  // Show toast
  setTimeout(() => toast.classList.add(CLASS_NAMES.SHOW), TIMING.TOAST_SHOW_DELAY);
  
  // Hide toast after duration
  setTimeout(() => {
    toast.classList.remove(CLASS_NAMES.SHOW);
    toast.classList.add(CLASS_NAMES.HIDE);
    
    setTimeout(() => {
      toast.classList.remove(CLASS_NAMES.HIDE);
    }, TIMING.TOAST_HIDE_DELAY);
  }, TIMING.TOAST_DURATION);
}

// ===== SETTINGS FUNCTIONS =====
// Note: updateAutoFillToggle() is now in utils/toggle-helpers.js

async function loadSettings() {
  try {
    const result = await chrome.storage.local.get([STORAGE_KEYS.SETTINGS, STORAGE_KEYS.THEME]);
    const settings = result[STORAGE_KEYS.SETTINGS] || DEFAULT_SETTINGS;

    getEl(ELEMENT_IDS.ENABLE_LIVE_POPUP).checked = settings.enableLivePopup;
    getEl(ELEMENT_IDS.AUTO_FILL_RANDOM_STRING).checked = settings.autoFillRandomString || false;
    getEl(ELEMENT_IDS.SHOW_LOCATOR_RETRIEVER).checked = settings.showLocatorRetriever || false;
    getEl(ELEMENT_IDS.SHOW_REGEX_PATTERNS).checked = settings.showRegexPatterns !== undefined ? settings.showRegexPatterns : true;
    getEl(ELEMENT_IDS.DEFAULT_CHAR_COUNT).value = settings.defaultCharCount;
    getEl(ELEMENT_IDS.DEFAULT_TEMPLATE).value = settings.defaultStringTemplate;
    
    // Update auto-fill toggle state
    updateAutoFillToggle();
    
    // Apply saved theme
    const theme = result[STORAGE_KEYS.THEME] || THEMES.LIGHT;
    document.documentElement.setAttribute('data-theme', theme);
  } catch (error) {
    console.error('Error loading settings:', error);
    showToast(MESSAGES.SETTINGS_LOAD_FAILED, CLASS_NAMES.ERROR);
  }
}

/**
 * Save settings to storage
 */
async function saveSettings() {
  try {
    const charCountInput = getEl(ELEMENT_IDS.DEFAULT_CHAR_COUNT);
    const charCount = constrainNumber(charCountInput.value);
    charCountInput.value = charCount;
    
    const settings = {
      enableLivePopup: getEl(ELEMENT_IDS.ENABLE_LIVE_POPUP).checked,
      autoFillRandomString: getEl(ELEMENT_IDS.AUTO_FILL_RANDOM_STRING).checked,
      showLocatorRetriever: getEl(ELEMENT_IDS.SHOW_LOCATOR_RETRIEVER).checked,
      showRegexPatterns: getEl(ELEMENT_IDS.SHOW_REGEX_PATTERNS).checked,
      defaultCharCount: charCount,
      defaultStringTemplate: getEl(ELEMENT_IDS.DEFAULT_TEMPLATE).value
    };

    await chrome.storage.local.set({ [STORAGE_KEYS.SETTINGS]: settings });
    chrome.runtime.sendMessage({ action: 'updateBrowserAction' });
    
    showToast(MESSAGES.SETTINGS_SAVED, CLASS_NAMES.SUCCESS);
  } catch (error) {
    console.error('Error saving settings:', error);
    showToast(MESSAGES.SETTINGS_SAVE_FAILED, CLASS_NAMES.ERROR);
  }
}

/**
 * Copy current settings (length and charset) to clipboard
 */
async function copySettingsToClipboard() {
  try {
    const charCount = getEl(ELEMENT_IDS.DEFAULT_CHAR_COUNT).value;
    const template = getEl(ELEMENT_IDS.DEFAULT_TEMPLATE).value;
    
    const text = generateRandomString(charCount, template);
    await navigator.clipboard.writeText(text);
    showToast('Generated string is copied to clipboard', CLASS_NAMES.SUCCESS);
  } catch (error) {
    console.error('Error copying settings to clipboard:', error);
    showToast('Failed to copy settings', CLASS_NAMES.ERROR);
  }
}

// ===== PATTERN FUNCTIONS =====

/**
 * Update action buttons visibility
 */
function updateActionButtons() {
  const actions = getEl(ELEMENT_IDS.PATTERN_ACTIONS);
  actions.classList.toggle(CLASS_NAMES.VISIBLE, hasUnsavedChanges);
}

/**
 * Create pattern row element
 */
function createPatternRow(pattern, index) {
  const row = document.createElement('div');
  row.className = CLASS_NAMES.PATTERN_ROW;
  row.dataset.index = index;
  row.title = pattern.name || 'Unnamed pattern';
  
  // Name input
  const nameInput = document.createElement('input');
  nameInput.type = 'text';
  nameInput.placeholder = 'Name';
  nameInput.value = pattern.name || '';
  nameInput.addEventListener('input', (e) => {
    tempPatterns[index].name = e.target.value;
    hasUnsavedChanges = true;
    updateActionButtons();
  });
  
  // Regex input
  const regexInput = document.createElement('input');
  regexInput.type = 'text';
  regexInput.placeholder = 'Regex pattern';
  regexInput.value = pattern.regex || '';
  regexInput.addEventListener('input', (e) => {
    tempPatterns[index].regex = e.target.value;
    hasUnsavedChanges = true;
    updateActionButtons();
  });
  
  // Delete button
  const deleteBtn = document.createElement('button');
  deleteBtn.className = CLASS_NAMES.BTN_DELETE;
  deleteBtn.innerHTML = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 110.61 122.88" class="${CLASS_NAMES.TRASH_ICON}">
      <path d="M39.27,58.64a4.74,4.74,0,1,1,9.47,0V93.72a4.74,4.74,0,1,1-9.47,0V58.64Zm63.6-19.86L98,103a22.29,22.29,0,0,1-6.33,14.1,19.41,19.41,0,0,1-13.88,5.78h-45a19.4,19.4,0,0,1-13.86-5.78l0,0A22.31,22.31,0,0,1,12.59,103L7.74,38.78H0V25c0-3.32,1.63-4.58,4.84-4.58H27.58V10.79A10.82,10.82,0,0,1,38.37,0H72.24A10.82,10.82,0,0,1,83,10.79v9.62h23.35a6.19,6.19,0,0,1,1,.06A3.86,3.86,0,0,1,110.59,24c0,.2,0,.38,0,.57V38.78Zm-9.5.17H17.24L22,102.3a12.82,12.82,0,0,0,3.57,8.1l0,0a10,10,0,0,0,7.19,3h45a10.06,10.06,0,0,0,7.19-3,12.8,12.8,0,0,0,3.59-8.1L93.37,39ZM71,20.41V12.05H39.64v8.36ZM61.87,58.64a4.74,4.74,0,1,1,9.47,0V93.72a4.74,4.74,0,1,1-9.47,0V58.64Z"/>
    </svg>
  `;
  deleteBtn.title = 'Delete pattern';
  deleteBtn.addEventListener('click', () => {
    tempPatterns.splice(index, 1);
    hasUnsavedChanges = true;
    renderPatterns();
    updateActionButtons();
  });
  
  row.appendChild(nameInput);
  row.appendChild(regexInput);
  row.appendChild(deleteBtn);
  
  return row;
}

/**
 * Render patterns grid
 */
function renderPatterns() {
  const grid = getEl(ELEMENT_IDS.PATTERNS_GRID);
  
  if (tempPatterns.length === 0) {
    grid.innerHTML = `<div class="${CLASS_NAMES.EMPTY_STATE}">No patterns added yet.<br><br>Patterns appear as buttons in the popup below input fields, allowing you to generate strings that match specific regex patterns.<br><br>Click "+ Add More Pattern" to create your first pattern.</div>`;
    return;
  }
  
  grid.innerHTML = '';
  tempPatterns.forEach((pattern, index) => {
    const row = createPatternRow(pattern, index);
    grid.appendChild(row);
  });
}

/**
 * Load patterns from storage
 */
async function loadPatterns() {
  try {
    const result = await chrome.storage.local.get([STORAGE_KEYS.REGEX_PATTERNS]);
    const patterns = result[STORAGE_KEYS.REGEX_PATTERNS] || [];
    
    tempPatterns = JSON.parse(JSON.stringify(patterns));
    renderPatterns();
    updateActionButtons();
  } catch (error) {
    console.error('Error loading patterns:', error);
    showToast(MESSAGES.PATTERNS_LOAD_FAILED, CLASS_NAMES.ERROR);
  }
}

/**
 * Add new pattern
 */
function addPattern() {
  try {
    tempPatterns.push({ name: '', regex: '' });
    hasUnsavedChanges = true;
    renderPatterns();
    updateActionButtons();
    
    // Scroll to bottom of patterns grid
    const grid = getEl(ELEMENT_IDS.PATTERNS_GRID);
    if (grid && grid.parentElement) {
      grid.parentElement.scrollTop = grid.parentElement.scrollHeight;
    }
    
    // Focus on name input of the last pattern row
    const lastRow = grid.querySelector(`.${CLASS_NAMES.PATTERN_ROW}:last-child`);
    if (lastRow) {
      const nameInput = lastRow.querySelector('input[type="text"]');
      if (nameInput) {
        nameInput.focus();
      }
    }
  } catch (error) {
    console.error('Error adding pattern:', error);
    showToast(MESSAGES.PATTERN_ADD_FAILED, CLASS_NAMES.ERROR);
  }
}

/**
 * Validate patterns for errors
 * @returns {Object} { valid: boolean, errorMessage: string }
 */
function validatePatterns() {
  // Check if any pattern has empty fields (missing name or regex)
  const hasIncompletePattern = tempPatterns.some(p => {
    const hasName = p.name?.trim();
    const hasRegex = p.regex?.trim();
    // If either field has content, both must be filled
    return !hasName || !hasRegex;
  });
  
  if (hasIncompletePattern) {
    return { valid: false, errorMessage: MESSAGES.INCOMPLETE_PATTERN };
  }
  
  // Filter out completely empty patterns and validate
  const validPatterns = tempPatterns.filter(p => p.name && p.regex);
  
  // Check for duplicate pattern names
  const patternNames = validPatterns.map(p => p.name.trim().toLowerCase());
  const uniqueNames = new Set(patternNames);
  
  if (patternNames.length !== uniqueNames.size) {
    return { valid: false, errorMessage: MESSAGES.DUPLICATE_PATTERN_NAMES };
  }
  
  return { valid: true, errorMessage: null };
}

/**
 * Save patterns to storage
 */
async function savePatterns() {
  try {
    // Validate patterns
    const validation = validatePatterns();
    if (!validation.valid) {
      showToast(validation.errorMessage, CLASS_NAMES.ERROR);
      return;
    }
    
    await chrome.storage.local.set({ [STORAGE_KEYS.REGEX_PATTERNS]: tempPatterns });
    hasUnsavedChanges = false;
    updateActionButtons();
    showToast(MESSAGES.PATTERNS_SAVED, CLASS_NAMES.SUCCESS);
  } catch (error) {
    console.error('Error saving patterns:', error);
    showToast(MESSAGES.PATTERN_SAVE_FAILED, CLASS_NAMES.ERROR);
  }
}

/**
 * Cancel pattern changes
 */
async function cancelPatterns() {
  try {
    await loadPatterns();
    hasUnsavedChanges = false;
    updateActionButtons();
    showToast(MESSAGES.CHANGES_CANCELLED, CLASS_NAMES.SUCCESS);
  } catch (error) {
    console.error('Error cancelling changes:', error);
    showToast(MESSAGES.CANCEL_FAILED, CLASS_NAMES.ERROR);
  }
}

/**
 * Toggle theme
 */
async function toggleTheme() {
  try {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === THEMES.DARK ? THEMES.LIGHT : THEMES.DARK;
    document.documentElement.setAttribute('data-theme', newTheme);
    await chrome.storage.local.set({ [STORAGE_KEYS.THEME]: newTheme });
  } catch (error) {
    console.error('Error toggling theme:', error);
    showToast(MESSAGES.THEME_CHANGE_FAILED, CLASS_NAMES.ERROR);
  }
}

// ===== INITIALIZATION =====

/**
 * Initialize popup
 */
async function initialize() {
  try {
    console.log('Initializing popup...');
    
    await loadSettings();
    
    // Settings auto-save
    getEl(ELEMENT_IDS.ENABLE_LIVE_POPUP).addEventListener('change', () => {
      updateAutoFillToggle();
      saveSettings();
    });
    getEl(ELEMENT_IDS.AUTO_FILL_RANDOM_STRING).addEventListener('change', saveSettings);
    getEl(ELEMENT_IDS.SHOW_LOCATOR_RETRIEVER).addEventListener('change', saveSettings);
    getEl(ELEMENT_IDS.SHOW_REGEX_PATTERNS).addEventListener('change', saveSettings);
    getEl(ELEMENT_IDS.DEFAULT_CHAR_COUNT).addEventListener('change', saveSettings);
    getEl(ELEMENT_IDS.DEFAULT_TEMPLATE).addEventListener('change', saveSettings);
    
    // Add input validation for number field
    const charCountInput = getEl(ELEMENT_IDS.DEFAULT_CHAR_COUNT);
    charCountInput.addEventListener('input', (e) => {
      const value = parseInt(e.target.value);
      if (value < LIMITS.MIN_STRING_LENGTH) e.target.value = LIMITS.MIN_STRING_LENGTH;
      if (value > LIMITS.MAX_STRING_LENGTH) e.target.value = LIMITS.MAX_STRING_LENGTH;
    });
    
    // Theme toggle
    const themeToggle = getEl(ELEMENT_IDS.THEME_TOGGLE);
    if (themeToggle) {
      themeToggle.addEventListener('click', toggleTheme);
    }
    
    // Config button to open landing setting page
    const openConfigBtn = document.getElementById('openConfigBtn');
    if (openConfigBtn) {
      openConfigBtn.addEventListener('click', () => {
        chrome.runtime.openOptionsPage();
      });
    }
    
    // Copy settings button
    const copyBtn = getEl(ELEMENT_IDS.COPY_SETTINGS_BTN);
    if (copyBtn) {
      copyBtn.addEventListener('click', copySettingsToClipboard);
    }
    
    console.log('Popup initialized successfully');
  } catch (error) {
    console.error('Error initializing popup:', error);
    showToast('Failed to initialize extension', CLASS_NAMES.ERROR);
  }
}

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', initialize);
