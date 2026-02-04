# Tab Memory Saver

A Chrome extension that automatically manages inactive browser tabs to save memory and keep your browser fast.

## Features

- **Two Operating Modes:**
  - **Suspend Mode** - Unloads inactive tabs from memory while keeping them visible. Click to restore instantly.
  - **Close Mode** - Automatically closes inactive tabs. All closed tabs are saved for easy recovery.

- **Smart Tab Management:**
  - Configurable inactivity threshold (15 minutes to 4 hours)
  - Whitelist domains that should never be affected
  - Option to exclude pinned tabs
  - Optional notifications when tabs are closed

- **Tab Recovery:**
  - Up to 50 recently closed tabs are saved
  - One-click restore from the popup

## Installation

### From GitHub Releases (Recommended)
1. Go to the [Releases](https://github.com/YOUR_USERNAME/tab-memory-saver/releases) page
2. Download the latest `tab-memory-saver-v*.zip` file
3. Extract the ZIP file to a folder
4. Follow the manual installation steps below

### From Chrome Web Store
*(Coming soon)*

### Manual Installation (Developer Mode)
1. Download or clone this repository
2. Open Chrome and go to `chrome://extensions/`
3. Enable **Developer mode** (toggle in top right)
4. Click **Load unpacked**
5. Select the extension folder

## Usage

### Quick Start
1. Click the extension icon in the toolbar
2. View your open tab count
3. Use the buttons to suspend/close tabs manually

### Configure Settings
1. Click the **Settings** link in the popup (or right-click extension icon → Options)
2. Choose your preferred mode (Suspend or Close)
3. Set your inactivity threshold
4. Add domains to the whitelist if needed
5. Click **Save Settings**

## How It Works

### Suspend Mode
Uses Chrome's native `chrome.tabs.discard()` API to unload tabs from memory. Suspended tabs:
- Remain visible in the tab bar
- Show their original title and favicon
- Automatically reload when clicked
- Use minimal memory (~5MB vs ~50-300MB for active tabs)

### Close Mode
Automatically closes tabs that exceed the inactivity threshold:
- Tab info (URL, title, favicon) is saved before closing
- Up to 50 closed tabs are stored for recovery
- Optional desktop notifications alert you when tabs are closed

### What's Excluded
The following tabs are never suspended or closed:
- The currently active tab
- Pinned tabs (if "Exclude pinned tabs" is enabled)
- Whitelisted domains
- Browser internal pages (chrome://, settings, extensions, etc.)

## Privacy

This extension:
- Does **not** collect any personal data
- Does **not** make any network requests
- Does **not** track your browsing history
- Stores all data locally on your device

## Permissions Explained

| Permission | Why It's Needed |
|------------|-----------------|
| `tabs` | Monitor and manage browser tabs |
| `storage` | Save your settings and closed tab list |
| `alarms` | Schedule periodic checks for inactive tabs |
| `notifications` | Show optional alerts when tabs are closed |

## Browser Compatibility

- Google Chrome 88+
- Microsoft Edge 88+ (Chromium-based)
- Other Chromium-based browsers

## Development

### Project Structure
```
tab-memory-saver/
├── manifest.json      # Extension configuration
├── background.js      # Service worker (tab monitoring)
├── popup.html/js      # Extension popup UI
├── options.html/js    # Settings page
├── styles/
│   ├── popup.css
│   └── options.css
└── icons/
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

### Building for Production
The extension is ready to use as-is. 

**To package for Chrome Web Store:**
- Run `.\package-extension.ps1` (PowerShell script included)
- Or manually zip: manifest.json, background.js, popup files, options files, styles/, icons/

**For detailed publishing instructions, see [PUBLISHING.md](PUBLISHING.md)**

## License

MIT License - feel free to use, modify, and distribute.

## Support

Found a bug or have a feature request? Please open an issue on GitHub.
