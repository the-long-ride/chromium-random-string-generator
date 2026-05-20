// Inject manifest version into elements with data-manifest-version
document.addEventListener('DOMContentLoaded', () => {
  try {
    const manifest = chrome.runtime.getManifest ? chrome.runtime.getManifest() : null;
    const version = manifest && manifest.version ? manifest.version : '';
    if (!version) return;
    document.querySelectorAll('[data-manifest-version]').forEach(el => {
      el.textContent = version;
    });
  } catch (e) {
    // silently ignore in pages where chrome.runtime may not be available
  }
});
