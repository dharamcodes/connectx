# GitHub Workflows Guide

This directory contains GitHub Actions workflows for building and releasing the ConnectX application.

## Workflows

### 1. `build-release.yml` - Build and Release Workflow

**Purpose:** Builds the ConnectX application for macOS, Windows, and Linux, and creates GitHub releases with the built binaries.

**Triggers:**
- **Tag push:** Automatically triggered when you push a tag matching `v*` (e.g., `v0.1.0`, `v0.2.0`)
- **Manual trigger:** Can be manually triggered from the GitHub Actions UI

**What it does:**
1. Builds the application for all three platforms:
   - **macOS:** Universal binary (Intel + Apple Silicon)
   - **Windows:** MSI installer
   - **Linux:** DEB package
2. Creates a GitHub Release
3. Attaches the built binaries to the release
4. Generates automatic release notes

**How to use:**

#### Option A: Automatic (via Git tag)
```bash
# Update version in src-tauri/tauri.conf.json
# e.g., "version": "0.2.0"

# Commit your changes
git add .
git commit -m "chore: bump version to 0.2.0"

# Create and push a tag
git tag v0.2.0
git push origin v0.2.0

# The workflow will automatically start building and create a release
```

#### Option B: Manual trigger
1. Go to GitHub repository
2. Click "Actions" tab
3. Select "Build and Release" workflow
4. Click "Run workflow"
5. (Optional) Specify a version number in the input field
6. Click "Run workflow"

**Output:**
- Binaries are compiled for all platforms
- A release is created with:
  - macOS: `.dmg` installer
  - Windows: `.msi` installer
  - Linux: `.deb` package
  - Automatic release notes based on commits since last tag

---

### 2. `ci.yml` - Continuous Integration Workflow

**Purpose:** Runs build checks on every push and pull request to ensure code compiles without errors.

**Triggers:**
- Push to `main`, `develop`, or any `feature/*` branch
- Pull requests targeting `main` or `develop`

**What it does:**
1. Checks out the code
2. Installs dependencies
3. Runs TypeScript type checking
4. Attempts to build the application
5. Reports build status

**How to use:**
- This workflow runs automatically on every push and PR
- Check the "Actions" tab to see build status
- If a build fails, fix the issues and push again
- The workflow provides detailed logs if there are errors

**Output:**
- Green ✓ checkmark: Build is successful
- Red ✗ mark: Build has errors (see logs for details)

---

## Setting up Your Repository

### Prerequisites

1. **Repository must be public** (or GitHub Actions must be enabled for private repos)
2. **Proper Rust and Node.js setup** in your local environment (for testing builds locally)

### Initial Setup

1. The workflows are already configured in `.github/workflows/`
2. No additional secrets or configuration needed for basic builds
3. For code signing or certificate management, see "Advanced Configuration" below

### Verifying Workflows Work

1. Push your code to GitHub:
   ```bash
   git push origin main
   ```

2. Go to the repository "Actions" tab
3. You should see the CI workflow running
4. Wait for it to complete (typically 5-15 minutes depending on your platform)

---

## Creating a Release

### Step-by-Step Guide

1. **Prepare your code:**
   ```bash
   git checkout main
   git pull origin main
   ```

2. **Update version in `src-tauri/tauri.conf.json`:**
   ```json
   {
     "version": "0.2.0"
   }
   ```

3. **Commit and push:**
   ```bash
   git add src-tauri/tauri.conf.json
   git commit -m "chore: bump version to 0.2.0"
   git push origin main
   ```

4. **Create a GitHub Release (via UI):**
   - Go to your repository
   - Click "Releases" on the right sidebar
   - Click "Create a new release"
   - Set tag as `v0.2.0`
   - Set release title as `Release 0.2.0`
   - Click "Generate release notes" to auto-populate notes
   - Click "Publish release"

   **OR** create a tag locally:
   ```bash
   git tag v0.2.0
   git push origin v0.2.0
   ```

5. **The build workflow will start automatically**
   - Go to "Actions" tab to monitor progress
   - Builds typically take 10-20 minutes per platform
   - Binaries are automatically attached to the release

6. **Download from Release:**
   - Once complete, go to "Releases" section
   - Download the appropriate installer for your OS

---

## Advanced Configuration

### Code Signing (Optional)

For production releases with code signing:

1. **macOS Code Signing:**
   - Add `APPLE_CERTIFICATE`, `APPLE_CERTIFICATE_PASSWORD`, `APPLE_SIGNING_IDENTITY` secrets to GitHub
   - Update `build-release.yml` to include signing configuration

2. **Windows Code Signing:**
   - Add `WINDOWS_CERTIFICATE` and `WINDOWS_CERTIFICATE_PASSWORD` secrets
   - Configure signing in Tauri build settings

### Custom Build Arguments

Edit the `args` field in the matrix for each platform to pass custom build flags.

### Build Caching

The workflows use npm cache for faster builds. To clear cache:
1. Go to Settings → Actions → General
2. Click "Remove all" under Action cache

---

## Troubleshooting

### Build fails with "dependencies not found"

**Solution:** Run `npm install` and `npm audit fix` locally, then push the changes.

### macOS build fails with code signing errors

**Solution:** 
- Ensure you have proper provisioning profiles
- Run builds locally first to test
- Check GitHub Secrets are properly configured

### Windows build fails with MSI creation

**Solution:**
- Ensure WiX Toolset is properly installed
- Check that all icon files exist in `src-tauri/icons/`
- Verify Cargo.toml dependencies are correct

### Linux build fails with GTK dependencies

**Solution:**
- The workflow installs dependencies automatically
- If it still fails, may need to update system packages
- Run a local build to debug

### Release not appearing

**Solution:**
1. Check "Actions" tab for build status
2. If build failed, see error logs
3. Ensure tag is in correct format (`v*`)
4. Check repository settings for Actions enablement

---

## Monitoring & Logs

### Viewing Build Logs

1. Go to repository "Actions" tab
2. Click on the workflow run
3. Click on the specific job (e.g., "Build - macos-latest")
4. Expand each step to see full output

### Common Issues to Check

- **Node.js version compatibility**
- **Rust toolchain updates** (may take time)
- **Dependency installation** (network issues)
- **Platform-specific build errors**

---

## Best Practices

✅ **DO:**
- Test builds locally before pushing to GitHub
- Use semantic versioning (e.g., `v1.0.0`, `v1.1.0`)
- Write meaningful commit messages
- Keep branches up to date with main
- Review build logs for warnings

❌ **DON'T:**
- Force-push to main branch
- Skip the CI checks by using `[skip ci]` unless absolutely necessary
- Commit directly to main in production setups
- Update version numbers without proper tagging

---

## Support

For issues with workflows:
1. Check GitHub Actions documentation: https://docs.github.com/en/actions
2. Review Tauri CI guide: https://tauri.app/v1/guides/getting-started/ci-cd/
3. Check npm and Rust documentation
4. Open an issue in the repository

---

**Last updated:** March 2026
**ConnectX Version:** 0.1.0+
