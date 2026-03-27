# GitHub Workflows - Complete Guide

## Overview

ConnectX uses GitHub Actions for automated building, testing, and releasing across all platforms:
- **macOS** (Intel + Apple Silicon Universal Binary)
- **Windows** (MSI + EXE)
- **Linux** (AppImage + DEB)

## Quick Start - Creating a Release

```bash
# 1. Update version
edit src-tauri/tauri.conf.json  # Change "version": "0.2.0"

# 2. Commit
git add src-tauri/tauri.conf.json
git commit -m "chore: bump version to 0.2.0"
git push origin main

# 3. Create tag
git tag v0.2.0
git push origin v0.2.0

# 4. Monitor
# Go to GitHub → Actions tab → watch "Build and Release" workflow
# When done, find release at GitHub → Releases
```

---

## Workflow 1: Build and Release (`build-release.yml`)

### What it does:
Automatically builds ConnectX for **all 3 platforms** when you push a version tag (v0.2.0, etc.)

### Triggers:
- ✅ Push tag `v*` (e.g., `git tag v0.2.0 && git push origin v0.2.0`)
- ✅ Manual trigger from GitHub Actions UI

### Platform Details:

#### macOS (Universal Binary)
- **Runner:** macOS latest
- **Build target:** `--target universal`
- **Outputs:**
  - `ConnectX.dmg` (DMG installer)
  - `ConnectX.app` (App bundle)
- **Runs on:** Intel & Apple Silicon (both)

#### Windows
- **Runner:** Windows latest
- **Build target:** x86_64-pc-windows-msvc
- **Outputs:**
  - `ConnectX.msi` (MSI installer - recommended)
  - `ConnectX.exe` (Standalone executable)

#### Linux
- **Runner:** Ubuntu 20.04
- **Build target:** x86_64-unknown-linux-gnu
- **Dependencies auto-installed:**
  - libssl-dev, libgtk-3-dev, librsvg2-dev
  - libappindicator3-dev, libwebkit2gtk-4.1-dev
- **Outputs:**
  - `connectx.AppImage` (Works on any Linux distro)
  - `connectx.deb` (For Debian/Ubuntu)

### Workflow Jobs:

```
build (parallel for 3 platforms)
    ↓
prepare-release (checksums, notes)
    ↓
create-release (publish to GitHub)
    ↓
post-release (summary & logs)
```

### Outputs Generated:

| File | Platform | Description |
|------|----------|-------------|
| ConnectX.dmg | macOS | DMG installer for macOS |
| ConnectX.app.zip | macOS | Direct app bundle |
| ConnectX.msi | Windows | Windows installer (recommended) |
| ConnectX.exe | Windows | Standalone executable |
| connectx.AppImage | Linux | Universal Linux binary |
| connectx.deb | Linux | Ubuntu/Debian package |
| CHECKSUMS.txt | All | SHA256 checksums for verification |

### Release Notes Generated:
- Auto-generated from commit history
- Includes platform information
- Download instructions
- Checksums for verification

---

## Workflow 2: CI - Continuous Integration (`ci.yml`)

### What it does:
Runs automated checks on **every push and PR** to verify code quality and builds work

