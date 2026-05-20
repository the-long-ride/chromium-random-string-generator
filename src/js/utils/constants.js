// ===== CHARACTER SETS =====
const CHAR_SETS = {
  NUMERIC: '0123456789',
  ALPHABET: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',
  ALPHANUMERIC: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789',
  SPECIAL: '!@#$%^&*()_+-=[]{}|;:,.<>?"\'',
  CONTROL: '\n\t\r\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\u0008\u0009\u000D\u000A\u001B '
};

// ===== STRING TEMPLATES =====
const TEMPLATES = {
  NUMERIC: 'numeric',
  ALPHABET: 'alphabet',
  ALPHANUMERIC: 'alphanumeric',
  ALPHANUMERIC_SPECIAL: 'alphanumeric-special',
  ALPHANUMERIC_SPECIAL_CONTROL: 'alphanumeric-special-control'
};

// ===== LIMITS =====
const LIMITS = {
  MAX_STRING_LENGTH: 99999,
  MIN_STRING_LENGTH: 1,
  DEFAULT_CHAR_COUNT: 50,
  MIN_LENGTH: 1,
  MAX_LENGTH: 99999
};

// ===== STORAGE KEYS =====
const STORAGE_KEYS = {
  SETTINGS: 'settings',
  THEME: 'theme',
  REGEX_PATTERNS: 'regexPatterns',
  LENGTH_CONFIG: 'lengthConfig'
};

// ===== MESSAGE ACTIONS =====
const MESSAGE_ACTIONS = {
  GET_SETTINGS: 'getSettings',
  SHOW_POPUP: 'showRandomStringPopup',
  GENERATE_STRING: 'generateRandomString'
};

// ===== THEMES =====
const THEMES = {
  LIGHT: 'light',
  DARK: 'dark'
};

// ===== TIMING =====
const TIMING = {
  TOAST_SHOW_DELAY: 10,
  TOAST_DURATION: 3000,
  TOAST_HIDE_DELAY: 400,
  DEBOUNCE_DELAY: 300,
  COPY_FEEDBACK_DURATION: 800
};

// ===== DEFAULT SETTINGS =====
const DEFAULT_SETTINGS = {
  enableLivePopup: true,
  autoFillRandomString: false,
  showLocatorRetriever: false,
  showRegexPatterns: true,
  defaultCharCount: LIMITS.DEFAULT_CHAR_COUNT,
  defaultStringTemplate: TEMPLATES.ALPHANUMERIC_SPECIAL
};

// ===== DEFAULT REGEX PATTERNS =====
const DEFAULT_PATTERNS = [
  {
    "name": "Shortest email",
    "regex": "^[a-zA-Z0-9_%+-]@[a-zA-Z0-9.-]\\.[a-zA-Z]{2}$"
  },
  {
    "name": "Standard email",
    "regex": "^[a-zA-Z0-9_%+-][a-zA-Z0-9._%+-]{6}@[a-zA-Z0-9.-]{4}\\.[a-zA-Z]{3}$"
  },
  {
    "name": "Longest email",
    "regex": "^[a-zA-Z0-9_%+-][a-zA-Z0-9._%+-]{245}@[a-zA-Z0-9.-]{5}\\.[a-zA-Z]{3}$"
  },
  {
    "name": "Let's add new pattern",
    "regex": "Your work will be faster"
  }
];

// ===== CONTEXT MENU =====
const CONTEXT_MENU = {
  ID: 'generateRandomString',
  TITLE: 'Open Random String Generator',
  CONTEXTS: ['editable']
};

// ===== MESSAGES =====
const MESSAGES = {
  // Success messages
  SETTINGS_SAVED: 'Settings saved successfully',
  PATTERNS_SAVED: 'Patterns saved successfully',
  CONFIG_SAVED: 'Configuration saved successfully',
  CHANGES_CANCELLED: 'Changes cancelled',
  IMPORTED_SUCCESS: 'Settings imported successfully',
  EXPORTED_SUCCESS: 'Settings exported successfully',
  COPIED_SUCCESS: 'Copied to clipboard',
  
  // Error messages
  THEME_CHANGE_FAILED: 'Failed to change theme',
  SETTINGS_LOAD_FAILED: 'Failed to load settings',
  PATTERNS_LOAD_FAILED: 'Failed to load patterns',
  CONFIG_LOAD_FAILED: 'Failed to load configuration',
  PATTERN_ADD_FAILED: 'Failed to add pattern',
  PATTERN_SAVE_FAILED: 'Failed to save patterns',
  CONFIG_SAVE_FAILED: 'Failed to save configuration',
  CANCEL_FAILED: 'Failed to cancel changes',
  SETTINGS_SAVE_FAILED: 'Failed to save settings',
  IMPORT_FAILED: 'Failed to import settings',
  EXPORT_FAILED: 'Failed to export settings',
  COPY_FAILED: 'Failed to copy to clipboard',
  
  // Validation messages
  DUPLICATE_PATTERN_NAMES: 'Failure: Each pattern must have a unique name',
  INCOMPLETE_PATTERN: 'Failure: All fields must be filled',
  DUPLICATE_CONFIG_LOCATORS: 'Failure: Each locator must be unique',
  INCOMPLETE_CONFIG: 'Failure: All fields must be filled',
  INVALID_LENGTH: 'Length must be between 1 and 99999',
  
  // Save prompts
  UNSAVED_CHANGES: 'You have unsaved changes. Do you want to save them?',
  SAVE_FAILED: 'Failed to save changes'
};
