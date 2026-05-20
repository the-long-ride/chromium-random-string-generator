/**
 * Common utility functions shared across the extension
 */
const CHAR_SETS = {
  ALPHABET: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',
  DIGITS: '0123456789',
  SPECIAL: '!@#$%^&*()_+-=[]{}|;:,.<>?"\'',
  CONTROL: '\n\t\r\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\u0008\u0009\u000D\u000A\u001B'
};

// Composite character sets
CHAR_SETS.ALPHANUMERIC = CHAR_SETS.ALPHABET + CHAR_SETS.DIGITS;
CHAR_SETS.ALPHANUMERIC_SPECIAL = CHAR_SETS.ALPHANUMERIC + CHAR_SETS.SPECIAL;
CHAR_SETS.ALPHANUMERIC_SPECIAL_CONTROL = CHAR_SETS.ALPHANUMERIC_SPECIAL + CHAR_SETS.CONTROL;
CHAR_SETS.WORD_CHARS = CHAR_SETS.ALPHABET + CHAR_SETS.DIGITS + '_';
/**
 * Get element by ID
 * @param {string} id - Element ID
 * @returns {HTMLElement|null}
 */
function getEl(id) {
  return document.getElementById(id);
}

/**
 * Constrain number within range
 * @param {number} value - Value to constrain
 * @param {number} min - Minimum value
 * @param {number} max - Maximum value
 * @returns {number}
 */
function constrainNumber(value, min = LIMITS.MIN_STRING_LENGTH, max = LIMITS.MAX_STRING_LENGTH) {
  const num = parseInt(value);
  if (isNaN(num) || num < min) return min;
  if (num > max) return max;
  return num;
}

/**
 * Show toast message
 * @param {string} message - Message to display
 * @param {string} type - Message type ('success' or 'error')
 */
function showToast(message, type = 'success') {
  const toast = getEl('toast');
  const toastMessage = getEl('toastMessage');
  
  if (!toast || !toastMessage) return;
  
  toastMessage.textContent = message;
  toast.className = `toast ${type}`;
  
  setTimeout(() => {
    toast.classList.add('show');
  }, TIMING.TOAST_SHOW_DELAY);
  
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => {
      toast.className = 'toast';
    }, TIMING.TOAST_HIDE_DELAY);
  }, TIMING.TOAST_DURATION);
}

/**
 * Get character set based on template
 */
function getCharacterSet(template) {
  const charSetMap = {
    'numeric': CHAR_SETS.DIGITS,
    'alphabet': CHAR_SETS.ALPHABET,
    'alphanumeric': CHAR_SETS.ALPHANUMERIC,
    'alphanumeric-special': CHAR_SETS.ALPHANUMERIC_SPECIAL,
    'alphanumeric-special-control': CHAR_SETS.ALPHANUMERIC_SPECIAL_CONTROL
  };

  return charSetMap[template] || CHAR_SETS.ALPHANUMERIC;
}
/**
 * Generate random string based on template
 * @param {number} length - String length
 * @param {string} template - Template name
 * @returns {string}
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

/**
 * Generate string from regex pattern
 * @param {string} pattern - Regex pattern
 * @returns {string}
 */
function generateFromRegex(pattern) {
  try {
    const RandExp = window.RandExp || (typeof RandExp !== 'undefined' ? RandExp : null);
    if (!RandExp) {
      console.error('RandExp library not loaded');
      return '';
    }
    
    const randexp = new RandExp(pattern);
    randexp.max = 20;
    return randexp.gen();
  } catch (error) {
    console.error('Error generating from regex:', error);
    return '';
  }
}

/**
 * Debounce function
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in ms
 * @returns {Function}
 */
function debounce(func, wait = TIMING.DEBOUNCE_DELAY) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * Deep clone object
 * @param {Object} obj - Object to clone
 * @returns {Object}
 */
function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

/**
 * Check if two arrays are equal
 * @param {Array} arr1 - First array
 * @param {Array} arr2 - Second array
 * @returns {boolean}
 */
function areArraysEqual(arr1, arr2) {
  if (arr1.length !== arr2.length) return false;
  return JSON.stringify(arr1) === JSON.stringify(arr2);
}

/**
 * Validate regex pattern
 * @param {string} pattern - Regex pattern to validate
 * @returns {boolean}
 */
function isValidRegex(pattern) {
  try {
    new RegExp(pattern);
    return true;
  } catch (e) {
    return false;
  }
}

/**
 * Sanitize HTML to prevent XSS
 * @param {string} str - String to sanitize
 * @returns {string}
 */
function sanitizeHTML(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

/**
 * Copy text to clipboard
 * @param {string} text - Text to copy
 * @returns {Promise<boolean>}
 */
async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (error) {
    console.error('Failed to copy to clipboard:', error);
    return false;
  }
}

/**
 * Download text as file
 * @param {string} content - File content
 * @param {string} filename - File name
 * @param {string} mimeType - MIME type
 */
function downloadFile(content, filename, mimeType = 'application/json') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Format date for filename
 * @returns {string}
 */
function getFormattedDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  return `${year}${month}${day}_${hours}${minutes}${seconds}`;
}
