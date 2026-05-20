/**
 * Storage utility functions for Chrome extension
 */

/**
 * Get data from chrome.storage.local
 * @param {string|string[]|null} keys - Keys to retrieve
 * @returns {Promise<Object>}
 */
async function getStorage(keys) {
  return new Promise((resolve) => {
    chrome.storage.local.get(keys, resolve);
  });
}

/**
 * Set data in chrome.storage.local
 * @param {Object} items - Items to store
 * @returns {Promise<void>}
 */
async function setStorage(items) {
  return new Promise((resolve) => {
    chrome.storage.local.set(items, resolve);
  });
}

/**
 * Remove data from chrome.storage.local
 * @param {string|string[]} keys - Keys to remove
 * @returns {Promise<void>}
 */
async function removeStorage(keys) {
  return new Promise((resolve) => {
    chrome.storage.local.remove(keys, resolve);
  });
}

/**
 * Clear all data from chrome.storage.local
 * @returns {Promise<void>}
 */
async function clearStorage() {
  return new Promise((resolve) => {
    chrome.storage.local.clear(resolve);
  });
}

/**
 * Get settings with defaults merged
 * @returns {Promise<Object>}
 */
async function getSettings() {
  try {
    const data = await getStorage(STORAGE_KEYS.SETTINGS);
    return { ...DEFAULT_SETTINGS, ...data[STORAGE_KEYS.SETTINGS] };
  } catch (error) {
    console.error('Error getting settings:', error);
    return DEFAULT_SETTINGS;
  }
}

/**
 * Save settings
 * @param {Object} settings - Settings object
 * @returns {Promise<boolean>}
 */
async function saveSettings(settings) {
  try {
    await setStorage({ [STORAGE_KEYS.SETTINGS]: settings });
    return true;
  } catch (error) {
    console.error('Error saving settings:', error);
    return false;
  }
}

/**
 * Get regex patterns
 * @returns {Promise<Array>}
 */
async function getRegexPatterns() {
  try {
    const data = await getStorage(STORAGE_KEYS.REGEX_PATTERNS);
    return data[STORAGE_KEYS.REGEX_PATTERNS] || DEFAULT_PATTERNS;
  } catch (error) {
    console.error('Error getting patterns:', error);
    return DEFAULT_PATTERNS;
  }
}

/**
 * Save regex patterns
 * @param {Array} patterns - Patterns array
 * @returns {Promise<boolean>}
 */
async function saveRegexPatterns(patterns) {
  try {
    await setStorage({ [STORAGE_KEYS.REGEX_PATTERNS]: patterns });
    return true;
  } catch (error) {
    console.error('Error saving patterns:', error);
    return false;
  }
}

/**
 * Get length configuration
 * @returns {Promise<Array>}
 */
async function getLengthConfig() {
  try {
    const data = await getStorage(STORAGE_KEYS.LENGTH_CONFIG);
    return data[STORAGE_KEYS.LENGTH_CONFIG] || [];
  } catch (error) {
    console.error('Error getting config:', error);
    return [];
  }
}

/**
 * Save length configuration
 * @param {Array} config - Configuration array
 * @returns {Promise<boolean>}
 */
async function saveLengthConfig(config) {
  try {
    await setStorage({ [STORAGE_KEYS.LENGTH_CONFIG]: config });
    return true;
  } catch (error) {
    console.error('Error saving config:', error);
    return false;
  }
}

/**
 * Get theme preference
 * @returns {Promise<string>}
 */
async function getTheme() {
  try {
    const data = await getStorage(STORAGE_KEYS.THEME);
    return data[STORAGE_KEYS.THEME] || THEMES.LIGHT;
  } catch (error) {
    console.error('Error getting theme:', error);
    return THEMES.LIGHT;
  }
}

/**
 * Save theme preference
 * @param {string} theme - Theme name
 * @returns {Promise<boolean>}
 */
async function saveTheme(theme) {
  try {
    await setStorage({ [STORAGE_KEYS.THEME]: theme });
    return true;
  } catch (error) {
    console.error('Error saving theme:', error);
    return false;
  }
}
