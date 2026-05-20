// ===== CONSTANTS =====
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

const LIMITS = {
  MAX_STRING_LENGTH: 99999,
  MIN_STRING_LENGTH: 1,
  DEFAULT_CHAR_COUNT: 50,
  QUANTIFIER_MAX_REPEAT: 3
};

const STORAGE_KEYS = {
  LENGTH_CONFIG: 'lengthConfig',
  REGEX_PATTERNS: 'regexPatterns'
};

const ELEMENT_IDS = {
  POPUP: 'random-string-popup',
  PATTERNS_LIST: 'patternsList'
};

const CLASS_NAMES = {
  POPUP_HEADER: 'popup-header',
  POPUP_BODY: 'popup-body',
  CLOSE_BTN: 'close-btn',
  TEMPLATE_ROW: 'template-row',
  ACTION_ROW: 'action-row',
  FIELD_LABEL: 'field-label',
  STRING_TEMPLATE: 'string-template',
  CHAR_COUNT: 'char-count',
  FILL_BTN: 'fill-btn',
  PATTERNS_LIST: 'patterns-list',
  PATTERNS_HEADER: 'patterns-header',
  PATTERNS_CONTAINER: 'patterns-container',
  PATTERN_BTN: 'pattern-btn',
  LOCATOR_SECTION: 'locator-section',
  LOCATOR_HEADER: 'locator-header',
  LOCATOR_ROW: 'locator-row',
  LOCATOR_LABEL: 'locator-label',
  LOCATOR_VALUE: 'locator-value',
  COPY_BTN: 'copy-btn'
};

// ===== STATE =====
let currentInputElement = null;
let currentPopup = null;

// ===== STRING GENERATION FUNCTIONS =====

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
 * Generate random string
 */
