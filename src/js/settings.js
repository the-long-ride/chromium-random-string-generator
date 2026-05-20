// ===== CONSTANTS =====
const ELEMENT_IDS = {
  CONFIG_GRID: 'configGrid',
  EMPTY_STATE: 'emptyState',
  CONFIG_RECORD_COUNT: 'configRecordCount',
  PATTERN_RECORD_COUNT: 'patternRecordCount',
  FOOTER_ACTIONS: 'footerActions',
  SAVE_ALL_BTN: 'saveAllBtn',
  CANCEL_ALL_BTN: 'cancelAllBtn',
  IMPORT_EXPORT_ACTIONS: 'importExportActions',
  IMPORT_BTN: 'importBtn',
  EXPORT_BTN: 'exportBtn',
  IMPORT_DIALOG: 'importDialog',
  EXPORT_DIALOG: 'exportDialog',
  CLOSE_IMPORT_DIALOG: 'closeImportDialog',
  CLOSE_EXPORT_DIALOG: 'closeExportDialog',
  IMPORT_TYPE: 'importType',
  EXPORT_TYPE: 'exportType',
  DROPZONE: 'dropzone',
  FILE_INPUT: 'fileInput',
  BROWSE_FILE_BTN: 'browseFileBtn',
  JSON_INPUT: 'jsonInput',
  IMPORT_OVERWRITE_BTN: 'importOverwriteBtn',
  IMPORT_NEW_ONLY_BTN: 'importNewOnlyBtn',
  EXPORT_BTN2: 'exportBtn2',
  CANCEL_EXPORT_BTN: 'cancelExportBtn',
  IMPORT_ERROR: 'importError',
  EXPORT_ERROR: 'exportError',
  THEME_TOGGLE: 'themeToggle',
  USER_MANUAL_BTN: 'userManualBtn',
  TOAST: 'toast',
  TOAST_MESSAGE: 'toastMessage',
  ENABLE_LIVE_POPUP: 'enableLivePopup',
  AUTO_FILL_RANDOM_STRING: 'autoFillRandomString',
  SHOW_LOCATOR_RETRIEVER: 'showLocatorRetriever',
  SHOW_REGEX_PATTERNS: 'showRegexPatterns',
  DEFAULT_CHAR_COUNT: 'defaultCharCount',
  DEFAULT_TEMPLATE: 'defaultStringTemplate',
  PATTERNS_GRID: 'patternsGrid',
  ADD_PATTERN_BTN: 'addPatternBtn',
  ADD_CONFIG_BTN: 'addConfigBtn'
};

const CLASS_NAMES = {
  CONFIG_ROW: 'config-row',
  GRID_CELL: 'grid-cell',
  CONFIG_INPUT: 'config-input',
  BTN_DELETE: 'btn-delete',
  EMPTY_STATE: 'empty-state',
  HIDE: 'hide',
  HIDDEN: 'hidden',
  VISIBLE: 'visible',
  ACTIVE: 'active',
  ERROR: 'error',
  SHOW: 'show',
  SUCCESS: 'success',
  PATTERN_ROW: 'pattern-row',
  DRAGOVER: 'dragover',
  DRAGGING: 'dragging',
  DRAG_HANDLE: 'drag-handle'
};

const STORAGE_KEYS = {
  MAX_LENGTH_CONFIG: 'lengthConfig',
  THEME: 'theme',
  SETTINGS: 'settings',
  REGEX_PATTERNS: 'regexPatterns'
};

const TIMING = {
  TOAST_SHOW_DELAY: 10,
  TOAST_DURATION: 3000,
  TOAST_HIDE_DELAY: 400
};

const LIMITS = {
  MIN_LENGTH: 1,
  MAX_LENGTH: 99999,
  DEFAULT_CHAR_COUNT: 50
};

const MESSAGES = {
  ALL_SAVED: 'All settings saved successfully',
  CHANGES_CANCELLED: 'Changes cancelled',
  VALIDATION_EMPTY: 'All required fields must be filled',
  VALIDATION_DUPLICATE: 'Locator must be unique',
  UNSAVED_CHANGES: 'You have unsaved changes. Do you want to leave without saving?',
  INCOMPLETE_PATTERN: 'All pattern fields must be filled',
  DUPLICATE_PATTERN_NAMES: 'Each pattern must have a unique name',
  IMPORT_SUCCESS: 'Data imported successfully',
  IMPORT_ERROR: 'Failed to import data',
  IMPORT_INVALID_JSON: 'Invalid JSON format',
  EXPORT_SUCCESS: 'Data exported successfully',
  EXPORT_CLIPBOARD_SUCCESS: 'Data copied to clipboard',
  EXPORT_ERROR: 'Failed to export data',
  SAVE_FAILED: 'Failed to save settings'
};

const DEFAULT_SETTINGS = {
  enableLivePopup: true,
  autoFillRandomString: false,
  showLocatorRetriever: false,
  showRegexPatterns: true,
  defaultCharCount: LIMITS.DEFAULT_CHAR_COUNT,
  defaultStringTemplate: 'alphanumeric'
};

// ===== STATE =====
let tempConfig = [];
let originalConfig = [];
let tempPatterns = [];
let originalPatterns = [];
let tempSettings = {};
let originalSettings = {};
let hasUnsavedChanges = false;

// ===== UTILITY FUNCTIONS =====

/**
 * Get element by ID
 */
function getEl(id) {
  return document.getElementById(id);
}

/**
 * Show toast notification
 */
function showToast(message, type = CLASS_NAMES.SUCCESS) {
  const toast = getEl(ELEMENT_IDS.TOAST);
  const toastMessage = getEl(ELEMENT_IDS.TOAST_MESSAGE);
  
  toast.classList.remove(CLASS_NAMES.SUCCESS, CLASS_NAMES.ERROR, CLASS_NAMES.SHOW, CLASS_NAMES.HIDE);
  
  toastMessage.textContent = message;
  toast.classList.add(type);
  
  setTimeout(() => toast.classList.add(CLASS_NAMES.SHOW), TIMING.TOAST_SHOW_DELAY);
  
  setTimeout(() => {
    toast.classList.remove(CLASS_NAMES.SHOW);
    toast.classList.add(CLASS_NAMES.HIDE);
    
    setTimeout(() => {
      toast.classList.remove(CLASS_NAMES.HIDE);
    }, TIMING.TOAST_HIDE_DELAY);
  }, TIMING.TOAST_DURATION);
}

