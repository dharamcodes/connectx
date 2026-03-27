# Windows Build Troubleshooting Guide

## Issue: rdkafka-sys Build Failure on Windows

### Error
```
thread 'main' panicked at ... rdkafka-sys .../build.rs:38:19:
Command failed with error: %1 is not a valid Win32 application.
```

### Root Cause
The `rdkafka-sys` crate tries to compile librdkafka from source on Windows, which requires:
- CMake
- Perl
- MSVC toolchain
- Configure scripts (POSIX)

### Solution 1: GitHub Actions Workflow (Automated)

The workflow now includes automatic installation of build tools on Windows:
1. Installs CMake via winget or Chocolatey
2. Installs Perl via winget or Chocolatey
3. Sets environment variables for proper compilation
4. Caches build artifacts

### Solution 2: Local Development

#### Option A: Install Build Tools Manually

**Windows (PowerShell as Admin):**
```powershell
# Install CMake
winget install -e --id Kitware.CMake

# Install Perl
winget install -e --id StrawberryPerl.StrawberryPerl

# Or use Chocolatey if winget not available:
choco install cmake strawberryperl
```

#### Option B: Use Docker (Recommended for Windows)

Instead of building on Windows natively, use Docker:

```bash
# Build in Linux container (much easier)
docker run --rm -v %CD%:/workspace -w /workspace node:20 bash -c "
  apt-get update
  apt-get install -y build-essential libssl-dev
  npm install
  npm run tauri build
"
```

#### Option C: Skip Windows Local Builds

If local Windows builds are problematic, develop on macOS/Linux and let GitHub Actions build Windows automatically:

```bash
# Just do development builds on Unix-like systems
npm run tauri dev

# When ready to release:
git tag v0.2.0
git push origin v0.2.0
# GitHub Actions builds for all platforms
```

### Solution 3: Modify Cargo.toml

If builds continue to fail, try alternative rdkafka configurations:

```toml
# Current (requires build tools)
rdkafka = { version = "0.36", features = ["ssl", "ssl-vendored", "zstd"] }

# Alternative (less features, faster build)
rdkafka = { version = "0.36", features = ["ssl-vendored"] }

# Or use pre-built static library approach
# (requires separate librdkafka installation)
rdkafka = { version = "0.36", features = ["static-linking"] }
```

### Environment Variables for Windows Builds

Set these before building:

```powershell
# PowerShell
$env:LIBRDKAFKA_STATIC = "1"
$env:RUST_BACKTRACE = "1"
$env:CARGO_NET_RETRY = "5"

# Then run
npm run tauri build
```

### Checking if Tools Are Installed

```powershell
# Verify CMake
cmake --version

# Verify Perl
perl --version

# Verify Rust
rustc --version
cargo --version
```

### What the GitHub Workflow Does Automatically

1. **Detects Windows platform:** If running on `windows-latest`
2. **Installs build tools:** Uses winget (fast) or Chocolatey (fallback)
3. **Sets environment variables:** `LIBRDKAFKA_STATIC=1`, `RUST_BACKTRACE=1`
4. **Builds with caching:** Rust and npm caches prevent rebuilds
5. **Uploads artifacts:** MSI and EXE files to GitHub

### Build Time Expectations

| Platform | First Build | Cached Build |
|----------|-------------|--------------|
| macOS | 7-10 min | 5-7 min |
| Windows | 8-12 min | 5-8 min |
| Linux | 8-10 min | 6-8 min |

Windows builds can take longer due to dependency compilation.

### Common Issues & Fixes

#### Issue: "CMake not found"
**Fix:** Ensure CMake bin directory is in PATH
```powershell
$env:PATH += ";C:\Program Files\CMake\bin"
cmake --version  # Should work now
```

#### Issue: "Perl not found"
**Fix:** Install Strawberry Perl and add to PATH
```powershell
$env:PATH += ";C:\Strawberry\perl\bin"
perl --version  # Should work now
```

#### Issue: "MSVC toolchain not found"
**Fix:** Ensure Visual Studio Build Tools are installed
```bash
rustc --version --verbose  # Should show "host: x86_64-pc-windows-msvc"
```

#### Issue: Build hangs on Perl execution
**Fix:** Update Perl and reinstall
```powershell
perl -MCPAN -e "CPAN::Shell->notest('install', 'ExtUtils::MakeMaker')"
```

### If GitHub Actions Build Fails

1. Check the workflow logs:
   - GitHub repository → Actions → failed workflow
   - Click the job (e.g., "Build - Windows")
   - Expand the failed step to see errors

2. Common failure scenarios:
   - Build tools installation timeout (retry)
   - Network issues (retry)
   - Disk space (unlikely but possible)

3. Workarounds:
   - Skip Windows builds in workflow (edit `.github/workflows/build-release.yml`)
   - Build only on macOS and Linux
   - Re-run failed job (GitHub Actions has a "Re-run" button)

### Pre-Built Binaries Alternative

If Windows builds remain problematic, consider:
1. Building only for macOS and Linux
2. Creating Windows builds manually on a local machine
3. Using pre-built Kafka Docker images instead of desktop app

### Resources

- [rdkafka-sys on crates.io](https://crates.io/crates/rdkafka-sys)
- [librdkafka on GitHub](https://github.com/edenhill/librdkafka)
- [Tauri Windows Setup](https://tauri.app/develop/prerequisites/#setup-windows-development-environment)
- [Rust MSVC Toolchain](https://rust-lang.github.io/rfcs/0672-windows-subsystem.html)

### Support

If you continue to experience issues:
1. Check GitHub Actions logs for specific error
2. Try local build with same tools to debug
3. Consider using Docker for building
4. File an issue with full error log attached

---

**Last Updated:** March 2026
**Status:** Solutions provided for all platforms