function generateRandomString(length, template = 'alphanumeric') {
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
 * Expand character class like [a-z] or [A-Z0-9]
 */
function expandCharClass(charClass) {
  let chars = '';
  let i = 0;

  while (i < charClass.length) {
    if (i + 2 < charClass.length && charClass[i + 1] === '-') {
      // Range like a-z
      const start = charClass.charCodeAt(i);
      const end = charClass.charCodeAt(i + 2);
      for (let code = start; code <= end; code++) {
        chars += String.fromCharCode(code);
      }
      i += 3;
    } else {
      chars += charClass[i];
      i++;
    }
  }

  return chars || 'a';
}

/**
 * Generate string from regex pattern
 */
function generateFromRegex(regex, length) {
  try {
    // Remove start (^) and end ($) anchors from the pattern
    let pattern = regex.replace(/^\^/, '').replace(/\$$/, '');
    let result = '';
    let i = 0;

    // Iterate through the pattern until we reach the desired length
    while (i < pattern.length && result.length < length) {
      const char = pattern[i];
      let generatedPart = '';

      // Handle escaped characters (e.g., \d, \w, \.)
      if (char === '\\' && i + 1 < pattern.length) {
        const next = pattern[i + 1];
        if (next === '.') {
          // Literal dot
          generatedPart = '.';
        } else if (next === 'd') {
          // Digit (0-9)
          generatedPart = () => String.fromCharCode(48 + Math.floor(Math.random() * 10));
        } else if (next === 'w') {
          // Word character (alphanumeric + underscore)
          generatedPart = () => CHAR_SETS.WORD_CHARS[Math.floor(Math.random() * CHAR_SETS.WORD_CHARS.length)];
        } else {
          // Other escaped characters (literal)
          generatedPart = next;
        }
        i += 2;
      } else if (char === '(') {
        // Group - find matching closing parenthesis
        let depth = 1;
        let closeIndex = i + 1;
        while (closeIndex < pattern.length && depth > 0) {
          if (pattern[closeIndex] === '\\') {
            closeIndex += 2; // Skip escaped characters
            continue;
          }
          if (pattern[closeIndex] === '(') depth++;
          if (pattern[closeIndex] === ')') depth--;
          closeIndex++;
        }

        if (depth === 0) {
          // Extract group content and generate recursively
          const groupContent = pattern.substring(i + 1, closeIndex - 1);
          generatedPart = () => generateFromRegex(groupContent, length - result.length);
          i = closeIndex;
        } else {
          // Unmatched parenthesis, treat as literal
          generatedPart = char;
          i++;
        }
      } else if (char === '[') {
        // Character class (e.g., [a-z], [A-Z0-9])
        const closeIndex = pattern.indexOf(']', i);
        if (closeIndex !== -1) {
          const charClass = pattern.substring(i + 1, closeIndex);
          const chars = expandCharClass(charClass);
          generatedPart = () => chars[Math.floor(Math.random() * chars.length)];
          i = closeIndex + 1;
        } else {
          generatedPart = char;
          i++;
        }
      } else if (char === '.') {
        // Any character (using alphanumeric set)
        generatedPart = () => CHAR_SETS.ALPHANUMERIC[Math.floor(Math.random() * CHAR_SETS.ALPHANUMERIC.length)];
        i++;
      } else if (char === '+' || char === '*' || char === '?' || char === '{') {
        // Skip standalone quantifiers (will be handled after the character)
        i++;
        continue;
      } else {
        // Literal character
        generatedPart = char;
        i++;
      }

      // Handle quantifiers after the character
      if (i < pattern.length && pattern[i] === '{') {
        // Exact or range quantifier (e.g., {3}, {2,5})
        const closeIndex = pattern.indexOf('}', i);
        if (closeIndex !== -1) {
          const quantifierStr = pattern.substring(i + 1, closeIndex);
          const parts = quantifierStr.split(',');
          const min = parseInt(parts[0]) || 1;
          const max = parts[1] !== undefined ? (parts[1] === '' ? min + 5 : parseInt(parts[1])) : min;
          const count = min + Math.floor(Math.random() * (max - min + 1));

          // Generate the character 'count' times
          for (let j = 0; j < count && result.length < length; j++) {
            result += typeof generatedPart === 'function' ? generatedPart() : generatedPart;
          }
          i = closeIndex + 1;
        } else {
          result += typeof generatedPart === 'function' ? generatedPart() : generatedPart;
        }
      } else if (i < pattern.length && (pattern[i] === '+' || pattern[i] === '*')) {
        // + (one or more) or * (zero or more)
        const isPlus = pattern[i] === '+';
        const min = isPlus ? 1 : 0;
        const count = min + Math.floor(Math.random() * (LIMITS.QUANTIFIER_MAX_REPEAT - min + 1));

        // Generate the character 'count' times
        for (let j = 0; j < count && result.length < length; j++) {
          result += typeof generatedPart === 'function' ? generatedPart() : generatedPart;
        }
        i++;
      } else {
        // No quantifier, generate once
        result += typeof generatedPart === 'function' ? generatedPart() : generatedPart;
      }
    }

    // Fallback to random alphanumeric if result is empty
    return result || generateRandomString(length, 'alphanumeric');
  } catch (e) {
    console.error('Error generating from regex:', e);
    return generateRandomString(length, 'alphanumeric');
  }
}

// ===== POPUP UI FUNCTIONS =====

/**
 * Get element locators (testId and querySelector)
 */
function getElementLocators(inputElement) {
  // Get field identifiers
  const testId = inputElement.getAttribute('data-testid') || inputElement.id || '';

  // Build querySelector - only if element doesn't have data-testid
  let querySelector = '';
  if (inputElement.id) {
    querySelector = `#${inputElement.id}`;
  } else if (!inputElement.getAttribute('data-testid')) {
    // Try to find id or data-testid in parent hierarchy (up to 7 levels)
    let element = inputElement.parentElement;
    let foundId = '';
    let foundTestId = '';
    let levelsUp = 0;
    const pathElements = [];

    for (let i = 0; i < 7 && element; i++) {
      pathElements.push(element);
      if (!foundId && element.id) {
        foundId = element.id;
        levelsUp = i + 1;
      }
      if (!foundTestId && element.getAttribute('data-testid')) {
        foundTestId = element.getAttribute('data-testid');
        levelsUp = i + 1;
        break;
      }
      element = element.parentElement;
    }

    if (foundId || foundTestId) {
      // Build selector using parent's id or data-testid with exact path
      const parentSelector = foundId ? `#${foundId}` : `[data-testid="${foundTestId}"]`;
      const pathParts = [parentSelector];

      // Add each level in the path
      for (let i = levelsUp - 2; i >= 0; i--) {
        pathParts.push(pathElements[i].tagName.toLowerCase());
      }

      // Add the input element itself
      const tagName = inputElement.tagName.toLowerCase();
      let inputSelector = tagName;

      // Add more specificity if needed - use single quotes to avoid HTML attribute conflicts
      const inputType = inputElement.getAttribute('type');
      if (inputType) {
        inputSelector += `[type='${inputType}']`;
      }
      const inputName = inputElement.getAttribute('name');
      if (inputName) {
        inputSelector += `[name='${inputName}']`;
      }

      pathParts.push(inputSelector);
      querySelector = pathParts.join(' > ');
    }
  }

  return { testId, querySelector };
}

/**
 * Create popup HTML structure
 */
function createPopupHTML(settings, defaultCharCount, locators = null) {
  // Generate locator section HTML if showLocatorRetriever is enabled and locators are provided
  let locatorSectionHTML = '';
  if (settings.showLocatorRetriever && locators) {
    const copySvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 115.77 122.88" style="enable-background:new 0 0 115.77 122.88" xml:space="preserve"><style type="text/css">.st0{fill-rule:evenodd;clip-rule:evenodd;}</style><g><path class="st0" d="M89.62,13.96v7.73h12.19h0.01v0.02c3.85,0.01,7.34,1.57,9.86,4.1c2.5,2.51,4.06,5.98,4.07,9.82h0.02v0.02 v73.27v0.01h-0.02c-0.01,3.84-1.57,7.33-4.1,9.86c-2.51,2.5-5.98,4.06-9.82,4.07v0.02h-0.02h-61.7H40.1v-0.02 c-3.84-0.01-7.34-1.57-9.86-4.1c-2.5-2.51-4.06-5.98-4.07-9.82h-0.02v-0.02V92.51H13.96h-0.01v-0.02c-3.84-0.01-7.34-1.57-9.86-4.1 c-2.5-2.51-4.06-5.98-4.07-9.82H0v-0.02V13.96v-0.01h0.02c0.01-3.85,1.58-7.34,4.1-9.86c2.51-2.5,5.98-4.06,9.82-4.07V0h0.02h61.7 h0.01v0.02c3.85,0.01,7.34,1.57,9.86,4.1c2.5,2.51,4.06,5.98,4.07,9.82h0.02V13.96L89.62,13.96z M79.04,21.69v-7.73v-0.02h0.02 c0-0.91-0.39-1.75-1.01-2.37c-0.61-0.61-1.46-1-2.37-1v0.02h-0.01h-61.7h-0.02v-0.02c-0.91,0-1.75,0.39-2.37,1.01 c-0.61,0.61-1,1.46-1,2.37h0.02v0.01v64.59v0.02h-0.02c0,0.91,0.39,1.75,1.01,2.37c0.61,0.61,1.46,1,2.37,1v-0.02h0.01h12.19V35.65 v-0.01h0.02c0.01-3.85,1.58-7.34,4.1-9.86c2.51-2.5,5.98-4.06,9.82-4.07v-0.02h0.02H79.04L79.04,21.69z M105.18,108.92V35.65v-0.02 h0.02c0-0.91-0.39-1.75-1.01-2.37c-0.61-0.61-1.46-1-2.37-1v0.02h-0.01h-61.7h-0.02v-0.02c-0.91,0-1.75,0.39-2.37,1.01 c-0.61,0.61-1,1.46-1,2.37h0.02v0.01v73.27v0.02h-0.02c0,0.91,0.39,1.75,1.01,2.37c0.61,0.61,1.46,1,2.37,1v-0.02h0.01h61.7h0.02 v0.02c0.91,0,1.75-0.39,2.37-1.01c0.61-0.61,1-1.46,1-2.37h-0.02V108.92L105.18,108.92z"/></g></svg>`;
    
    locatorSectionHTML = `
      <div class="${CLASS_NAMES.LOCATOR_SECTION}">
        <div class="${CLASS_NAMES.LOCATOR_HEADER}">Locator retriever:</div>
        <div class="${CLASS_NAMES.LOCATOR_ROW}">
          <span class="${CLASS_NAMES.LOCATOR_LABEL}">Test ID:</span>
          <span class="${CLASS_NAMES.LOCATOR_VALUE}" title="${locators.testId || 'N/A'}">${locators.testId || 'N/A'}</span>
          <button class="${CLASS_NAMES.COPY_BTN}" data-copy="${locators.testId || ''}" title="Copy test ID">
            ${copySvg}
          </button>
        </div>
        <div class="${CLASS_NAMES.LOCATOR_ROW}">
          <span class="${CLASS_NAMES.LOCATOR_LABEL}">Selector:</span>
          <span class="${CLASS_NAMES.LOCATOR_VALUE}" title="${locators.querySelector || 'N/A'}">${locators.querySelector || 'N/A'}</span>
          <button class="${CLASS_NAMES.COPY_BTN}" data-copy="${locators.querySelector || ''}" title="Copy selector">
            ${copySvg}
          </button>
        </div>
      </div>
    `;
  }

  return `
    <div class="${CLASS_NAMES.POPUP_HEADER}">
      <span>Generate random string</span>
      <button class="${CLASS_NAMES.CLOSE_BTN}">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
          <path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708z"/>
        </svg>
      </button>
    </div>
    <div class="${CLASS_NAMES.POPUP_BODY}">
      <div class="${CLASS_NAMES.TEMPLATE_ROW}">
        <label class="${CLASS_NAMES.FIELD_LABEL}">Template:</label>
        <select class="${CLASS_NAMES.STRING_TEMPLATE}" title="Select character set for random string">
        
          <option value="alphanumeric" ${settings.defaultStringTemplate === 'alphabet' ? 'selected' : ''}>Alphabet</option>
          <option value="numeric" ${settings.defaultStringTemplate === 'numeric' ? 'selected' : ''}>Numeric</option>
          <option value="alphanumeric" ${settings.defaultStringTemplate === 'alphanumeric' ? 'selected' : ''}>Alphabet & numeric</option>
          <option value="alphanumeric-special" ${settings.defaultStringTemplate === 'alphanumeric-special' ? 'selected' : ''}>Alphabet, numeric & symbols</option>
          <option value="alphanumeric-special-control" ${settings.defaultStringTemplate === 'alphanumeric-special-control' ? 'selected' : ''}>Alpha, num, sym & control characters</option>
        </select>
      </div>
      <div class="${CLASS_NAMES.ACTION_ROW}">
        <label class="${CLASS_NAMES.FIELD_LABEL}">Length:</label>
        <input type="number" class="${CLASS_NAMES.CHAR_COUNT}" title="How many chars will be generated (for random string only)" min="${LIMITS.MIN_STRING_LENGTH}" max="${LIMITS.MAX_STRING_LENGTH}" value="${defaultCharCount}" />
        <button class="${CLASS_NAMES.FILL_BTN}" title="Enter a new random string">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 122.88 72.42" style="enable-background:new 0 0 122.88 72.42" xml:space="preserve">
            <g>
              <path fill="currentColor" d="M24.59,22.47h15.05v4.12h-9.41v3.07h8.72v3.93h-8.72v3.79h9.69v4.36H24.59V22.47L24.59,22.47z M15.29,0h92.29 c4.21,0,8.03,1.72,10.8,4.49c2.77,2.77,4.49,6.6,4.49,10.8v41.83c0,4.2-1.72,8.02-4.5,10.8c-2.77,2.77-6.6,4.5-10.8,4.5H15.29 c-4.2,0-8.03-1.72-10.8-4.5C1.72,65.16,0,61.33,0,57.13V15.29c0-4.21,1.72-8.03,4.49-10.8C7.26,1.72,11.09,0,15.29,0L15.29,0z M3.29,51.46C3.86,53.6,5,55.52,6.53,57.05c2.25,2.25,5.35,3.65,8.77,3.65h92.3c0.14,0,0.27,0,0.41-0.01l0.85-0.06 c2.91-0.3,5.54-1.61,7.51-3.58c1.53-1.53,2.66-3.45,3.23-5.59V15.29c0-3.29-1.35-6.29-3.53-8.47c-2.18-2.18-5.17-3.53-8.47-3.53 H15.29c-3.3,0-6.3,1.35-8.47,3.53C4.64,9,3.29,12,3.29,15.29V51.46L3.29,51.46z M42.63,27.77h4.71v2.27 c0.7-0.93,1.41-1.6,2.13-1.99c0.72-0.4,1.59-0.6,2.63-0.6c1.4,0,2.49,0.44,3.28,1.32c0.79,0.88,1.18,2.24,1.18,4.08v8.88h-5.09 v-7.68c0-0.88-0.15-1.5-0.46-1.86c-0.31-0.36-0.73-0.55-1.28-0.55c-0.61,0-1.1,0.25-1.48,0.74c-0.38,0.49-0.57,1.37-0.57,2.64v6.71 h-5.06V27.77L42.63,27.77z M65.69,22.47v5.3h2.77v3.93h-2.77v4.94c0,0.59,0.06,0.99,0.16,1.18c0.17,0.3,0.46,0.44,0.87,0.44 c0.37,0,0.89-0.11,1.57-0.34l0.37,3.7c-1.25,0.29-2.42,0.44-3.5,0.44c-1.26,0-2.19-0.17-2.78-0.51c-0.59-0.34-1.03-0.86-1.32-1.56 c-0.28-0.7-0.43-1.82-0.43-3.38v-4.91h-1.86v-3.93h1.86v-2.56L65.69,22.47L65.69,22.47z M85.52,36.08H75.37 c0.09,0.86,0.31,1.5,0.66,1.92c0.49,0.61,1.13,0.91,1.92,0.91c0.5,0,0.97-0.13,1.42-0.39c0.28-0.17,0.57-0.46,0.89-0.87l4.98,0.48 c-0.76,1.4-1.68,2.41-2.76,3.01c-1.08,0.61-2.62,0.91-4.64,0.91c-1.75,0-3.12-0.26-4.13-0.78c-1-0.52-1.83-1.35-2.49-2.48 c-0.66-1.14-0.99-2.47-0.99-4.01c0-2.18,0.66-3.95,1.98-5.3c1.32-1.35,3.15-2.03,5.47-2.03c1.89,0,3.38,0.31,4.47,0.91 c1.09,0.61,1.93,1.48,2.5,2.63c0.57,1.15,0.86,2.64,0.86,4.49V36.08L85.52,36.08z M80.38,33.52c-0.1-1.04-0.36-1.78-0.79-2.23 c-0.43-0.45-0.99-0.67-1.69-0.67c-0.81,0-1.45,0.34-1.93,1.02c-0.31,0.42-0.5,1.05-0.59,1.89H80.38L80.38,33.52z M87.89,27.77h4.74 v2.28c0.46-0.99,0.93-1.67,1.41-2.04c0.49-0.37,1.08-0.56,1.8-0.56c0.75,0,1.57,0.25,2.45,0.74l-1.57,3.8 c-0.6-0.26-1.07-0.39-1.42-0.39c-0.66,0-1.18,0.29-1.54,0.87c-0.52,0.82-0.78,2.34-0.78,4.58v4.69h-5.09V27.77L87.89,27.77z"/>
            </g>
          </svg>
        </button>
      </div>
      ${locatorSectionHTML}
      <div class="${CLASS_NAMES.PATTERNS_LIST}" id="${ELEMENT_IDS.PATTERNS_LIST}">
        <!-- Regex patterns will be added here -->
      </div>
    </div>
  `;
}

/**
 * Setup popup event listeners
 */
function setupPopupEventListeners(popup) {
  // Close button
  popup.querySelector(`.${CLASS_NAMES.CLOSE_BTN}`).addEventListener('click', removePopup);

  // Char count input validation
  const charCountInput = popup.querySelector(`.${CLASS_NAMES.CHAR_COUNT}`);
  charCountInput.addEventListener('input', (e) => {
    const value = parseInt(e.target.value);
    if (value < LIMITS.MIN_STRING_LENGTH) e.target.value = LIMITS.MIN_STRING_LENGTH;
    if (value > LIMITS.MAX_STRING_LENGTH) e.target.value = LIMITS.MAX_STRING_LENGTH;
  });

  const fillRandomStringButton = popup.querySelector(`.${CLASS_NAMES.FILL_BTN}`);
  // Fill button
  fillRandomStringButton.addEventListener('click', (e) => {
    const template = popup.querySelector(`.${CLASS_NAMES.STRING_TEMPLATE}`).value;
    let length = parseInt(popup.querySelector(`.${CLASS_NAMES.CHAR_COUNT}`).value) || LIMITS.DEFAULT_CHAR_COUNT;

    if (length < LIMITS.MIN_STRING_LENGTH) length = LIMITS.MIN_STRING_LENGTH;
    if (length > LIMITS.MAX_STRING_LENGTH) length = LIMITS.MAX_STRING_LENGTH;

    const newString = generateRandomString(length, template);

    if (currentInputElement) {
      dispatchInputEvents(currentInputElement, newString);
    }

    fillRandomStringButton.blur();
  });

  // Copy buttons for locator values
  const copyButtons = popup.querySelectorAll(`.${CLASS_NAMES.COPY_BTN}`);
  copyButtons.forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const textToCopy = btn.getAttribute('data-copy');
      if (textToCopy) {
        try {
          await navigator.clipboard.writeText(textToCopy);
          // Visual feedback - show checkmark SVG
          const originalHTML = btn.innerHTML;
          btn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 122.881 89.842" style="width: 13px; height: 13px; fill: currentColor;"><g><path d="M1.232,55.541c-1.533-1.388-1.652-3.756-0.265-5.289c1.388-1.534,3.756-1.652,5.29-0.265l34.053,30.878l76.099-79.699 c1.429-1.501,3.804-1.561,5.305-0.132c1.502,1.428,1.561,3.803,0.133,5.305L43.223,88.683l-0.005-0.005 c-1.396,1.468-3.716,1.563-5.227,0.196L1.232,55.541L1.232,55.541z"/></g></svg>';
          btn.style.opacity = '0.6';
          setTimeout(() => {
            btn.innerHTML = originalHTML;
            btn.style.opacity = '1';
          }, 800);
        } catch (err) {
          console.error('Failed to copy text:', err);
        }
      }
    });
  });
}

