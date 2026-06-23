# OmniClalc Deployment Guide

## Table of Contents
1. [Android Deployment (Google Play Store)](#android-deployment)
2. [iOS Deployment (App Store)](#ios-deployment)
3. [Build Scripts](#build-scripts)
4. [App Store Optimization](#app-store-optimization)
5. [Post-Deployment Checklist](#post-deployment-checklist)

---

## Android Deployment

### Prerequisites
- Android Studio (latest version)
- JDK 17 or higher
- Android SDK with API level 33+
- Google Play Console account ($25 one-time fee)

### Step 1: Generate Signing Keystore

```bash
cd /home/psp/projects/claculator-basic

# Generate keystore (if not already created)
keytool -genkey -v \
  -keystore release-key.keystore \
  -alias omniclalc \
  -keyalg RSA \
  -keysize 2048 \
  -validity 10000 \
  -storepass omniclalc123 \
  -keypass omniclalc123 \
  -dname "CN=OmniClalc, OU=Development, O=OmniClalc Inc, L=San Francisco, ST=California, C=US"
```

**Important**: Backup `release-key.keystore` securely. Losing it means you cannot update your app!

### Step 2: Build Release APK & AAB

```bash
# Build web assets
npm run build

# Sync with Capacitor
npx cap sync android

# Open Android Studio (optional - for manual builds)
npx cap open android

# Or build via command line:
cd android

# Build APK (for testing)
./gradlew assembleRelease

# Build AAB (for Play Store)
./gradlew bundleRelease
```

### Output Locations
- **APK**: `android/app/build/outputs/apk/release/app-release.apk`
- **AAB**: `android/app/build/outputs/bundle/release/app-release.aab`

### Step 3: Configure build.gradle (if needed)

File: `android/app/build.gradle`

```gradle
android {
    compileSdkVersion 33
    
    defaultConfig {
        applicationId "com.omniclalc.app"
        minSdkVersion 22
        targetSdkVersion 33
        versionCode 1
        versionName "1.0.0"
    }
    
    signingConfigs {
        release {
            storeFile file("../../release-key.keystore")
            storePassword "omniclalc123"
            keyAlias "omniclalc"
            keyPassword "omniclalc123"
        }
    }
    
    buildTypes {
        release {
            signingConfig signingConfigs.release
            minifyEnabled true
            proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
        }
    }
}
```

### Step 4: Upload to Google Play Console

1. Go to [Google Play Console](https://play.google.com/console)
2. Create new app
   - App name: "OmniClalc"
   - Default language: English (US)
3. Complete app information:
   - Short description (80 chars max)
   - Full description (4000 chars max)
   - App icon (512x512 PNG)
   - Feature graphic (1024x500 PNG)
   - Screenshots (phone: 4-8 images, 7-inch: optional, 10-inch: optional)
   - Video (YouTube URL - optional)
4. Set content rating
5. Set pricing & distribution
6. Upload AAB file to Production/Internal Testing
7. Review and publish

---

## iOS Deployment

### Prerequisites
- macOS system
- Xcode 15 or later
- Apple Developer Account ($99/year)
- iOS device for testing (optional but recommended)

### Step 1: Build Web Assets

```bash
cd /home/psp/projects/claculator-basic
npm run build
npx cap sync ios
```

### Step 2: Configure Xcode Project

1. Open iOS project:
   ```bash
   npx cap open ios
   ```

2. In Xcode:
   - Select the project in navigator
   - Set Team (Apple Developer Account)
   - Set Bundle Identifier: `com.omniclalc.app`
   - Set Version (1.0.0) and Build (1)

3. Configure Signing & Capabilities:
   - Enable "Automatically manage signing"
   - Select your development team
   - Add required capabilities:
     - Camera (for OCR scanner)
     - Photo Library (for image upload)

4. Configure App Icon:
   - Open `Assets.xcassets`
   - Add AppIcon set with all required sizes:
     - 20pt (1x, 2x, 3x)
     - 29pt (1x, 2x, 3x)
     - 40pt (1x, 2x, 3x)
     - 60pt (2x, 3x)
     - 76pt (1x, 2x)
     - 83.5pt (2x)
     - 1024pt (1x marketing)

### Step 3: Build Archive

1. Select target device: "Any iOS Device (arm64)"
2. Menu: Product → Archive
3. Wait for build to complete
4. Organizer window opens automatically

### Step 4: Upload to App Store

1. In Organizer:
   - Select your archive
   - Click "Distribute App"
   - Select "App Store Connect"
   - Upload

2. Go to [App Store Connect](https://appstoreconnect.apple.com)
3. Complete app information:
   - App name
   - Subtitle (30 chars)
   - Privacy Policy URL
   - Support URL
4. Add app preview and screenshots:
   - iPhone 6.7" (1290x2796)
   - iPhone 6.5" (1284x2778)
   - iPhone 5.5" (1242x2208)
   - iPad Pro (2048x2732)
5. Set pricing and availability
6. Submit for review

---

## Build Scripts

### Automated Build Script (build-mobile.sh)

```bash
#!/bin/bash
set -e

echo "🚀 OmniClalc Mobile Build Script"
echo "================================"

# Build web assets
echo "📦 Building web assets..."
npm run build

# Sync Capacitor
echo "🔄 Syncing Capacitor..."
npx cap sync

# Build Android
echo "🤖 Building Android APK & AAB..."
cd android
./gradlew assembleRelease
./gradlew bundleRelease
cd ..

echo "✅ Android builds complete!"
echo "APK: android/app/build/outputs/apk/release/app-release.apk"
echo "AAB: android/app/build/outputs/bundle/release/app-release.aab"

# iOS build (macOS only)
if [[ "$OSTYPE" == "darwin"* ]]; then
    echo "🍎 Building iOS..."
    cd ios/App
    xcodebuild -workspace App.xcworkspace \
        -scheme App \
        -configuration Release \
        -destination generic/platform=iOS \
        -archivePath build/App.xcarchive \
        archive
    echo "✅ iOS archive complete!"
    cd ../..
fi

echo ""
echo "🎉 All builds completed successfully!"
echo "Check the output directories for your build files."
```

Make it executable:
```bash
chmod +x build-mobile.sh
```

### Fastlane Setup (Optional but Recommended)

Install Fastlane for automated deployments:

```bash
# Install Fastlane
sudo gem install fastlane

# Initialize Fastlane
cd android
fastlane init

# Create deployment lanes
```

Fastfile example (`android/fastlane/Fastfile`):

```ruby
default_platform(:android)

platform :android do
  desc "Build release APK"
  lane :apk do
    gradle(task: "assembleRelease")
  end
  
  desc "Build release AAB"
  lane :aab do
    gradle(task: "bundleRelease")
  end
  
  desc "Deploy to Play Store (Internal Testing)"
  lane :deploy_internal do
    gradle(task: "bundleRelease")
    upload_to_play_store(
      track: 'internal',
      aab: 'app/build/outputs/bundle/release/app-release.aab'
    )
  end
  
  desc "Deploy to Play Store (Production)"
  lane :deploy_production do
    gradle(task: "bundleRelease")
    upload_to_play_store(
      track: 'production',
      aab: 'app/build/outputs/bundle/release/app-release.aab'
    )
  end
end
```

---

## App Store Optimization

### App Name & Keywords
- **Name**: OmniClalc - Scientific Calculator & Math Solver
- **Subtitle**: Advanced calculator with AI, OCR, and games
- **Keywords**: calculator, scientific, math, mathematics, OCR, AI, equation solver, matrix, statistics, complex numbers

### Description Template

**Short Description (80 chars)**:
Advanced scientific calculator with OCR scanner, AI assistant, and math games.

**Full Description**:
```
OmniClalc is the ultimate all-in-one calculator app featuring:

🔢 BASIC CALCULATOR
- Standard arithmetic operations
- Memory functions (M+, M-, MR, MC)
- Percentage and square root calculations

🔬 SCIENTIFIC CALCULATOR
- Trigonometric functions (sin, cos, tan)
- Hyperbolic functions (sinh, cosh, tanh)
- Logarithms and exponents
- Factorial, permutations, combinations

📊 ADVANCED MATH
- Complex number arithmetic
- Matrix operations (add, multiply, inverse)
- Equation solver (quadratic, linear systems)
- Statistics calculator with charts

📷 OCR SCANNER
- Scan handwritten equations
- AI-powered math recognition
- Step-by-step solutions

🤖 AI ASSISTANT
- Math problem explanations
- Learning assistance
- Formula suggestions

🎮 MATH ARENA
- Challenge yourself with math games
- Track progress and achievements
- Compete with friends

💱 CONVERTERS
- Unit conversions (length, weight, temperature)
- Currency exchange rates
- Programmer calculator (binary, hex, octal)

✨ FEATURES
- Beautiful modern design
- Dark/Light themes
- Calculation history
- Export history as PDF/Text
- Haptic feedback
- No ads, completely free

Perfect for students, engineers, scientists, and anyone who needs a powerful calculator!

---

Privacy Policy: [Your URL]
Support: [Your Email]
```

### Screenshots Required

**Android (Google Play)**:
- Phone: minimum 4 screenshots, maximum 8
- 7-inch tablet: optional, max 8
- 10-inch tablet: optional, max 8
- Format: JPEG or PNG, 16:9 or 9:16 aspect ratio

**iOS (App Store)**:
- iPhone 6.7" Display: 1290 x 2796 pixels (portrait)
- iPhone 6.5" Display: 1284 x 2778 pixels (portrait)
- iPhone 5.5" Display: 1242 x 2208 pixels (portrait)
- iPad Pro: 2048 x 2732 pixels (portrait)
- Format: PNG, no alpha channel

---

## Post-Deployment Checklist

### Pre-Launch
- [ ] Test on multiple devices (iOS/Android)
- [ ] Verify all features work correctly
- [ ] Check app size (< 100MB ideally)
- [ ] Review app performance
- [ ] Test on slow network connections
- [ ] Verify offline functionality
- [ ] Test deep linking (if implemented)
- [ ] Check accessibility features

### App Store Listing
- [ ] App icon uploaded
- [ ] Screenshots uploaded for all devices
- [ ] Feature graphic (Android) / App Preview (iOS)
- [ ] Description written and proofread
- [ ] Privacy policy link added
- [ ] Support contact provided
- [ ] Content rating completed
- [ ] Pricing set (Free/Paid)
- [ ] Countries selected

### Security & Compliance
- [ ] Privacy policy hosted online
- [ ] Data collection practices documented
- [ ] GDPR compliance verified (if serving EU)
- [ ] COPPA compliance (if targeting children)
- [ ] Accessibility compliance checked
- [ ] No sensitive permissions without justification

### Post-Launch
- [ ] Monitor crash reports (Crashlytics/Firebase)
- [ ] Track app analytics
- [ ] Respond to user reviews
- [ ] Plan update schedule
- [ ] Monitor app store ratings
- [ ] Prepare marketing materials

---

## Troubleshooting

### Android Build Issues

**Gradle sync fails:**
```bash
cd android
./gradlew clean
./gradlew build
```

**Keystore issues:**
- Verify keystore path is correct
- Check keystore password
- Ensure keystore is not corrupted

**APK too large:**
- Enable ProGuard/R8 minification
- Remove unused resources
- Use App Bundle (AAB) instead of APK

### iOS Build Issues

**Code signing errors:**
- Verify Apple Developer account is active
- Check Team ID in Xcode
- Ensure provisioning profile is valid

**Archive fails:**
- Clean build folder: Cmd+Shift+K
- Update to latest Xcode
- Check for deprecated APIs

---

## Quick Reference Commands

```bash
# Development
npm run dev              # Start dev server
npm run build            # Build production web

# Capacitor
npx cap sync             # Sync web to native
npx cap open android     # Open Android Studio
npx cap open ios         # Open Xcode

# Android
./gradlew assembleDebug      # Debug APK
./gradlew assembleRelease    # Release APK
./gradlew bundleRelease      # Release AAB

# iOS (macOS only)
xcodebuild -workspace App.xcworkspace -scheme App -configuration Release archive
```

---

## Support & Resources

- [Capacitor Documentation](https://capacitorjs.com/docs)
- [Google Play Console Help](https://support.google.com/googleplay/android-developer)
- [App Store Connect Help](https://help.apple.com/app-store-connect/)
- [Fastlane Documentation](https://docs.fastlane.tools/)

---

**Good luck with your deployment! 🚀**
