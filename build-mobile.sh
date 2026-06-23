#!/bin/bash
set -e

echo "🚀 OmniClalc Mobile Build Script"
echo "================================"
echo ""

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check prerequisites
echo "📋 Checking prerequisites..."

if ! command -v npm &> /dev/null; then
    echo -e "${RED}❌ npm is not installed${NC}"
    exit 1
fi

if ! command -v npx &> /dev/null; then
    echo -e "${RED}❌ npx is not installed${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Prerequisites check passed${NC}"
echo ""

# Build web assets
echo "📦 Building web assets..."
if npm run build; then
    echo -e "${GREEN}✅ Web build successful${NC}"
else
    echo -e "${RED}❌ Web build failed${NC}"
    exit 1
fi
echo ""

# Sync Capacitor
echo "🔄 Syncing Capacitor..."
if npx cap sync; then
    echo -e "${GREEN}✅ Capacitor sync successful${NC}"
else
    echo -e "${RED}❌ Capacitor sync failed${NC}"
    exit 1
fi
echo ""

# Check for keystore
if [ ! -f "release-key.keystore" ]; then
    echo -e "${YELLOW}⚠️  Keystore not found. Creating new keystore...${NC}"
    echo "You will need to enter keystore information:"
    
    keytool -genkey -v \
        -keystore release-key.keystore \
        -alias omniclalc \
        -keyalg RSA \
        -keysize 2048 \
        -validity 10000 \
        -storepass omniclalc123 \
        -keypass omniclalc123 \
        -dname "CN=OmniClalc, OU=Development, O=OmniClalc Inc, L=City, ST=State, C=US"
    
    echo -e "${GREEN}✅ Keystore created${NC}"
    echo -e "${YELLOW}⚠️  IMPORTANT: Backup release-key.keystore file!${NC}"
fi
echo ""

# Build Android
echo "🤖 Building Android..."
echo "   • Building Release APK..."
cd android

if ./gradlew assembleRelease; then
    echo -e "${GREEN}   ✅ Release APK built successfully${NC}"
else
    echo -e "${RED}   ❌ APK build failed${NC}"
    cd ..
    exit 1
fi

echo "   • Building Release AAB (for Play Store)..."
if ./gradlew bundleRelease; then
    echo -e "${GREEN}   ✅ Release AAB built successfully${NC}"
else
    echo -e "${RED}   ❌ AAB build failed${NC}"
    cd ..
    exit 1
fi

cd ..

# Get file sizes
APK_PATH="android/app/build/outputs/apk/release/app-release.apk"
AAB_PATH="android/app/build/outputs/bundle/release/app-release.aab"

if [ -f "$APK_PATH" ]; then
    APK_SIZE=$(ls -lh "$APK_PATH" | awk '{ print $5 }')
    echo -e "${GREEN}📱 APK: $APK_PATH ($APK_SIZE)${NC}"
else
    echo -e "${YELLOW}⚠️  APK not found at expected location${NC}"
fi

if [ -f "$AAB_PATH" ]; then
    AAB_SIZE=$(ls -lh "$AAB_PATH" | awk '{ print $5 }')
    echo -e "${GREEN}📦 AAB: $AAB_PATH ($AAB_SIZE)${NC}"
else
    echo -e "${YELLOW}⚠️  AAB not found at expected location${NC}"
fi

echo ""

# iOS build (macOS only)
if [[ "$OSTYPE" == "darwin"* ]]; then
    echo "🍎 Building iOS..."
    cd ios/App
    
    if xcodebuild -workspace App.xcworkspace \
        -scheme App \
        -configuration Release \
        -destination generic/platform=iOS \
        -archivePath build/App.xcarchive \
        archive; then
        echo -e "${GREEN}✅ iOS archive built successfully${NC}"
        echo -e "${GREEN}📱 Archive: ios/App/build/App.xcarchive${NC}"
    else
        echo -e "${RED}❌ iOS build failed${NC}"
        echo "Open Xcode to check for signing issues:"
        echo "  npx cap open ios"
    fi
    
    cd ../..
else
    echo -e "${YELLOW}⚠️  Skipping iOS build (requires macOS)${NC}"
fi

echo ""
echo "================================"
echo -e "${GREEN}🎉 Build process completed!${NC}"
echo ""
echo "Next steps:"
echo "1. Test the APK on your device"
echo "2. Upload AAB to Google Play Console"
echo "3. For iOS: Open Xcode to sign and upload to App Store"
echo ""
echo "Commands:"
echo "  Install APK: adb install $APK_PATH"
echo "  Open Android Studio: npx cap open android"
echo "  Open Xcode: npx cap open ios"
echo ""
echo "See DEPLOYMENT_GUIDE.md for complete deployment instructions."