/**
 * Load and display regex patterns in popup
 */
function loadRegexPatterns(popup, settings, onComplete) {
  // Check if showRegexPatterns is enabled
  if (!settings.showRegexPatterns) {
    const patternsList = popup.querySelector(`#${ELEMENT_IDS.PATTERNS_LIST}`);
    if (patternsList) {
      patternsList.style.display = 'none';
    }
    if (onComplete) {
      onComplete();
    }
    return;
  }

  chrome.storage.local.get([STORAGE_KEYS.REGEX_PATTERNS], (result) => {
    const patternsList = popup.querySelector(`#${ELEMENT_IDS.PATTERNS_LIST}`);
    const patterns = result[STORAGE_KEYS.REGEX_PATTERNS] || [];
    const validPatterns = patterns?.filter(p => p.name && p.regex);

    if (patterns.length > 0 && validPatterns && validPatterns.length > 0) {
      const patternsHeader = document.createElement('div');
      patternsHeader.className = CLASS_NAMES.PATTERNS_HEADER;
      patternsHeader.textContent = 'Generate string from regex patterns below (click to insert):';
      patternsList.appendChild(patternsHeader);

      const patternsContainer = document.createElement('div');
      patternsContainer.className = CLASS_NAMES.PATTERNS_CONTAINER;

      validPatterns.forEach((pattern) => {
        const patternBtn = document.createElement('button');
        patternBtn.className = CLASS_NAMES.PATTERN_BTN;
        patternBtn.textContent = pattern.name;
        patternBtn.title = `Regex: ${pattern.regex}`;
        patternBtn.addEventListener('click', () => {
          const length = parseInt(popup.querySelector(`.${CLASS_NAMES.CHAR_COUNT}`).value) || LIMITS.DEFAULT_CHAR_COUNT;
          const newString = generateFromRegex(pattern.regex, length);

          if (currentInputElement) {
            dispatchInputEvents(currentInputElement, newString);
          }
        });
        patternsContainer.appendChild(patternBtn);
      });

      patternsList.appendChild(patternsContainer);
    } else {
      patternsList.style.display = 'none';
    }

    // Call callback after patterns are loaded
    if (onComplete) {
      onComplete();
    }
  });
}

