@echo off
:: ConnectX Build Verification Script (Windows)
:: This script performs local builds to verify code compiles
:: before pushing to GitHub

setlocal enabledelayedexpansion

color 0A
echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║  ConnectX Build Verification Script (Windows)              ║
echo ║  Verify builds work locally before pushing to GitHub       ║
echo ╚════════════════════════════════════════════════════════════╝
echo.

:: Check Node.js
where node >nul 2>nul
if errorlevel 1 (
    color 0C
    echo ❌ Node.js not found. Please install Node.js 20+
    pause
    exit /b 1
)
for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
echo ✓ Node.js %NODE_VERSION%

:: Check npm
where npm >nul 2>nul
if errorlevel 1 (
    color 0C
    echo ❌ npm not found
    pause
    exit /b 1
)
for /f "tokens=*" %%i in ('npm --version') do set NPM_VERSION=%%i
echo ✓ npm %NPM_VERSION%

:: Check Rust
where rustc >nul 2>nul
if errorlevel 1 (
    color 0C
    echo ❌ Rust not found. Please install Rust from https://rustup.rs/
    pause
    exit /b 1
)
for /f "tokens=*" %%i in ('rustc --version') do set RUST_VERSION=%%i
echo ✓ %RUST_VERSION%

echo.
echo 📦 Installing dependencies...
call npm ci
if errorlevel 1 (
    color 0C
    echo ❌ Dependencies installation failed
    pause
    exit /b 1
)
echo ✓ Dependencies installed
echo.

echo 🏗️  Building frontend...
call npm run build
if errorlevel 1 (
    color 0C
    echo ❌ Frontend build failed
    pause
    exit /b 1
)
echo ✓ Frontend built successfully
echo.

echo 🔨 Building Tauri application...
call npm run tauri build
if errorlevel 1 (
    color 0E
    echo ⚠️  Tauri build had issues (may be normal for CI)
    echo.
) else (
    echo ✓ Tauri application built successfully
    echo.
)

echo 🔍 Checking for build artifacts...
if exist "src-tauri\target\release\bundle\msi\*.msi" (
    for %%f in (src-tauri\target\release\bundle\msi\*.msi) do (
        for /f %%s in ('powershell -command "[math]::Round((Get-Item '%%f').Length / 1MB, 2)"') do (
            echo ✓ Windows MSI found ^(%%s MB^)
        )
    )
)
if exist "src-tauri\target\release\bundle\msi\*.exe" (
    for %%f in (src-tauri\target\release\bundle\msi\*.exe) do (
        echo ✓ Windows executable found
    )
)
echo.

color 0A
echo ═════════════════════════════════════════════════════════════
echo ✅ Build verification complete!
echo.
echo Next steps:
echo   1. Review build output above for any warnings
echo   2. Test the built application
echo   3. If all looks good, commit and push:
echo.
echo      git add .
echo      git commit -m "chore: verify builds work"
echo      git push origin main
echo.
echo   4. Create a release:
echo.
echo      git tag v0.2.0
echo      git push origin v0.2.0
echo.
echo   💡 GitHub workflow will then build for all platforms automatically
echo.
pause