/**
 * Mark that there are unsaved changes
 */
function markUnsavedChanges() {
  hasUnsavedChanges = true;
  const footerActions = getEl(ELEMENT_IDS.FOOTER_ACTIONS);
  const importExportActions = getEl(ELEMENT_IDS.IMPORT_EXPORT_ACTIONS);
  
  if (footerActions) {
    footerActions.classList.add(CLASS_NAMES.VISIBLE);
  }
  if (importExportActions) {
    importExportActions.classList.add(CLASS_NAMES.HIDDEN);
  }
}

/**
 * Clear unsaved changes flag
 */
function clearUnsavedChanges() {
  hasUnsavedChanges = false;
  const footerActions = getEl(ELEMENT_IDS.FOOTER_ACTIONS);
  const importExportActions = getEl(ELEMENT_IDS.IMPORT_EXPORT_ACTIONS);
  
  if (footerActions) {
    footerActions.classList.remove(CLASS_NAMES.VISIBLE);
  }
  if (importExportActions) {
    importExportActions.classList.remove(CLASS_NAMES.HIDDEN);
  }
}

/**
 * Update record counts for grids
 */
function updateRecordCounts() {
  const configCount = getEl(ELEMENT_IDS.CONFIG_RECORD_COUNT);
  const patternCount = getEl(ELEMENT_IDS.PATTERN_RECORD_COUNT);
  
  if (configCount) {
    configCount.textContent = `${tempConfig.length} record(s)`;
  }
  
  if (patternCount) {
    patternCount.textContent = `${tempPatterns.length} record(s)`;
  }
}

// ===== CONFIGURATION FUNCTIONS =====

/**
 * Load configuration from storage
 */
async function loadConfiguration() {
  try {
    const result = await chrome.storage.local.get([STORAGE_KEYS.MAX_LENGTH_CONFIG, STORAGE_KEYS.THEME]);
    const config = result[STORAGE_KEYS.MAX_LENGTH_CONFIG] || [];
    
    tempConfig = JSON.parse(JSON.stringify(config));
    originalConfig = JSON.parse(JSON.stringify(config));
    
    renderConfiguration();
    updateRecordCounts();
    
    // Load theme
    const theme = result[STORAGE_KEYS.THEME] || 'light';
    document.documentElement.setAttribute('data-theme', theme);
  } catch (error) {
    console.error('Error loading configuration:', error);
    showToast('Failed to load configuration', CLASS_NAMES.ERROR);
  }
}

/**
 * Save configuration to storage
 */
async function saveConfiguration() {
  if (!validateConfiguration()) {
    return false;
  }
  
  try {
    await chrome.storage.local.set({
      [STORAGE_KEYS.MAX_LENGTH_CONFIG]: tempConfig
    });
    
    originalConfig = JSON.parse(JSON.stringify(tempConfig));
    return true;
  } catch (error) {
    console.error('Error saving configuration:', error);
    showToast('Failed to save configuration', CLASS_NAMES.ERROR);
    return false;
  }
}

/**
 * Validate configuration
 */
function validateConfiguration() {
  // Remove error styling first
  document.querySelectorAll(`.${CLASS_NAMES.CONFIG_INPUT}`).forEach(input => {
    input.classList.remove(CLASS_NAMES.ERROR);
  });
  
  // Check for empty fields (description is optional)
  for (let i = 0; i < tempConfig.length; i++) {
    const config = tempConfig[i];
    if (!config.name || !config.name.trim() || 
        !config.locator || !config.locator.trim() || 
        !config.maxLength) {
      showToast(MESSAGES.VALIDATION_EMPTY, CLASS_NAMES.ERROR);
      
      // Highlight error fields (skip description as it's optional)
      const rows = document.querySelectorAll(`.${CLASS_NAMES.CONFIG_ROW}`);
      if (rows[i]) {
        const inputs = rows[i].querySelectorAll(`.${CLASS_NAMES.CONFIG_INPUT}`);
        inputs.forEach(input => {
          const field = input.getAttribute('data-field');
          if (field !== 'description' && (!input.value || !input.value.trim())) {
            input.classList.add(CLASS_NAMES.ERROR);
          }
        });
      }
      
      return false;
    }
  }
  
  // Check for duplicate locators
  const locators = tempConfig.map(c => c.locator.trim().toLowerCase());
  const uniqueLocators = new Set(locators);
  
  if (locators.length !== uniqueLocators.size) {
    showToast(MESSAGES.VALIDATION_DUPLICATE, CLASS_NAMES.ERROR);
    
    // Find and highlight duplicates
    const duplicates = locators.filter((locator, index) => 
      locators.indexOf(locator) !== index
    );
    
    const rows = document.querySelectorAll(`.${CLASS_NAMES.CONFIG_ROW}`);
    rows.forEach((row, index) => {
      if (duplicates.includes(tempConfig[index].locator.trim().toLowerCase())) {
        row.querySelector(`.${CLASS_NAMES.CONFIG_INPUT}[data-field="locator"]`)
          .classList.add(CLASS_NAMES.ERROR);
      }
    });
    
    return false;
  }
  
  return true;
}

/**
 * Render configuration grid
 */
function renderConfiguration() {
  const grid = getEl(ELEMENT_IDS.CONFIG_GRID);
  const emptyState = getEl(ELEMENT_IDS.EMPTY_STATE);
  
  // Remove existing config rows
  const existingRows = grid.querySelectorAll(`.${CLASS_NAMES.CONFIG_ROW}`);
  existingRows.forEach(row => row.remove());
  
  if (tempConfig.length === 0) {
    emptyState.classList.remove(CLASS_NAMES.HIDE);
  } else {
    emptyState.classList.add(CLASS_NAMES.HIDE);
    
    tempConfig.forEach((config, index) => {
      const row = createConfigRow(config, index);
      grid.appendChild(row);
    });
  }
  
  updateRecordCounts();
}

/**
 * Create a configuration row
 */