/**
 * Dispatch input events to element
 */
function dispatchInputEvents(element, value) {
  element.value = value;
  element.dispatchEvent(new Event('input', { bubbles: true }));
  element.dispatchEvent(new Event('change', { bubbles: true }));
}

/**
 * Check if element matches a locator (data-test-id, data-testid, or CSS selector)
 */
const DATA_ATTR_REGEX = /\[data-test(?:-)?id=["']([^"']+)["']\]/;

function elementMatchesLocator(element, locator) {
  try {
    // Check for bracketed data attribute format: [data-test-id="value"] or [data-testid="value"]
    const dataAttrMatch = locator.match(DATA_ATTR_REGEX);
    if (dataAttrMatch) {
      const testId = dataAttrMatch[1];
      return element.getAttribute('data-test-id') === testId ||
        element.getAttribute('data-testid') === testId;
    }

    // If plain text (no CSS selector characters), try data-testid attribute
    const firstChar = locator[0];
    if (firstChar !== '[' && firstChar !== '.' && firstChar !== '#' && !locator.includes(' ')) {
      const dataTestid = element.getAttribute('data-testid');
      if (dataTestid === locator) return true;
    }

    // Otherwise, treat as CSS selector
    return element.matches(locator);
  } catch (e) {
    console.error('Invalid locator:', locator, e);
    return false;
  }
}

