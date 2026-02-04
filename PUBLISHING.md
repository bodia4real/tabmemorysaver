# Publishing Guide: Tab Memory Saver Extension

This guide will walk you through making your extension available to the public.

## Option 1: Chrome Web Store (Recommended)

The Chrome Web Store is the official and most trusted way to distribute Chrome extensions.

### Prerequisites

1. **Chrome Web Store Developer Account**
   - Go to [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole)
   - Sign in with your Google account
   - Pay a one-time $5 registration fee (if not already registered)
   - Complete the developer account setup

2. **Prepare Your Extension Package**
   - Create a ZIP file containing all extension files
   - **Include:**
     - manifest.json
     - background.js
     - popup.html, popup.js
     - options.html, options.js
     - All files in `styles/` folder
     - All files in `icons/` folder
   - **Exclude:**
     - .git folder
     - README.md (optional, but not needed in package)
     - Any development files
     - node_modules (if any)

### Step-by-Step Publishing Process

#### Step 1: Create the ZIP Package

**On Windows (PowerShell):**
```powershell
# Navigate to your project directory
cd C:\code\project

# Create ZIP excluding unnecessary files
Compress-Archive -Path manifest.json,background.js,popup.html,popup.js,options.html,options.js,styles,icons -DestinationPath tab-memory-saver-v1.0.0.zip
```

**Or manually:**
1. Select all files and folders (manifest.json, background.js, popup files, options files, styles/, icons/)
2. Right-click → Send to → Compressed (zipped) folder
3. Name it something like `tab-memory-saver-v1.0.0.zip`

#### Step 2: Prepare Store Listing Materials

Before uploading, prepare:

1. **Screenshots** (required):
   - At least 1 screenshot (1280x800 or 640x400 recommended)
   - Show the extension popup, options page, or in action
   - Up to 5 screenshots total

2. **Promotional Images** (optional but recommended):
   - Small promotional tile: 440x280 pixels
   - Large promotional tile: 920x680 pixels
   - Marquee promotional tile: 1400x560 pixels

3. **Store Listing Details:**
   - **Name:** Tab Memory Saver (or your preferred name)
   - **Short Description:** 132 characters max
     - Example: "Automatically suspend or close inactive tabs to save memory and keep your browser fast."
   - **Detailed Description:** Up to 16,000 characters
     - You can use your README.md content as a starting point
   - **Category:** Productivity or Utilities
   - **Language:** English (and others if you want)

4. **Privacy Policy** (required if you request certain permissions):
   - Even though your extension doesn't collect data, Chrome may require a privacy policy URL
   - You can host a simple privacy policy on GitHub Pages or your website
   - Or create a simple HTML page explaining that no data is collected

#### Step 3: Upload to Chrome Web Store

1. Go to [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole)
2. Click **"New Item"** button
3. Upload your ZIP file
4. Fill in the store listing information:
   - Name, description, category, etc.
   - Upload screenshots
   - Add promotional images (optional)
   - Set pricing (Free)
5. Complete the **Privacy Practices** section:
   - Answer questions about data collection
   - Provide privacy policy URL if required
6. Review and submit for review

#### Step 4: Review Process

- Google typically reviews extensions within 1-3 business days
- They'll check for:
  - Policy compliance
  - Security issues
  - Functionality
- You'll receive email notifications about the status

#### Step 5: After Approval

- Your extension will be live on the Chrome Web Store
- Users can install it with one click
- You can track installs, ratings, and reviews in the dashboard
- Update by uploading new ZIP files with incremented version numbers

### Updating Your Extension

1. Update the version in `manifest.json` (e.g., "1.0.1")
2. Create a new ZIP with the updated files
3. Go to your extension in the Developer Dashboard
4. Click "Package" → "Upload Updated Package"
5. Submit for review (usually faster for updates)

---

## Option 2: GitHub Releases (For Technical Users)

If you want to distribute without going through the Chrome Web Store:

1. **Host on GitHub:**
   - Create a GitHub repository
   - Upload your code
   - Create releases with ZIP files attached

2. **Users Install Manually:**
   - Download the ZIP from GitHub releases
   - Extract it
   - Go to `chrome://extensions/`
   - Enable Developer mode
   - Click "Load unpacked"
   - Select the extracted folder

**Note:** This method requires users to enable Developer mode, which shows a warning message.

---

## Option 3: Edge Add-ons Store

Since your extension uses Manifest V3, it's also compatible with Microsoft Edge:

1. Go to [Partner Center](https://partner.microsoft.com/dashboard)
2. Register as a developer (free)
3. Submit your extension to Edge Add-ons
4. Similar process to Chrome Web Store

---

## Important Considerations

### Privacy Policy
Even if your extension doesn't collect data, Chrome may require a privacy policy URL. Create a simple one stating:
- No data collection
- All data stored locally
- No network requests
- No tracking

You can host it on:
- GitHub Pages (free)
- Your own website
- A simple HTML file in a public repository

### Permissions Justification
Your extension requests these permissions:
- `tabs` - To monitor and manage tabs
- `storage` - To save settings
- `alarms` - To schedule periodic checks
- `notifications` - To show optional alerts

These are all reasonable for a tab management extension. Be prepared to explain them if Google asks.

### Version Numbering
Follow semantic versioning:
- Major.Minor.Patch (e.g., 1.0.0)
- Increment patch for bug fixes (1.0.1)
- Increment minor for new features (1.1.0)
- Increment major for breaking changes (2.0.0)

---

## Quick Start Checklist

- [ ] Create Chrome Web Store developer account ($5 one-time fee)
- [ ] Test extension thoroughly
- [ ] Create ZIP package with all necessary files
- [ ] Take screenshots of the extension
- [ ] Write store listing description
- [ ] Create privacy policy (if required)
- [ ] Upload to Chrome Web Store
- [ ] Complete store listing information
- [ ] Submit for review
- [ ] Wait for approval
- [ ] Share your extension URL with users!

---

## Resources

- [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole)
- [Chrome Web Store Developer Documentation](https://developer.chrome.com/docs/webstore/)
- [Chrome Web Store Policies](https://developer.chrome.com/docs/webstore/program-policies/)
- [Extension Quality Guidelines](https://developer.chrome.com/docs/webstore/quality/)

Good luck with publishing your extension! 🚀
