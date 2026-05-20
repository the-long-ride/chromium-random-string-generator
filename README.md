<p align="left">
  <img src="./assets/icons/icon512.png" alt="Random String Generator Icon" width="128" height="128">
</p>

# Random String Generator - Chromium Extension

[![Download Latest](https://img.shields.io/github/v/release/the-long-ride/chromium-random-string-generator?label=Download%20Latest&logo=github&color=blue)](https://github.com/the-long-ride/chromium-random-string-generator/releases/latest)

A powerful Chromium extension for quickly generating random strings and regex-based patterns. Perfect for testing, development, and filling forms with realistic data.

## 📁 Project Structure

```
random-string-generator/
├── src/                          # Source files
│   ├── js/                       # JavaScript files
│   │   ├── utils/               # Utility modules
│   │   │   ├── constants.js     # Shared constants
│   │   │   ├── helpers.js       # Helper functions
│   │   │   └── storage.js       # Storage utilities
│   │   ├── background.js        # Service worker
│   │   ├── content.js           # Content script
│   │   ├── popup.js             # Extension popup
│   │   ├── settings.js          # Settings page
│   │   └── user-manual.js       # User manual page
│   ├── css/                     # Stylesheets
│   │   ├── content.css          # Content script styles
│   │   ├── popup.css            # Popup styles
│   │   ├── settings.css         # Settings page styles
│   │   └── user-manual.css      # User manual styles
│   └── html/                    # HTML pages
│       ├── popup.html           # Extension popup
│       ├── settings.html        # Settings page
│       └── user-manual.html     # User manual
├── assets/                      # Static assets
│   ├── icons/                   # Extension icons
│   └── svgs/                    # SVG files
├── sample-data/                # Sample configuration files
├── manifest.json                # Extension manifest
└── README.md                    # This file
```

## Installation

1. **Download the Extension**
   - 📦 **[Download the latest ZIP](https://github.com/the-long-ride/chromium-random-string-generator/releases/latest)** from the GitHub Releases page
   - Or clone this repository

2. **Load in Chrome**
   - Open `chrome://extensions/`
   - Enable "Developer mode" (top-right toggle)
   - Click "Load unpacked"
   - Select the `random-string-generator` folder

3. **Start Using**
   - Extension icon appears in your toolbar
   - Click it to configure settings

## 📖 User Manual

**For detailed tutorials, usage guides, and troubleshooting**, please refer to the comprehensive User Manual.

### How to Access the User Manual:

1. **From Settings Page**:
   - Click the extension icon in your Chrome toolbar
   - Click the "User Manual" button in the header
   - Or click the gear icon (**⚙**) to open Overall Settings, then click "User Manual"

2. **Direct Access**:
   - Navigate to: `chrome-extension://<extension-id>/src/html/user-manual.html`
   - Or right-click extension icon → Options → User Manual button

The User Manual includes:
- Quick start guides
- Step-by-step tutorials
- Feature documentation
- Settings reference
- Tips & best practices
- Troubleshooting solutions

## ✨ Features

- 🎨 **Dark Mode**: Toggle theme with sun/moon button
- 🎯 **Smart String Generation**: Multiple character sets, configurable length (1-99,999)
- 📋 **Length Configuration (MLC)**: Define custom lengths per input field
- 📝 **Regex Patterns**: Create custom patterns for realistic data (emails, phones, etc.)
- 🚀 **Multiple Interaction Modes**: Live popup, auto-fill, context menu
- 📥 **Import/Export Settings**: Share configurations across team/machines
- 📖 **Comprehensive User Manual**: Step-by-step tutorials and guides

**→ See the User Manual for detailed feature documentation and tutorials.**
## 🔧 Troubleshooting

For troubleshooting help, please refer to the **User Manual** which includes:
- Common issues and solutions
- Step-by-step debugging guides
- Configuration verification steps
- Browser compatibility tips

## Support & Feedback

Found a bug or have a suggestion? Please open an issue or contact:
**Current version**: 2.5.1
**Author**: The Long Ride
**Manifest**: V3  
**Compatible**: Chrome, Edge, Brave, and all Chromium-based browsers