/**
 * Get length for element with priority order:
 * 1. Length configuration (matching locator)
 * 2. Attribute maxLength of target
 * 3. Default length setting
 * 4. 50 (fallback)
 */
async function getMaxLengthForElement(element, settings) {
  // Priority 1: Check length configuration
  try {
    const result = await chrome.storage.local.get([STORAGE_KEYS.LENGTH_CONFIG]);
    const lengthConfig = result[STORAGE_KEYS.LENGTH_CONFIG] || [];

    for (const config of lengthConfig) {
      if (config.locator && elementMatchesLocator(element, config.locator)) {
        return parseInt(config.maxLength) || LIMITS.DEFAULT_CHAR_COUNT;
      }
    }
  } catch (error) {
    console.error('Error loading Length config:', error);
  }

  // Priority 2: Check maxLength attribute
  const maxLengthAttr = element.getAttribute('maxlength');
  if (maxLengthAttr) {
    const attrValue = parseInt(maxLengthAttr);
    if (!isNaN(attrValue) && attrValue > 0) {
      return attrValue;
    }
  }

  // Priority 3: Default setting
  if (settings && settings.defaultCharCount) {
    return settings.defaultCharCount;
  }

  // Priority 4: Fallback
  return LIMITS.DEFAULT_CHAR_COUNT;
}

