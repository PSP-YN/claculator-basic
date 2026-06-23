# 📱 OmniClalc APK Build Guide

## Quick Start - Build APK on Your Machine

### Option 1: Using Android Studio (Recommended)

1. **Install Prerequisites:**
   ```bash
   # Install Java 17
   sudo apt-get install openjdk-17-jdk
   
   # Install Android Studio from https://developer.android.com/studio
   ```

2. **Open Project in Android Studio:**
   ```bash
   cd /home/psp/projects/claculator-basic
   npx cap open android
   ```

3. **Build Signed APK:**
   - In Android Studio: `Build` → `Generate Signed Bundle/APK`
   - Select APK
   - Create new keystore or use existing: `release-key.keystore`
     - Password: `omniclalc123`
     - Alias: `omniclalc`
   - Select release build
   - Click Finish

### Option 2: Command Line Build

1. **Install Android SDK:**
   ```bash
   # Download command line tools
   mkdir -p ~/Android/Sdk
   cd ~/Android/Sdk
   wget https://dl.google.com/android/repository/commandlinetools-linux-11076708_latest.zip
   unzip commandlinetools-linux-*.zip
   mkdir -p cmdline-tools/latest
   mv cmdline-tools/* cmdline-tools/latest/ 2>/dev/null || true
   
   # Set environment variables (add to ~/.bashrc)
   export ANDROID_SDK_ROOT=~/Android/Sdk
   export PATH=$PATH:$ANDROID_SDK_ROOT/cmdline-tools/latest/bin:$ANDROID_SDK_ROOT/platform-tools
   
   # Install SDK components
   sdkmanager --install "platforms;android-33" "build-tools;33.0.0" "platform-tools"
   ```

2. **Build the APK:**
   ```bash
   cd /home/psp/projects/claculator-basic
   
   # Build web assets
   npm run build
   
   # Sync to Android
   npx cap sync android
   
   # Build release APK
   cd android
   ./gradlew assembleRelease
   ```

3. **Find your APK:**
   ```
   android/app/build/outputs/apk/release/app-release.apk
   ```

### Option 3: Using Docker (No Local Setup)

```bash
# Run Android build in Docker
docker run --rm -v "/home/psp/projects/claculator-basic:/project" \
  -w /project \
  mingc/android-build-box \
  bash -c "npm install && npm run build && npx cap sync android && cd android && ./gradlew assembleRelease"
```

## 📦 Pre-built Web Version

A web build is available for testing: `dist-web.zip`

To test in browser:
```bash
unzip dist-web.zip
npx serve dist
```

## 🔧 Troubleshooting

### SDK Not Found
```bash
export ANDROID_SDK_ROOT=/home/$USER/Android/Sdk
export PATH=$PATH:$ANDROID_SDK_ROOT/cmdline-tools/latest/bin
```

### Keystore Issues
```bash
# Create new keystore
keytool -genkey -v -keystore release-key.keystore -alias omniclalc \
  -keyalg RSA -keysize 2048 -validity 10000
```

### Gradle Issues
```bash
cd android
./gradlew clean
./gradlew assembleRelease
```

## ✅ Build Checklist

- [ ] Java 17 installed
- [ ] Android SDK installed
- [ ] Web build successful (`npm run build`)
- [ ] Capacitor synced (`npx cap sync android`)
- [ ] Keystore created
- [ ] APK generated at `android/app/build/outputs/apk/release/app-release.apk`

## 📱 Installing APK

```bash
# Via ADB
adb install android/app/build/outputs/apk/release/app-release.apk

# Or transfer to phone and tap to install
```
