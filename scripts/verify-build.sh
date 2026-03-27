#!/bin/bash

# ConnectX Build Verification Script
# This script performs local builds for all platforms to verify
# the code can be built before pushing to GitHub

set -e

echo "╔════════════════════════════════════════════════════════════╗"
echo "║  ConnectX Build Verification Script                        ║"
echo "║  Verify builds work locally before pushing to GitHub       ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Check prerequisites
check_prerequisites() {
    echo -e "${BLUE}📋 Checking prerequisites...${NC}"
    
    # Check Node.js
    if ! command -v node &> /dev/null; then
        echo -e "${RED}❌ Node.js not found${NC}"
        exit 1
    fi
    echo -e "${GREEN}✓ Node.js $(node --version)${NC}"
    
    # Check npm
    if ! command -v npm &> /dev/null; then
        echo -e "${RED}❌ npm not found${NC}"
        exit 1
    fi
    echo -e "${GREEN}✓ npm $(npm --version)${NC}"
    
    # Check Rust
    if ! command -v rust-analyzer &> /dev/null && ! command -v rustc &> /dev/null; then
        echo -e "${RED}❌ Rust not found${NC}"
        exit 1
    fi
    echo -e "${GREEN}✓ Rust $(rustc --version)${NC}"
    
    echo ""
}

# Install dependencies
install_dependencies() {
    echo -e "${BLUE}📦 Installing dependencies...${NC}"
    npm ci
    echo -e "${GREEN}✓ Dependencies installed${NC}"
    echo ""
}

# Build frontend
build_frontend() {
    echo -e "${BLUE}🏗️  Building frontend...${NC}"
    npm run build
    echo -e "${GREEN}✓ Frontend built successfully${NC}"
    echo ""
}

# Build Tauri app
build_tauri() {
    echo -e "${BLUE}🔨 Building Tauri application...${NC}"
    npm run tauri build
    echo -e "${GREEN}✓ Tauri application built successfully${NC}"
    echo ""
}

# Check build artifacts
check_artifacts() {
    echo -e "${BLUE}🔍 Checking for build artifacts...${NC}"
    
    ARTIFACTS_FOUND=0
    
    # macOS
    if [ -d "src-tauri/target/universal/release/bundle/dmg" ]; then
        DMG_COUNT=$(ls -1 src-tauri/target/universal/release/bundle/dmg/*.dmg 2>/dev/null | wc -l)
        if [ $DMG_COUNT -gt 0 ]; then
            echo -e "${GREEN}✓ macOS DMG found ($(ls -1sh src-tauri/target/universal/release/bundle/dmg/*.dmg | head -1 | awk '{print $1}'))${NC}"
            ARTIFACTS_FOUND=$((ARTIFACTS_FOUND + 1))
        fi
    fi
    
    # Windows MSI
    if ls src-tauri/target/release/bundle/msi/*.msi &> /dev/null; then
        SIZE=$(ls -1sh src-tauri/target/release/bundle/msi/*.msi | head -1 | awk '{print $1}')
        echo -e "${GREEN}✓ Windows MSI found ($SIZE)${NC}"
        ARTIFACTS_FOUND=$((ARTIFACTS_FOUND + 1))
    fi
    
    # Linux DEB
    if ls src-tauri/target/release/bundle/deb/*.deb &> /dev/null; then
        SIZE=$(ls -1sh src-tauri/target/release/bundle/deb/*.deb | head -1 | awk '{print $1}')
        echo -e "${GREEN}✓ Linux DEB found ($SIZE)${NC}"
        ARTIFACTS_FOUND=$((ARTIFACTS_FOUND + 1))
    fi
    
    # Linux AppImage
    if ls src-tauri/target/release/bundle/appimage/*.AppImage &> /dev/null; then
        SIZE=$(ls -1sh src-tauri/target/release/bundle/appimage/*.AppImage | head -1 | awk '{print $1}')
        echo -e "${GREEN}✓ Linux AppImage found ($SIZE)${NC}"
        ARTIFACTS_FOUND=$((ARTIFACTS_FOUND + 1))
    fi
    
    if [ $ARTIFACTS_FOUND -eq 0 ]; then
        echo -e "${YELLOW}⚠️  No artifacts found (this may be normal for your platform)${NC}"
    fi
    
    echo ""
}

# Display summary
display_summary() {
    echo -e "${BLUE}═════════════════════════════════════════════════════════════${NC}"
    echo -e "${GREEN}✅ Build verification complete!${NC}"
    echo ""
    echo -e "${YELLOW}Next steps:${NC}"
    echo "  1. Review build output above for any warnings"
    echo "  2. Test the built application"
    echo "  3. If all looks good, commit and push:"
    echo ""
    echo "     git add ."
    echo "     git commit -m 'chore: verify builds work'"
    echo "     git push origin main"
    echo ""
    echo "  4. Create a release:"
    echo ""
    echo "     git tag v0.2.0"
    echo "     git push origin v0.2.0"
    echo ""
    echo -e "  💡 GitHub workflow will then build for all platforms automatically"
    echo ""
}

# Main execution
main() {
    check_prerequisites
    install_dependencies
    build_frontend
    build_tauri
    check_artifacts
    display_summary
}

# Run main
main