/**
 * Calculate optimal popup position
 */
function calculatePopupPosition(inputElement, popup) {
  const rect = inputElement.getBoundingClientRect();
  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;
  const scrollX = window.scrollX;
  const scrollY = window.scrollY;

  // Get popup dimensions (append temporarily to measure)
  const popupRect = popup.getBoundingClientRect();
  const popupWidth = popupRect.width || 200; // Default estimated width
  const popupHeight = popupRect.height || 100; // Default estimated height

  const spacing = 8; // Spacing from input element
  let top, left;

  // Calculate horizontal position
  left = rect.left + scrollX;

  // Check if popup would overflow viewport width
  if (left + popupWidth > viewportWidth) {
    // Move left to stay within viewport
    left = viewportWidth - popupWidth - 20; // 20px margin from right edge
  }

  // Ensure popup doesn't go off left edge
  if (left < spacing) {
    left = spacing;
  }

  // Calculate vertical position
  const spaceBelow = viewportHeight - rect.bottom;
  const spaceAbove = rect.top;

  // Prefer showing below the input
  if (spaceBelow >= popupHeight + spacing) {
    // Enough space below
    top = rect.bottom + scrollY + spacing;
  } else if (spaceAbove >= popupHeight + spacing) {
    // Not enough space below, but enough above
    top = rect.top + scrollY - popupHeight - spacing;
  } else {
    // Not enough space either side, show below anyway
    top = rect.bottom + scrollY + spacing;
  }

  return { top, left };
}

