/**
 * Common toggle helper functions shared across popup and settings pages
 */

/**
 * Update dependent toggle states based on live popup setting
 * This manages the disabled state of auto-fill, locator, and regex toggles
 * without changing their checked values.
 */
function updateAutoFillToggle() {
  const livePopupEnabled = document.getElementById('enableLivePopup')?.checked;
  const autoFillToggle = document.getElementById('autoFillRandomString');

  // When live popup is disabled, dependent toggles should be disabled (grayed out)
  // but their checked state must NOT be changed.
  if (livePopupEnabled) {
    if (autoFillToggle) autoFillToggle.disabled = false;
    if (autoFillSetting) autoFillSetting.classList.remove('disabled');
  } else {
    if (autoFillToggle) autoFillToggle.disabled = true;
    if (autoFillSetting) autoFillSetting.classList.add('disabled');
  }
}