### Triggers:
- ✅ Push to main, develop, feature/* branches
- ✅ Pull requests to main or develop

### Jobs (all run automatically):

1. **Lint & Type Check** (Ubuntu)
   - TypeScript type checking
   - Frontend build verification
   - Checks for type errors

2. **Build Check - 3 Platforms** (Parallel)
   - macOS build check
   - Windows build check
   - Linux build check
   - Reports if builds succeed/fail

3. **Security Audit**
   - Scans Rust dependencies for vulnerabilities
   - Reports CVEs

4. **Code Quality**
   - Checks for console.log statements
   - Finds TODO comments
   - Identifies issues

5. **Summary**
   - Combines all results
   - Shows overall status

### Status Indicators:
- ✅ Green checkmark = All checks pass (safe to merge)
- ❌ Red X = Failure (review logs, fix issues)

---

## How to Create a Release

### Prerequisites
- You have push access to the repository
- Your code is ready for release
- No failing CI checks

### Step-by-Step:

**Step 1: Check main branch is ready**
```bash
git checkout main
git pull origin main
git status  # Should be clean
```

**Step 2: Update version number**
```bash
# Edit src-tauri/tauri.conf.json
# Change "version": "0.1.0" to "version": "0.2.0"
```

**Step 3: Commit version change**
```bash
git add src-tauri/tauri.conf.json
git commit -m "chore: bump version to 0.2.0"
git push origin main
```

**Step 4: Create and push version tag**
```bash
git tag v0.2.0
git push origin v0.2.0
```

**Step 5: Monitor build process**
1. Go to GitHub repository
2. Click "Actions" tab
3. Watch "Build and Release" workflow
4. Builds run in parallel (faster!)
5. Each platform takes 5-10 minutes
6. Total time: ~15-20 minutes

**Step 6: Verify release was created**
1. Go to "Releases" on right sidebar
2. Should see "v0.2.0" release
3. All platform binaries attached

**Step 7: Download and test**
```bash
# Download the appropriate binary for your OS
# Test it works before announcing
```

---

## Installation Instructions by Platform

Once you have the release binaries:

### macOS (DMG installer)
```bash
# Option 1: DMG Installer (easiest)
1. Download ConnectX.dmg
2. Double-click to mount
3. Drag ConnectX to Applications
4. Eject disk image
5. Launch from Applications

# Option 2: Direct app bundle
unzip ConnectX.app.zip
# Copy folder to Applications
```

### Windows (MSI installer)
```bash
# Option 1: MSI Installer (recommended)
1. Download ConnectX.msi
2. Double-click to run
3. Follow installation wizard
4. Find ConnectX in Start Menu

# Option 2: Standalone executable
# Just download ConnectX.exe and run it
```

### Linux (AppImage)
```bash
# Easy - works on any Linux distro
chmod +x connectx.AppImage
./connectx.AppImage

# Or DEB (Debian/Ubuntu)
sudo dpkg -i connectx.deb
connectx  # Run from terminal
```

---

## Verifying Downloaded Files

After downloading, verify file integrity:

```bash
# Mac/Linux
sha256sum -c CHECKSUMS.txt

# Windows (PowerShell)
(Get-FileHash ConnectX.msi).Hash
# Compare with value in CHECKSUMS.txt
```

---

## Troubleshooting

### Build failed - What now?

1. Check GitHub Actions logs:
   - Go to Actions → clicked failed workflow
   - Expand the failed job step
   - Read error message
   - Common issues below

2. Fix locally:
   ```bash
   npm install
   npm run tauri build
   ```

3. If still fails, push fix and retry

### "npm ERR" messages

**Solution:**
```bash
rm -rf node_modules package-lock.json
npm install
git add package-lock.json
git commit -m "fix: reinstall dependencies"
git push origin main
```

### macOS build fails

**Check:**
- Rust toolchain installed
- Universal target available
- Building locally works

**Solution:**
```bash
rustup target add aarch64-apple-darwin
npm run tauri build -- --target universal
```

### Windows build fails

**Check:**
- All files in `src-tauri/icons/` present
- No special characters in paths
- Building locally works

### Linux build fails

**Check:**
- All dependencies in workflow are present
- GTK3 development files installed
- Building locally works

**Local test:**
```bash
sudo apt-get install -y libgtk-3-dev librsvg2-dev
npm run tauri build
```

### Release not created despite successful builds

**Debug:**
```bash
# Verify tag was pushed
git tag -l

# Check tag is accessible
git ls-remote origin | grep tags/v0.2.0
```

---

## Before Each Release - Checklist

- [ ] All tests passing (green checkmarks in CI)
- [ ] Main branch is up to date
- [ ] Version number updated in `src-tauri/tauri.conf.json`
- [ ] No uncommitted changes
- [ ] Tag follows `v*.*.*` format (e.g., v0.2.0)
- [ ] Tag pushed to GitHub (not just local)

---

## Release Workflow Diagram

```
v0.2.0 tag pushed
        ↓
    [CI Checks]
        ↓
  ┌─────┴─────┬──────────┐
  ↓           ↓          ↓
[macOS]   [Windows]   [Linux]
 Build     Build      Build
  ↓           ↓          ↓
 DMG        MSI        DEB
 APP        EXE      AppImage
  └─────┬─────┴──────────┘
        ↓
  [Prepare Release]
  Generate checksums
  Generate release notes
        ↓
  [Create Release]
  Upload all binaries
  Publish on GitHub
        ↓
   [Post-Release]
   Generate summary
   Show download link
```

---

## Environment Variables Used

```yaml
RUST_BACKTRACE: 1           # Better error messages
CARGO_TERM_COLOR: always    # Colored output
```

---

## Platform Matrix in Workflows

### Build Release (`build-release.yml`):
```
macOS (latest)
  args: --target universal
  outputs: .dmg, .app

Windows (latest)
  args: (none)
  outputs: .msi, .exe

Ubuntu 20.04
  args: (none)
  outputs: .AppImage, .deb
```

### CI Workflow (`ci.yml`):
```
macOS (latest) + Windows (latest) + Ubuntu 20.04
All build in parallel
All must pass for merge
```

---

## File Upload & Artifact Management

**During build:**
- Each platform creates build artifacts
- Artifacts stored in GitHub temporarily
- Checksums generated
- Release notes prepared

**During release:**
- All artifacts downloaded from GitHub
- Combined into single release
- All files attached to GitHub Release
- Checksums verified
- Accessible from Releases page

---

## Access Release Assets

### From GitHub UI:
1. Repository → Releases tab
2. Click on release version
3. Download files section
4. Download desired binary

### From Command Line:
```bash
# List releases
gh release list

# Download specific file
gh release download v0.2.0 -p "*.dmg"

# Download all files
gh release download v0.2.0
```

---

## Future Enhancements

Possible additions:
- [ ] Notarization for macOS (security)
- [ ] Code signing (Windows & macOS)
- [ ] Auto-update mechanism
- [ ] Beta/Nightly releases
- [ ] Docker container builds
- [ ] Asset compression
- [ ] Changelog generation from commits

---

## Support & Resources

📚 **Docs:**
- [GitHub Actions](https://docs.github.com/en/actions)
- [Tauri Build](https://tauri.app/develop/)
- [Rust](https://www.rust-lang.org/)

🐛 **Issues:**
- Check GitHub Actions logs
- Review past successful builds
- Test build locally first

---

**Last Updated:** March 2026
**ConnectX Version:** 0.1.0+
**Platforms:** macOS, Windows, Linux ✅