/**
 * Create and show popup
 */
async function showPopup(inputElement, randomString, settings) {
  removePopup();
  currentInputElement = inputElement;

  const popup = document.createElement('div');
  popup.id = ELEMENT_IDS.POPUP;

  // Determine default char count with priority order
  const defaultCharCount = await getMaxLengthForElement(inputElement, settings);

  // Get element locators if showLocatorRetriever is enabled
  const locators = settings.showLocatorRetriever ? getElementLocators(inputElement) : null;

  // Set popup HTML
  popup.innerHTML = createPopupHTML(settings, defaultCharCount, locators);

  // Add to DOM first (needed for dimension calculation)
  popup.style.visibility = 'hidden';
  popup.style.position = 'absolute';
  document.body.appendChild(popup);
  currentPopup = popup;

  // Setup event listeners
  setupPopupEventListeners(popup);

  // Load regex patterns and recalculate position after they're loaded
  loadRegexPatterns(popup, settings, () => {
    // Recalculate position with final dimensions
    const position = calculatePopupPosition(inputElement, popup);
    popup.style.top = `${position.top}px`;
    popup.style.left = `${position.left}px`;
    popup.style.visibility = 'visible';
  });
}

// Remove popup
function removePopup() {
  if (currentPopup) {
    currentPopup.remove();
    currentPopup = null;
  }
  currentInputElement = null;
}