function createConfigRow(config, index) {
  const row = document.createElement('div');
  row.className = CLASS_NAMES.CONFIG_ROW;
  
  // Name cell
  const nameCell = document.createElement('div');
  nameCell.className = CLASS_NAMES.GRID_CELL;
  const nameInput = document.createElement('input');
  nameInput.type = 'text';
  nameInput.className = CLASS_NAMES.CONFIG_INPUT;
  nameInput.setAttribute('data-field', 'name');
  nameInput.placeholder = 'e.g., Username field';
  nameInput.value = config.name || '';
  nameInput.addEventListener('input', (e) => {
    tempConfig[index].name = e.target.value;
    markUnsavedChanges();
    e.target.classList.remove(CLASS_NAMES.ERROR);
  });
  nameCell.appendChild(nameInput);
  
  // Description cell
  const descriptionCell = document.createElement('div');
  descriptionCell.className = CLASS_NAMES.GRID_CELL;
  const descriptionInput = document.createElement('input');
  descriptionInput.type = 'text';
  descriptionInput.className = CLASS_NAMES.CONFIG_INPUT;
  descriptionInput.setAttribute('data-field', 'description');
  descriptionInput.placeholder = 'e.g., Login username input';
  descriptionInput.value = config.description || '';
  descriptionInput.addEventListener('input', (e) => {
    tempConfig[index].description = e.target.value;
    markUnsavedChanges();
    e.target.classList.remove(CLASS_NAMES.ERROR);
  });
  descriptionCell.appendChild(descriptionInput);
  
  // Locator cell
  const locatorCell = document.createElement('div');
  locatorCell.className = CLASS_NAMES.GRID_CELL;
  const locatorInput = document.createElement('input');
  locatorInput.type = 'text';
  locatorInput.className = CLASS_NAMES.CONFIG_INPUT;
  locatorInput.setAttribute('data-field', 'locator');
  locatorInput.placeholder = 'e.g., [data-test-id="username"] or #email-input or data-testid value';
  locatorInput.value = config.locator || '';
  locatorInput.addEventListener('input', (e) => {
    tempConfig[index].locator = e.target.value;
    markUnsavedChanges();
    e.target.classList.remove(CLASS_NAMES.ERROR);
  });
  locatorCell.appendChild(locatorInput);
  
  // Length cell
  const maxLengthCell = document.createElement('div');
  maxLengthCell.className = CLASS_NAMES.GRID_CELL;
  const maxLengthInput = document.createElement('input');
  maxLengthInput.type = 'number';
  maxLengthInput.className = CLASS_NAMES.CONFIG_INPUT;
  maxLengthInput.setAttribute('data-field', 'maxLength');
  maxLengthInput.min = LIMITS.MIN_LENGTH;
  maxLengthInput.max = LIMITS.MAX_LENGTH;
  maxLengthInput.placeholder = '1-99999';
  maxLengthInput.value = config.maxLength || '';
  maxLengthInput.addEventListener('input', (e) => {
    let value = parseInt(e.target.value);
    if (value < LIMITS.MIN_LENGTH) {
      value = LIMITS.MIN_LENGTH;
      e.target.value = value;
    }
    if (value > LIMITS.MAX_LENGTH) {
      value = LIMITS.MAX_LENGTH;
      e.target.value = value;
    }
    tempConfig[index].maxLength = value;
    markUnsavedChanges();
    e.target.classList.remove(CLASS_NAMES.ERROR);
  });
  maxLengthCell.appendChild(maxLengthInput);
  
  // Action cell
  const actionCell = document.createElement('div');
  actionCell.className = CLASS_NAMES.GRID_CELL;
  const deleteBtn = document.createElement('button');
  deleteBtn.className = CLASS_NAMES.BTN_DELETE;
  deleteBtn.innerHTML = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 110.61 122.88" style="width: 16px; height: 16px;">
      <path fill="currentColor" d="M39.27,58.64a4.74,4.74,0,1,1,9.47,0V93.72a4.74,4.74,0,1,1-9.47,0V58.64Zm63.6-19.86L98,103a22.29,22.29,0,0,1-6.33,14.1,19.41,19.41,0,0,1-13.88,5.78h-45a19.4,19.4,0,0,1-13.86-5.78l0,0A22.31,22.31,0,0,1,12.59,103L7.74,38.78H0V25c0-3.32,1.63-4.58,4.84-4.58H27.58V10.79A10.82,10.82,0,0,1,38.37,0H72.24A10.82,10.82,0,0,1,83,10.79v9.62h23.35a6.19,6.19,0,0,1,1,.06A3.86,3.86,0,0,1,110.59,24c0,.2,0,.38,0,.57V38.78Zm-9.5.17H17.24L22,102.3a12.82,12.82,0,0,0,3.57,8.1l0,0a10,10,0,0,0,7.19,3h45a10.06,10.06,0,0,0,7.19-3,12.8,12.8,0,0,0,3.59-8.1L93.37,39ZM71,20.41V12.05H39.64v8.36ZM61.87,58.64a4.74,4.74,0,1,1,9.47,0V93.72a4.74,4.74,0,1,1-9.47,0V58.64Z"/>
    </svg>
  `;
  deleteBtn.title = 'Delete';
  deleteBtn.addEventListener('click', () => {
    tempConfig.splice(index, 1);
    markUnsavedChanges();
    renderConfiguration();
  });
  actionCell.appendChild(deleteBtn);
  
  row.appendChild(nameCell);
  row.appendChild(descriptionCell);
  row.appendChild(locatorCell);
  row.appendChild(maxLengthCell);
  row.appendChild(actionCell);
  
  return row;
}

/**
 * Add new configuration row
 */
function addConfiguration() {
  tempConfig.push({
    name: '',
    description: '',
    locator: '',
    maxLength: ''
  });
  markUnsavedChanges();
  renderConfiguration();
  updateRecordCounts();
  
  // Focus on the first input of the new row
  const rows = document.querySelectorAll(`.${CLASS_NAMES.CONFIG_ROW}`);
  if (rows.length > 0) {
    const lastRow = rows[rows.length - 1];
    const firstInput = lastRow.querySelector(`.${CLASS_NAMES.CONFIG_INPUT}`);
    if (firstInput) {
      firstInput.focus();
    }
  }
}

/**
 * Cancel changes
 */
function cancelChanges() {
  tempConfig = JSON.parse(JSON.stringify(originalConfig));
  tempPatterns = JSON.parse(JSON.stringify(originalPatterns));
  tempSettings = JSON.parse(JSON.stringify(originalSettings));
  
  // Restore settings UI
  getEl(ELEMENT_IDS.ENABLE_LIVE_POPUP).checked = tempSettings.enableLivePopup;
  getEl(ELEMENT_IDS.AUTO_FILL_RANDOM_STRING).checked = tempSettings.autoFillRandomString || false;
  getEl(ELEMENT_IDS.DEFAULT_CHAR_COUNT).value = tempSettings.defaultCharCount;
  getEl(ELEMENT_IDS.DEFAULT_TEMPLATE).value = tempSettings.defaultStringTemplate;
  updateAutoFillToggle();
  
  clearUnsavedChanges();
  renderConfiguration();
  renderPatterns();
  updateRecordCounts();
  showToast(MESSAGES.CHANGES_CANCELLED, CLASS_NAMES.SUCCESS);
}

// ===== SETTINGS FUNCTIONS =====
// Note: updateAutoFillToggle() is now in utils/toggle-helpers.js

/**
 * Load settings from storage
 */
async function loadSettings() {
  try {
    const result = await chrome.storage.local.get([STORAGE_KEYS.SETTINGS]);
    const settings = result[STORAGE_KEYS.SETTINGS] || DEFAULT_SETTINGS;

    getEl(ELEMENT_IDS.ENABLE_LIVE_POPUP).checked = settings.enableLivePopup;
    getEl(ELEMENT_IDS.AUTO_FILL_RANDOM_STRING).checked = settings.autoFillRandomString || false;
    getEl(ELEMENT_IDS.SHOW_LOCATOR_RETRIEVER).checked = settings.showLocatorRetriever || false;
    getEl(ELEMENT_IDS.SHOW_REGEX_PATTERNS).checked = settings.showRegexPatterns !== undefined ? settings.showRegexPatterns : true;
    getEl(ELEMENT_IDS.DEFAULT_CHAR_COUNT).value = settings.defaultCharCount;
    getEl(ELEMENT_IDS.DEFAULT_TEMPLATE).value = settings.defaultStringTemplate;
    
    tempSettings = JSON.parse(JSON.stringify(settings));
    originalSettings = JSON.parse(JSON.stringify(settings));
    
    updateAutoFillToggle();
  } catch (error) {
    console.error('Error loading settings:', error);
  }
}

/**
 * Save settings to storage - returns boolean for orchestration
 */
async function saveSettings() {
  try {
    const charCountInput = getEl(ELEMENT_IDS.DEFAULT_CHAR_COUNT);
    let charCount = parseInt(charCountInput.value);
    if (charCount < LIMITS.MIN_LENGTH) charCount = LIMITS.MIN_LENGTH;
    if (charCount > LIMITS.MAX_LENGTH) charCount = LIMITS.MAX_LENGTH;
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
    tempSettings = JSON.parse(JSON.stringify(settings));
    originalSettings = JSON.parse(JSON.stringify(settings));
    chrome.runtime.sendMessage({ action: 'updateBrowserAction' });
    
    return true;
  } catch (error) {
    console.error('Error saving settings:', error);
    showToast(MESSAGES.SAVE_FAILED, CLASS_NAMES.ERROR);
    return false;
  }
}

// ===== PATTERN FUNCTIONS =====

let draggedIndex = null;

/**
 * Handle drag start
 */
function handleDragStart(e) {
  const row = e.currentTarget;
  draggedIndex = parseInt(row.dataset.index);
  row.classList.add(CLASS_NAMES.DRAGGING);
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/html', row.innerHTML);
}

/**
 * Handle drag end
 */
function handleDragEnd(e) {
  const row = e.currentTarget;
  row.classList.remove(CLASS_NAMES.DRAGGING);
  
  // Remove dragover class from all rows
  document.querySelectorAll(`.${CLASS_NAMES.PATTERN_ROW}`).forEach(r => {
    r.classList.remove('dragover');
  });
}

/**
 * Handle drag over
 */
function handleDragOver(e) {
  e.preventDefault();
  e.dataTransfer.dropEffect = 'move';
  return false;
}

/**
 * Handle drag enter
 */
function handleDragEnter(e) {
  const row = e.currentTarget;
  if (!row.classList.contains(CLASS_NAMES.DRAGGING)) {
    row.classList.add('dragover');
  }
}

/**
 * Handle drag leave
 */
function handleDragLeave(e) {
  const row = e.currentTarget;
  row.classList.remove('dragover');
}

/**
 * Handle drop
 */
function handleDrop(e) {
  e.preventDefault();
  e.stopPropagation();
  
  const row = e.currentTarget;
  const dropIndex = parseInt(row.dataset.index);
  
  if (draggedIndex !== null && draggedIndex !== dropIndex) {
    // Reorder the array
    const draggedItem = tempPatterns[draggedIndex];
    tempPatterns.splice(draggedIndex, 1);
    tempPatterns.splice(dropIndex, 0, draggedItem);
    
    markUnsavedChanges();
    renderPatterns();
  }
  
  return false;
}

/**
 * Create pattern row element
 */
function createPatternRow(pattern, index) {
  const row = document.createElement('div');
  row.className = CLASS_NAMES.PATTERN_ROW;
  row.dataset.index = index;
  row.draggable = true;
  
  // Drag handle
  const dragHandle = document.createElement('div');
  dragHandle.className = CLASS_NAMES.DRAG_HANDLE;
  dragHandle.innerHTML = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" style="width: 16px; height: 16px;">
      <path d="M9 3h2v2H9V3zm0 4h2v2H9V7zm0 4h2v2H9v-2zm0 4h2v2H9v-2zm0 4h2v2H9v-2zm4-16h2v2h-2V3zm0 4h2v2h-2V7zm0 4h2v2h-2v-2zm0 4h2v2h-2v-2zm0 4h2v2h-2v-2z"/>
    </svg>
  `;
  dragHandle.title = 'Drag to reorder';
  
  // Name input
  const nameInput = document.createElement('input');
  nameInput.type = 'text';
  nameInput.className = CLASS_NAMES.CONFIG_INPUT;
  nameInput.placeholder = 'Name';
  nameInput.value = pattern.name || '';
  nameInput.addEventListener('input', (e) => {
    tempPatterns[index].name = e.target.value;
    markUnsavedChanges();
  });
  
  // Regex input
  const regexInput = document.createElement('input');
  regexInput.type = 'text';
  regexInput.className = CLASS_NAMES.CONFIG_INPUT;
  regexInput.placeholder = 'Regex pattern';
  regexInput.value = pattern.regex || '';
  regexInput.addEventListener('input', (e) => {
    tempPatterns[index].regex = e.target.value;
    markUnsavedChanges();
  });
  
  // Delete button
  const deleteBtn = document.createElement('button');
  deleteBtn.className = CLASS_NAMES.BTN_DELETE;
  deleteBtn.innerHTML = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 110.61 122.88" style="width: 16px; height: 16px;">
      <path fill="currentColor" d="M39.27,58.64a4.74,4.74,0,1,1,9.47,0V93.72a4.74,4.74,0,1,1-9.47,0V58.64Zm63.6-19.86L98,103a22.29,22.29,0,0,1-6.33,14.1,19.41,19.41,0,0,1-13.88,5.78h-45a19.4,19.4,0,0,1-13.86-5.78l0,0A22.31,22.31,0,0,1,12.59,103L7.74,38.78H0V25c0-3.32,1.63-4.58,4.84-4.58H27.58V10.79A10.82,10.82,0,0,1,38.37,0H72.24A10.82,10.82,0,0,1,83,10.79v9.62h23.35a6.19,6.19,0,0,1,1,.06A3.86,3.86,0,0,1,110.59,24c0,.2,0,.38,0,.57V38.78Zm-9.5.17H17.24L22,102.3a12.82,12.82,0,0,0,3.57,8.1l0,0a10,10,0,0,0,7.19,3h45a10.06,10.06,0,0,0,7.19-3,12.8,12.8,0,0,0,3.59-8.1L93.37,39ZM71,20.41V12.05H39.64v8.36ZM61.87,58.64a4.74,4.74,0,1,1,9.47,0V93.72a4.74,4.74,0,1,1-9.47,0V58.64Z"/>
    </svg>
  `;
  deleteBtn.title = 'Delete pattern';
  deleteBtn.addEventListener('click', () => {
    tempPatterns.splice(index, 1);
    markUnsavedChanges();
    renderPatterns();
  });
  
  // Drag and drop events
  row.addEventListener('dragstart', handleDragStart);
  row.addEventListener('dragend', handleDragEnd);
  row.addEventListener('dragover', handleDragOver);
  row.addEventListener('drop', handleDrop);
  row.addEventListener('dragenter', handleDragEnter);
  row.addEventListener('dragleave', handleDragLeave);
  
  row.appendChild(dragHandle);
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
    grid.innerHTML = `<div class="${CLASS_NAMES.EMPTY_STATE}">No patterns added yet. Click "+ Add Pattern" to create your first pattern.</div>`;
  } else {
    grid.innerHTML = '';
    tempPatterns.forEach((pattern, index) => {
      const row = createPatternRow(pattern, index);
      grid.appendChild(row);
    });
  }
  
  updateRecordCounts();
}

/**
 * Load patterns from storage
 */
async function loadPatterns() {
  try {
    const result = await chrome.storage.local.get([STORAGE_KEYS.REGEX_PATTERNS]);
    const patterns = result[STORAGE_KEYS.REGEX_PATTERNS] || [];
    
    tempPatterns = JSON.parse(JSON.stringify(patterns));
    originalPatterns = JSON.parse(JSON.stringify(patterns));
    renderPatterns();
  } catch (error) {
    console.error('Error loading patterns:', error);
  }
}

/**
 * Add new pattern
 */
function addPattern() {
  tempPatterns.push({ name: '', regex: '' });
  markUnsavedChanges();
  renderPatterns();
  
  // Focus on name input of the last pattern row
  const grid = getEl(ELEMENT_IDS.PATTERNS_GRID);
  const lastRow = grid.querySelector(`.${CLASS_NAMES.PATTERN_ROW}:last-child`);
  if (lastRow) {
    const nameInput = lastRow.querySelector('input[type="text"]');
    if (nameInput) nameInput.focus();
  }
}

/**
 * Save patterns - returns boolean for orchestration
 */
async function savePatterns() {
  // Validate patterns
  const hasIncompletePattern = tempPatterns.some(p => {
    const hasName = p.name?.trim();
    const hasRegex = p.regex?.trim();
    return !hasName || !hasRegex;
  });
  
  if (hasIncompletePattern) {
    showToast(MESSAGES.INCOMPLETE_PATTERN, CLASS_NAMES.ERROR);
    return false;
  }
  
  // Check for duplicate names
  const patternNames = tempPatterns.map(p => p.name.trim().toLowerCase());
  const uniqueNames = new Set(patternNames);
  
  if (patternNames.length !== uniqueNames.size) {
    showToast(MESSAGES.DUPLICATE_PATTERN_NAMES, CLASS_NAMES.ERROR);
    return false;
  }
  
  try {
    await chrome.storage.local.set({ [STORAGE_KEYS.REGEX_PATTERNS]: tempPatterns });
    originalPatterns = JSON.parse(JSON.stringify(tempPatterns));
    return true;
  } catch (error) {
    console.error('Error saving patterns:', error);
    showToast(MESSAGES.SAVE_FAILED, CLASS_NAMES.ERROR);
    return false;
  }
}

/**
 * Save all changes (settings, configuration, patterns)
 */
async function saveAll() {
  const [settingsSaved, configSaved, patternsSaved] = await Promise.all([
    saveSettings(),
    saveConfiguration(),
    savePatterns()
  ]);
  
  if (settingsSaved && configSaved && patternsSaved) {
    clearUnsavedChanges();
    showToast(MESSAGES.ALL_SAVED, CLASS_NAMES.SUCCESS);
  }
  // Individual functions already show error toasts
}

/**
 * Cancel all changes
 */
function cancelAll() {
  cancelChanges();
}

// ===== IMPORT/EXPORT FUNCTIONS =====

/**
 * Show import dialog
 */
function showImportDialog() {
  const dialog = getEl(ELEMENT_IDS.IMPORT_DIALOG);
  dialog.classList.add(CLASS_NAMES.ACTIVE);
  // Clear previous input and errors
  getEl(ELEMENT_IDS.JSON_INPUT).value = '';
  getEl(ELEMENT_IDS.FILE_INPUT).value = '';
  hideDialogError(ELEMENT_IDS.IMPORT_ERROR);
}

/**
 * Hide import dialog
 */
function hideImportDialog() {
  const dialog = getEl(ELEMENT_IDS.IMPORT_DIALOG);
  dialog.classList.remove(CLASS_NAMES.ACTIVE);
  hideDialogError(ELEMENT_IDS.IMPORT_ERROR);
}

/**
 * Show export dialog
 */
function showExportDialog() {
  const dialog = getEl(ELEMENT_IDS.EXPORT_DIALOG);
  dialog.classList.add(CLASS_NAMES.ACTIVE);
  hideDialogError(ELEMENT_IDS.EXPORT_ERROR);
}

/**
 * Hide export dialog
 */
function hideExportDialog() {
  const dialog = getEl(ELEMENT_IDS.EXPORT_DIALOG);
  dialog.classList.remove(CLASS_NAMES.ACTIVE);
  hideDialogError(ELEMENT_IDS.EXPORT_ERROR);
}

/**
 * Show error message in dialog
 */
function showDialogError(elementId, message) {
  const errorEl = getEl(elementId);
  if (errorEl) {
    errorEl.textContent = message;
    errorEl.classList.add(CLASS_NAMES.SHOW);
  }
}

/**
 * Hide error message in dialog
 */
function hideDialogError(elementId) {
  const errorEl = getEl(elementId);
  if (errorEl) {
    errorEl.textContent = '';
    errorEl.classList.remove(CLASS_NAMES.SHOW);
  }
}

/**
 * Parse import data
 */
function parseImportData() {
  const jsonInput = getEl(ELEMENT_IDS.JSON_INPUT).value.trim();
  
  if (!jsonInput) {
    showDialogError(ELEMENT_IDS.IMPORT_ERROR, 'Please provide JSON data');
    return null;
  }
  
  try {
    return JSON.parse(jsonInput);
  } catch (error) {
    showDialogError(ELEMENT_IDS.IMPORT_ERROR, MESSAGES.IMPORT_INVALID_JSON);
    return null;
  }
}

/**
 * Import data with overwrite
 */
async function importOverwrite() {
  const data = parseImportData();
  if (!data) return;
  
  const importType = getEl(ELEMENT_IDS.IMPORT_TYPE).value;
  
  try {
    if (importType === 'all') {
      // Import All Settings
      if (data.settings) {
        tempSettings = data.settings;
        originalSettings = JSON.parse(JSON.stringify(data.settings));
        // Update UI
        getEl(ELEMENT_IDS.ENABLE_LIVE_POPUP).checked = data.settings.enableLivePopup;
        getEl(ELEMENT_IDS.AUTO_FILL_RANDOM_STRING).checked = data.settings.autoFillRandomString || false;
        getEl(ELEMENT_IDS.DEFAULT_CHAR_COUNT).value = data.settings.defaultCharCount;
        getEl(ELEMENT_IDS.DEFAULT_TEMPLATE).value = data.settings.defaultStringTemplate;
        updateAutoFillToggle();
      }
      
      // Import patterns - merge and overwrite duplicates by name
      if (data.regexPatterns) {
        const importNames = data.regexPatterns.map(p => p.name.toLowerCase());
        // Keep existing patterns that are not in import
        const keepPatterns = tempPatterns.filter(p => !importNames.includes(p.name.toLowerCase()));
        // Merge: kept patterns + imported patterns
        tempPatterns = [...keepPatterns, ...data.regexPatterns];
        originalPatterns = JSON.parse(JSON.stringify(tempPatterns));
        renderPatterns();
      }
      
      // Import config - merge and overwrite duplicates by locator
      if (data.lengthConfig) {
        const importLocators = data.lengthConfig.map(c => c.locator.toLowerCase());
        // Keep existing configs that are not in import
        const keepConfigs = tempConfig.filter(c => !importLocators.includes(c.locator.toLowerCase()));
        // Merge: kept configs + imported configs
        tempConfig = [...keepConfigs, ...data.lengthConfig];
        originalConfig = JSON.parse(JSON.stringify(tempConfig));
        renderConfiguration();
      }
    } else if (importType === 'patterns') {
      if (!Array.isArray(data)) {
        showDialogError(ELEMENT_IDS.IMPORT_ERROR, 'Import data must be an array of patterns');
        return;
      }
      // Merge patterns - overwrite duplicates by name
      const importNames = data.map(p => p.name.toLowerCase());
      const keepPatterns = tempPatterns.filter(p => !importNames.includes(p.name.toLowerCase()));
      tempPatterns = [...keepPatterns, ...data];
      originalPatterns = JSON.parse(JSON.stringify(tempPatterns));
      renderPatterns();
    } else if (importType === 'config') {
      if (!Array.isArray(data)) {
        showDialogError(ELEMENT_IDS.IMPORT_ERROR, 'Import data must be an array of configurations');
        return;
      }
      // Merge configs - overwrite duplicates by locator
      const importLocators = data.map(c => c.locator.toLowerCase());
      const keepConfigs = tempConfig.filter(c => !importLocators.includes(c.locator.toLowerCase()));
      tempConfig = [...keepConfigs, ...data];
      originalConfig = JSON.parse(JSON.stringify(tempConfig));
      renderConfiguration();
    }
    
    // Save to storage immediately
    if (importType === 'all') {
      await saveAll();
    } else if (importType === 'patterns') {
      await savePatterns();
    } else if (importType === 'config') {
      await saveConfiguration();
    }
    
    hideImportDialog();
    showToast(MESSAGES.IMPORT_SUCCESS, CLASS_NAMES.SUCCESS);
  } catch (error) {
    console.error('Import error:', error);
    showDialogError(ELEMENT_IDS.IMPORT_ERROR, MESSAGES.IMPORT_ERROR);
  }
}

/**
 * Import data - only new records
 */
async function importNewOnly() {
  const data = parseImportData();
  if (!data) return;
  
  const importType = getEl(ELEMENT_IDS.IMPORT_TYPE).value;
  
  try {
    if (importType === 'all') {
      // Import settings (overwrite)
      if (data.settings) {
        tempSettings = data.settings;
        originalSettings = JSON.parse(JSON.stringify(data.settings));
        getEl(ELEMENT_IDS.ENABLE_LIVE_POPUP).checked = data.settings.enableLivePopup;
        getEl(ELEMENT_IDS.AUTO_FILL_RANDOM_STRING).checked = data.settings.autoFillRandomString || false;
        getEl(ELEMENT_IDS.DEFAULT_CHAR_COUNT).value = data.settings.defaultCharCount;
        getEl(ELEMENT_IDS.DEFAULT_TEMPLATE).value = data.settings.defaultStringTemplate;
        updateAutoFillToggle();
      }
      
      // Import patterns - skip duplicates by name
      if (data.regexPatterns) {
        const existingNames = tempPatterns.map(p => p.name.toLowerCase());
        const newPatterns = data.regexPatterns.filter(p => !existingNames.includes(p.name.toLowerCase()));
        tempPatterns = [...tempPatterns, ...newPatterns];
        originalPatterns = JSON.parse(JSON.stringify(tempPatterns));
        renderPatterns();
      }
      
      // Import config - skip duplicates by locator
      if (data.lengthConfig) {
        const existingLocators = tempConfig.map(c => c.locator.toLowerCase());
        const newConfigs = data.lengthConfig.filter(c => !existingLocators.includes(c.locator.toLowerCase()));
        tempConfig = [...tempConfig, ...newConfigs];
        originalConfig = JSON.parse(JSON.stringify(tempConfig));
        renderConfiguration();
      }
    } else if (importType === 'patterns') {
      if (!Array.isArray(data)) {
        showDialogError(ELEMENT_IDS.IMPORT_ERROR, 'Import data must be an array of patterns');
        return;
      }
      // Skip duplicates by name
      const existingNames = tempPatterns.map(p => p.name.toLowerCase());
      const newPatterns = data.filter(p => !existingNames.includes(p.name.toLowerCase()));
      tempPatterns = [...tempPatterns, ...newPatterns];
      originalPatterns = JSON.parse(JSON.stringify(tempPatterns));
      renderPatterns();
    } else if (importType === 'config') {
      if (!Array.isArray(data)) {
        showDialogError(ELEMENT_IDS.IMPORT_ERROR, 'Import data must be an array of configurations');
        return;
      }
      // Skip duplicates by locator
      const existingLocators = tempConfig.map(c => c.locator.toLowerCase());
      const newConfigs = data.filter(c => !existingLocators.includes(c.locator.toLowerCase()));
      tempConfig = [...tempConfig, ...newConfigs];
      originalConfig = JSON.parse(JSON.stringify(tempConfig));
      renderConfiguration();
    }
    
    // Save to storage immediately
    if (importType === 'all') {
      await saveAll();
    } else if (importType === 'patterns') {
      await savePatterns();
    } else if (importType === 'config') {
      await saveConfiguration();
    }
    
    hideImportDialog();
    showToast(MESSAGES.IMPORT_SUCCESS, CLASS_NAMES.SUCCESS);
  } catch (error) {
    console.error('Import error:', error);
    showDialogError(ELEMENT_IDS.IMPORT_ERROR, MESSAGES.IMPORT_ERROR);
  }
}

/**
 * Export data
 */
async function exportData() {
  const exportType = getEl(ELEMENT_IDS.EXPORT_TYPE).value;
  const exportTarget = document.querySelector('input[name="exportTarget"]:checked').value;
  
  let data;
  let filename;
  
  try {
    if (exportType === 'all') {
      data = {
        settings: originalSettings,
        regexPatterns: originalPatterns,
        lengthConfig: originalConfig
      };
      filename = 'random-string-generator-settings.json';
    } else if (exportType === 'patterns') {
      data = originalPatterns;
      filename = 'regex-patterns.json';
    } else if (exportType === 'config') {
      data = originalConfig;
      filename = 'max-length-config.json';
    }
    
    const jsonString = JSON.stringify(data, null, 2);
    
    if (exportTarget === 'file') {
      // Download as file
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
      showToast(MESSAGES.EXPORT_SUCCESS, CLASS_NAMES.SUCCESS);
    } else {
      // Copy to clipboard
      await navigator.clipboard.writeText(jsonString);
      showToast(MESSAGES.EXPORT_CLIPBOARD_SUCCESS, CLASS_NAMES.SUCCESS);
    }
    
    hideExportDialog();
  } catch (error) {
    console.error('Export error:', error);
    showDialogError(ELEMENT_IDS.EXPORT_ERROR, MESSAGES.EXPORT_ERROR);
  }
}

/**
 * Handle file drop
 */
function handleFileDrop(e) {
  e.preventDefault();
  const dropzone = getEl(ELEMENT_IDS.DROPZONE);
  dropzone.classList.remove(CLASS_NAMES.DRAGOVER);
  
  const files = e.dataTransfer.files;
  if (files.length > 0) {
    const file = files[0];
    if (file.type === 'application/json' || file.name.endsWith('.json')) {
      readFile(file);
    } else {
      showDialogError(ELEMENT_IDS.IMPORT_ERROR, 'Please drop a JSON file');
    }
  }
}

/**
 * Handle file selection
 */
function handleFileSelect(e) {
  const file = e.target.files[0];
  if (file) {
    readFile(file);
  }
}

/**
 * Read file content
 */
function readFile(file) {
  const reader = new FileReader();
  reader.onload = (e) => {
    getEl(ELEMENT_IDS.JSON_INPUT).value = e.target.result;
    hideDialogError(ELEMENT_IDS.IMPORT_ERROR);
  };
  reader.onerror = () => {
    showDialogError(ELEMENT_IDS.IMPORT_ERROR, 'Failed to read file');
  };
  reader.readAsText(file);
}

// ===== THEME FUNCTIONS =====

/**
 * Toggle theme
 */
async function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute('data-theme');
  const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
  
  document.documentElement.setAttribute('data-theme', newTheme);
  
  try {
    await chrome.storage.local.set({ [STORAGE_KEYS.THEME]: newTheme });
  } catch (error) {
    console.error('Error saving theme:', error);
  }
}

/**
 * Open user manual in new tab
 */
function openUserManual() {
  chrome.tabs.create({ url: chrome.runtime.getURL('src/html/user-manual.html') });
}

// ===== EVENT LISTENERS =====

/**
 * Setup event listeners
 */
function setupEventListeners() {
  // Configuration buttons
  getEl(ELEMENT_IDS.ADD_CONFIG_BTN).addEventListener('click', addConfiguration);
  
  // Settings listeners - mark as unsaved instead of auto-save
  getEl(ELEMENT_IDS.ENABLE_LIVE_POPUP).addEventListener('change', () => {
    updateAutoFillToggle();
    tempSettings.enableLivePopup = getEl(ELEMENT_IDS.ENABLE_LIVE_POPUP).checked;
    markUnsavedChanges();
  });
  
  getEl(ELEMENT_IDS.AUTO_FILL_RANDOM_STRING).addEventListener('change', () => {
    tempSettings.autoFillRandomString = getEl(ELEMENT_IDS.AUTO_FILL_RANDOM_STRING).checked;
    markUnsavedChanges();
  });
  
  getEl(ELEMENT_IDS.SHOW_LOCATOR_RETRIEVER).addEventListener('change', () => {
    tempSettings.showLocatorRetriever = getEl(ELEMENT_IDS.SHOW_LOCATOR_RETRIEVER).checked;
    markUnsavedChanges();
  });
  
  getEl(ELEMENT_IDS.SHOW_REGEX_PATTERNS).addEventListener('change', () => {
    tempSettings.showRegexPatterns = getEl(ELEMENT_IDS.SHOW_REGEX_PATTERNS).checked;
    markUnsavedChanges();
  });
  
  getEl(ELEMENT_IDS.DEFAULT_CHAR_COUNT).addEventListener('change', () => {
    tempSettings.defaultCharCount = parseInt(getEl(ELEMENT_IDS.DEFAULT_CHAR_COUNT).value) || 10;
    markUnsavedChanges();
  });
  
  getEl(ELEMENT_IDS.DEFAULT_TEMPLATE).addEventListener('change', () => {
    tempSettings.defaultStringTemplate = getEl(ELEMENT_IDS.DEFAULT_TEMPLATE).value;
    markUnsavedChanges();
  });
  
  // Pattern buttons
  getEl(ELEMENT_IDS.ADD_PATTERN_BTN).addEventListener('click', addPattern);
  
  // Footer buttons
  getEl(ELEMENT_IDS.SAVE_ALL_BTN).addEventListener('click', saveAll);
  getEl(ELEMENT_IDS.CANCEL_ALL_BTN).addEventListener('click', cancelAll);
  
  // Import/Export buttons
  getEl(ELEMENT_IDS.IMPORT_BTN).addEventListener('click', showImportDialog);
  getEl(ELEMENT_IDS.EXPORT_BTN).addEventListener('click', showExportDialog);
  
  // Import dialog
  getEl(ELEMENT_IDS.CLOSE_IMPORT_DIALOG).addEventListener('click', hideImportDialog);
  getEl(ELEMENT_IDS.IMPORT_OVERWRITE_BTN).addEventListener('click', importOverwrite);
  getEl(ELEMENT_IDS.IMPORT_NEW_ONLY_BTN).addEventListener('click', importNewOnly);
  getEl(ELEMENT_IDS.BROWSE_FILE_BTN).addEventListener('click', () => {
    getEl(ELEMENT_IDS.FILE_INPUT).click();
  });
  getEl(ELEMENT_IDS.FILE_INPUT).addEventListener('change', handleFileSelect);
  
  // Clear import error when typing in JSON input
  getEl(ELEMENT_IDS.JSON_INPUT).addEventListener('input', () => {
    hideDialogError(ELEMENT_IDS.IMPORT_ERROR);
  });
  
  // Export dialog
  getEl(ELEMENT_IDS.CLOSE_EXPORT_DIALOG).addEventListener('click', hideExportDialog);
  getEl(ELEMENT_IDS.EXPORT_BTN2).addEventListener('click', exportData);
  getEl(ELEMENT_IDS.CANCEL_EXPORT_BTN).addEventListener('click', hideExportDialog);
  
  // Dropzone events
  const dropzone = getEl(ELEMENT_IDS.DROPZONE);
  dropzone.addEventListener('click', () => {
    getEl(ELEMENT_IDS.FILE_INPUT).click();
  });
  dropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropzone.classList.add(CLASS_NAMES.DRAGOVER);
  });
  dropzone.addEventListener('dragleave', () => {
    dropzone.classList.remove(CLASS_NAMES.DRAGOVER);
  });
  dropzone.addEventListener('drop', handleFileDrop);
  
  // Close modals when clicking outside
  getEl(ELEMENT_IDS.IMPORT_DIALOG).addEventListener('click', (e) => {
    if (e.target.id === ELEMENT_IDS.IMPORT_DIALOG) {
      hideImportDialog();
    }
  });
  getEl(ELEMENT_IDS.EXPORT_DIALOG).addEventListener('click', (e) => {
    if (e.target.id === ELEMENT_IDS.EXPORT_DIALOG) {
      hideExportDialog();
    }
  });
  
  // Theme toggle
  getEl(ELEMENT_IDS.THEME_TOGGLE).addEventListener('click', toggleTheme);
  
  // User manual button
  getEl(ELEMENT_IDS.USER_MANUAL_BTN).addEventListener('click', openUserManual);
  
  // Warn before closing with unsaved changes
  window.addEventListener('beforeunload', (e) => {
    if (hasUnsavedChanges) {
      e.preventDefault();
      e.returnValue = MESSAGES.UNSAVED_CHANGES;
      return MESSAGES.UNSAVED_CHANGES;
    }
  });
}

// ===== INITIALIZATION =====

/**
 * Initialize the landing setting page
 */
async function init() {
  await loadConfiguration();
  await loadSettings();
  await loadPatterns();
  setupEventListeners();
}

// Run initialization when DOM is loaded
document.addEventListener('DOMContentLoaded', init);
