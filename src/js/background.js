// ===== CONSTANTS =====
const CHAR_SETS = {  ALPHABET: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',  ALPHANUMERIC: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789',
  SPECIAL: '!@#$%^&*()_+-=[]{}|;:,.<>?"\'',
  CONTROL: '\n\t\r\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\u0008\u0009\u000D\u000A\u001B '
};

const TEMPLATES = {
  ALPHANUMERIC: 'alphanumeric',
  ALPHANUMERIC_SPECIAL: 'alphanumeric-special',
  ALPHANUMERIC_SPECIAL_CONTROL: 'alphanumeric-special-control'
};

const LIMITS = {
  MAX_STRING_LENGTH: 99999,
  MIN_STRING_LENGTH: 1,
  DEFAULT_CHAR_COUNT: 50
};

const STORAGE_KEYS = {
  SETTINGS: 'settings',
  REGEX_PATTERNS: 'regexPatterns'
};

const MESSAGES = {
  ACTIONS: {
    GET_SETTINGS: 'getSettings',
    SHOW_POPUP: 'showRandomStringPopup'
  }
};

const DEFAULT_SETTINGS = {
  enableLivePopup: false,
  autoFillRandomString: false,
  showLocatorRetriever: true,
  showRegexPatterns: true,
  defaultCharCount: LIMITS.DEFAULT_CHAR_COUNT,
  defaultStringTemplate: TEMPLATES.ALPHANUMERIC_SPECIAL
};

const DEFAULT_PATTERNS = [
  {
    name: 'Shortest email',
    regex: '^[a-zA-Z0-9_%+-]@[a-zA-Z0-9.-]\\.[a-zA-Z]{2}$'
  },
  {
    name: 'Email (7@4.3)',
    regex: '^[a-zA-Z0-9_%+-][a-zA-Z0-9._%+-]{6}@[a-zA-Z0-9.-]{4}\\.[a-zA-Z]{3}$'
  },
  {
    name: 'Standard US Phone No.',
    regex: '[2-9]\\d{2}-[2-9]\\d{2}-\\d{4}'
  },
  {
    name: 'US Phone [#*10 x####]',
    regex: '[2-9]\\d{2}-[2-9]\\d{2}-\\d{4} x\\d{4}'
  },
  {
    name: 'ZIP Code',
    regex: '\\d{5}'
  },
  {
    name: 'CD Price < $99k',
    regex: '[1-9]\\d{,4}\\.\\d{2}'
  }
];

const CONTEXT_MENU = {
  ID: 'generateRandomString',
  TITLE: 'Open Random String Generator',
  CONTEXTS: ['editable']
};

// ===== UTILITY FUNCTIONS =====

/**
 * Get character set based on template
 */
function getCharacterSet(template) {
  const charSetMap = {
    'alphabet': CHAR_SETS.ALPHABET,
    [TEMPLATES.ALPHANUMERIC]: CHAR_SETS.ALPHANUMERIC,
    [TEMPLATES.ALPHANUMERIC_SPECIAL]: CHAR_SETS.ALPHANUMERIC_SPECIAL,
    [TEMPLATES.ALPHANUMERIC_SPECIAL_CONTROL]: CHAR_SETS.ALPHANUMERIC_SPECIAL_CONTROL
  };
  
  return charSetMap[template] || CHAR_SETS.ALPHANUMERIC;
}

/**
 * Generate random string based on template
 */
function generateRandomString(length, template = TEMPLATES.ALPHANUMERIC) {
  if (length <= 0 || length > LIMITS.MAX_STRING_LENGTH) {
    return '';
  }

  const chars = getCharacterSet(template);
  let result = '';
  
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  
  return result;
}

// ===== STORAGE FUNCTIONS =====

/**
 * Get settings from storage (merged with defaults for backward compatibility)
 */
async function getSettings() {
  const result = await chrome.storage.local.get([STORAGE_KEYS.SETTINGS]);
  const storedSettings = result[STORAGE_KEYS.SETTINGS];
  
  // Merge stored settings with defaults to ensure new properties are included
  return storedSettings ? { ...DEFAULT_SETTINGS, ...storedSettings } : DEFAULT_SETTINGS;
}

/**
 * Initialize default settings
 */
async function initializeDefaultSettings() {
  const settings = await getSettings();
  await chrome.storage.local.set({ [STORAGE_KEYS.SETTINGS]: settings });
}

/**
 * Initialize default regex patterns
 */
async function initializeDefaultPatterns() {
  const result = await chrome.storage.local.get([STORAGE_KEYS.REGEX_PATTERNS]);
  
  if (!result[STORAGE_KEYS.REGEX_PATTERNS] || result[STORAGE_KEYS.REGEX_PATTERNS].length === 0) {
    await chrome.storage.local.set({ 
      [STORAGE_KEYS.REGEX_PATTERNS]: DEFAULT_PATTERNS 
    });
  }
}

// ===== EXTENSION LIFECYCLE =====

/**
 * Create context menu
 */
function createContextMenu() {
  chrome.contextMenus.create({
    id: CONTEXT_MENU.ID,
    title: CONTEXT_MENU.TITLE,
    contexts: CONTEXT_MENU.CONTEXTS
  });
}

/**
 * Handle extension installation
 */
async function handleInstall() {
  console.log('Random String Generator installed');
  await initializeDefaultSettings();
  await initializeDefaultPatterns();
  createContextMenu();
}

/**
 * Handle context menu click
 */
async function handleContextMenuClick(info, tab) {
  if (info.menuItemId !== CONTEXT_MENU.ID || !tab?.id) {
    return;
  }
  
  const settings = await getSettings();
  const randomString = generateRandomString(
    settings.defaultCharCount,
    settings.defaultStringTemplate
  );
  
  // Send to content script to show popup
  chrome.tabs.sendMessage(tab.id, {
    action: MESSAGES.ACTIONS.SHOW_POPUP,
    randomString: randomString,
    settings: settings
  });
}

/**
 * Handle messages from content script
 */
async function handleMessage(request, sender, sendResponse) {
  if (request.action === MESSAGES.ACTIONS.GET_SETTINGS) {
    const settings = await getSettings();
    sendResponse({ settings });
  }
}

// ===== INITIALIZE EVENT LISTENERS =====
chrome.runtime.onInstalled.addListener(handleInstall);
chrome.contextMenus.onClicked.addListener(handleContextMenuClick);
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  handleMessage(request, sender, sendResponse);
  return true; // Keep message channel open for async response
});