// Listen for clicks outside popup
document.addEventListener('click', (e) => {
  if (currentPopup && !currentPopup.contains(e.target) && e.target !== currentInputElement) {
    removePopup();
  }
});

// Listen for clicks on input/textarea elements
document.addEventListener('click', async (e) => {
  const target = e.target;
  if ((target.tagName === 'INPUT' && target.type === 'text') || target.tagName === 'TEXTAREA') {
    // Skip if the input is inside the popup itself
    if (currentPopup && currentPopup.contains(target)) {
      return;
    }

    // Get settings from background
    chrome.runtime.sendMessage({ action: 'getSettings' }, async (response) => {
      if (response && response.settings && response.settings.enableLivePopup) {
        // Get the appropriate length for this element (checking length config first)
        const appropriateLength = await getMaxLengthForElement(target, response.settings);
        
        // Generate random string with appropriate length
        const randomString = generateRandomString(
          appropriateLength,
          response.settings.defaultStringTemplate
        );

        // Auto-fill if enabled
        if (response.settings.autoFillRandomString) {
          target.value = randomString;
          target.dispatchEvent(new Event('input', { bubbles: true }));
          target.dispatchEvent(new Event('change', { bubbles: true }));
        }

        showPopup(target, randomString, response.settings);
      }
    });
  }
}, true);

// Listen for messages from background script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'showRandomStringPopup') {
    const activeElement = document.activeElement;
    if (activeElement && ((activeElement.tagName === 'INPUT' && activeElement.type === 'text') || activeElement.tagName === 'TEXTAREA')) {
      showPopup(activeElement, request.randomString, request.settings);
    }
  }
});
