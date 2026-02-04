# GitHub Repository Setup Guide

Your extension is now ready to be published on GitHub! Follow these steps to create the repository and push your code.

## Step 1: Create GitHub Repository

1. Go to [GitHub](https://github.com) and sign in
2. Click the **"+"** icon in the top right → **"New repository"**
3. Fill in the repository details:
   - **Repository name:** `tab-memory-saver` (or your preferred name)
   - **Description:** "Chrome extension that automatically manages inactive browser tabs to save memory"
   - **Visibility:** Choose **Public** (so others can use it)
   - **DO NOT** initialize with README, .gitignore, or license (we already have these)
4. Click **"Create repository"**

## Step 2: Connect Local Repository to GitHub

After creating the repository, GitHub will show you commands. Use these:

```powershell
# Add the remote repository (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/tab-memory-saver.git

# Rename branch to main (if needed)
git branch -M main

# Push all commits to GitHub
git push -u origin main
```

## Step 3: Create a Release

After pushing, create a release so users can download the extension:

1. Go to your repository on GitHub
2. Click **"Releases"** (on the right sidebar)
3. Click **"Create a new release"**
4. Fill in:
   - **Tag version:** `v1.0.0`
   - **Release title:** `Tab Memory Saver v1.0.0`
   - **Description:** Copy from the release notes template below
5. **Attach the extension ZIP:**
   - Run `.\package-extension.ps1` to create the ZIP
   - Drag and drop the ZIP file into the "Attach binaries" section
6. Click **"Publish release"**

### Release Notes Template

```markdown
## Tab Memory Saver v1.0.0

### Features
- ✅ Two operating modes: Suspend or Close inactive tabs
- ✅ Configurable inactivity threshold (15 minutes to 4 hours)
- ✅ Domain whitelist to protect important sites
- ✅ Option to exclude pinned tabs
- ✅ Tab recovery system (up to 50 recently closed tabs)
- ✅ Optional notifications when tabs are closed
- ✅ Modern dark theme UI

### Installation
1. Download the `tab-memory-saver-v1.0.0.zip` file
2. Extract the ZIP file to a folder
3. Open Chrome and go to `chrome://extensions/`
4. Enable **Developer mode** (toggle in top right)
5. Click **Load unpacked**
6. Select the extracted folder

### Privacy
This extension does not collect any data. All settings and closed tab history are stored locally on your device.

### Support
Found a bug or have a feature request? Please open an issue on GitHub.
```

## Step 4: Update README with Installation Instructions

Your README already has installation instructions, but you can add a direct link to the latest release:

```markdown
### From GitHub Releases
1. Go to [Releases](https://github.com/YOUR_USERNAME/tab-memory-saver/releases)
2. Download the latest `tab-memory-saver-v*.zip` file
3. Follow the manual installation steps below
```

## Step 5: Add Topics/Tags to Repository

On your GitHub repository page:
1. Click the gear icon next to "About"
2. Add topics: `chrome-extension`, `browser-extension`, `memory-saver`, `productivity`, `tabs`
3. Add a website URL if you have one (optional)

## Quick Command Reference

```powershell
# View all commits
git log --oneline

# Check repository status
git status

# Create a new release package
.\package-extension.ps1

# Push updates to GitHub
git add .
git commit -m "Your commit message"
git push
```

## Repository Structure

Your repository now has:
- ✅ 12 feature-based commits
- ✅ Complete extension code
- ✅ Documentation (README, PUBLISHING guide)
- ✅ Privacy policy template
- ✅ Packaging script
- ✅ .gitignore configured

## Next Steps

1. **Create the GitHub repository** (Step 1)
2. **Push your code** (Step 2)
3. **Create the first release** (Step 3)
4. **Share the repository URL** with users!

Your extension is now ready for public distribution via GitHub! 🚀
