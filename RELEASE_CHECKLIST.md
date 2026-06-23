# OmniClalc Release Checklist

## ✅ Pre-Release Verification

### Code & Build
- [ ] All TypeScript errors fixed (`npm run build` passes)
- [ ] Web build successful (`dist/` folder created)
- [ ] Android build configured with keystore
- [ ] iOS project synced and configured

### Testing
- [ ] Tested on Android device (minimum API 22)
- [ ] Tested on iOS device (if available)
- [ ] All calculator modes working
- [ ] OCR scanner functional
- [ ] AI assistant responding
- [ ] No crashes on rotation
- [ ] Offline functionality works

---

## 🤖 Android Release Steps

### 1. Build Release Files
```bash
./build-mobile.sh
```

### 2. Verify Output Files
- [ ] `android/app/build/outputs/apk/release/app-release.apk` exists
- [ ] `android/app/build/outputs/bundle/release/app-release.aab` exists
- [ ] APK size < 150MB
- [ ] AAB size < 150MB

### 3. Test APK
```bash
# Install on device
adb install android/app/build/outputs/apk/release/app-release.apk

# Test all features
```

### 4. Google Play Console Setup
- [ ] Create Google Play Console account ($25)
- [ ] Complete account verification
- [ ] Navigate to "All apps" → "Create app"
- [ ] Enter app name: "OmniClalc"
- [ ] Select default language: English (United States)

### 5. Store Listing
- [ ] **App Icon**: Upload 512x512 PNG
- [ ] **Feature Graphic**: Upload 1024x500 PNG
- [ ] **Phone Screenshots**: Upload 4-8 screenshots (16:9 or 9:16)
- [ ] **Short Description**: Max 80 characters
- [ ] **Full Description**: See DEPLOYMENT_GUIDE.md template
- [ ] **Category**: Productivity or Education
- [ ] **Tags**: Calculator, Math, Scientific, Education
- [ ] **Privacy Policy URL**: Must be live URL
- [ ] **Support Email**: Working email address
- [ ] **Website**: Optional but recommended

### 6. Content Rating
- [ ] Click "Set up" under Content rating
- [ ] Complete questionnaire (likely "Everyone" rating)
- [ ] Get content rating certificate

### 7. Pricing & Distribution
- [ ] Set app as "Free"
- [ ] Select countries: All countries or specific regions
- [ ] Check "Primarily Child-Directed" if applicable (likely "No")
- [ ] Check "Contains ads" (No - this app has no ads)

### 8. Release to Production
- [ ] Go to Production → Create new release
- [ ] Upload `app-release.aab`
- [ ] Add release notes:
```
Initial release of OmniClalc - Advanced Calculator

Features:
• Basic & Scientific calculator
• OCR math scanner with AI
• Complex numbers & matrices
• Equation solver & statistics
• Programmer calculator
• Unit converters
• Math Arena game mode
```
- [ ] Review release
- [ ] Start rollout to production

---

## 🍎 iOS Release Steps

### 1. Build for iOS
```bash
npm run build
npx cap sync ios
```

### 2. Open Xcode Project
```bash
npx cap open ios
```

### 3. Xcode Configuration
- [ ] Select project in navigator
- [ ] Set Team (Apple Developer account)
- [ ] Verify Bundle ID: `com.omniclalc.app`
- [ ] Set Version: 1.0.0
- [ ] Set Build: 1
- [ ] Configure App Icons (all sizes)
- [ ] Add required permissions descriptions:
  - Camera usage description (for OCR)
  - Photo library usage description (for image upload)

### 4. Archive Build
- [ ] Select "Any iOS Device (arm64)" as target
- [ ] Product → Archive
- [ ] Wait for build completion

### 5. App Store Connect
- [ ] Go to https://appstoreconnect.apple.com
- [ ] Click "My Apps" → "+" → "New App"
- [ ] Platforms: iOS
- [ ] Name: OmniClalc
- [ ] Primary Language: English
- [ ] Bundle ID: com.omniclalc.app
- [ ] SKU: omniclalc-001
- [ ] User Access: Full access

### 6. App Information
- [ ] Subtitle: "Advanced calculator with AI & OCR"
- [ ] Category: Productivity (Primary), Education (Secondary)
- [ ] Content Rights: Confirm rights
- [ ] Age Rating: 4+ (Everyone)

### 7. Pricing & Availability
- [ ] Price: Free
- [ ] Availability: All countries or select specific
- [ ] Pre-orders: Optional

### 8. App Preview & Screenshots
Upload for all required sizes:
- [ ] iPhone 6.7" Display (1290×2796)
- [ ] iPhone 6.5" Display (1284×2778)
- [ ] iPhone 5.5" Display (1242×2208)
- [ ] iPad Pro (2048×2732)
- [ ] App Preview video (optional but recommended)

### 9. Build Upload
- [ ] In Xcode Organizer, select archive
- [ ] Click "Distribute App"
- [ ] Select "App Store Connect"
- [ ] Upload
- [ ] Wait for processing (may take 15-30 minutes)

### 10. Complete App Store Listing
- [ ] Promotional Text: Max 170 characters
- [ ] Description: See DEPLOYMENT_GUIDE.md template
- [ ] Keywords: calculator, math, scientific, OCR, AI
- [ ] Support URL: Working website
- [ ] Marketing URL: Optional
- [ ] Privacy Policy URL: Required

### 11. App Review Information
- [ ] Sign-in required: No
- [ ] Contact Information: Your name, phone, email
- [ ] Notes for reviewer: Helpful tips for testing
- [ ] Attachment: Optional (for complex apps)

### 12. Submit for Review
- [ ] Verify all sections have green checkmarks
- [ ] Click "Submit for Review"
- [ ] Wait for review (24-48 hours typically)

---

## 📊 Post-Release Monitoring

### Day 1
- [ ] Monitor app is live on both stores
- [ ] Test download and install process
- [ ] Check initial reviews
- [ ] Monitor crash reports

### Week 1
- [ ] Respond to all user reviews (especially negative ones)
- [ ] Track download numbers
- [ ] Monitor app store ratings
- [ ] Check for any critical bugs
- [ ] Prepare first update if needed

### Month 1
- [ ] Analyze user feedback patterns
- [ ] Plan feature roadmap
- [ ] Consider marketing/promotion
- [ ] Update app if needed
- [ ] Monitor competition

---

## 🚨 Emergency Contacts & Resources

### If Build Fails
- Check build logs: `cat android/build.log`
- Clean build: `cd android && ./gradlew clean`
- Stack Overflow: Tag with [capacitor] [android] or [ios]

### If Store Rejects App
- Read rejection reason carefully
- Fix issues promptly
- Respond to review team professionally
- Re-submit quickly

### Critical Issues
- **Security breach**: Revoke keystore, create new one
- **App crashes**: Pull release, fix, resubmit
- **Data loss**: Implement backup/restore quickly

---

## 📈 Success Metrics

Track these after launch:
- Downloads (daily/weekly/monthly)
- Active users (DAU/MAU)
- Retention rate (Day 1, Day 7, Day 30)
- Average rating
- Review sentiment
- Crash-free rate (should be >99%)
- Feature usage analytics

---

## 🎉 Launch Day Timeline

### T-1 Day (Day Before)
- [ ] Final verification of all builds
- [ ] Prepare social media posts
- [ ] Draft press release (optional)
- [ ] Set up analytics dashboards

### Launch Day
- **09:00** - Submit to Google Play (review takes hours)
- **09:30** - Submit to App Store (review takes 24-48h)
- **10:00** - Post on social media
- **11:00** - Email friends/family for support
- **14:00** - Check submission status
- **18:00** - Monitor early feedback

### Day 2-3
- [ ] Google Play should be live
- [ ] Respond to early reviews
- [ ] Fix any immediate issues
- [ ] Prepare for App Store launch

### Day 4-7
- [ ] App Store should be live
- [ ] Celebrate! 🎉
- [ ] Plan first update
- [ ] Gather user feedback

---

## 📝 Release Notes Template

### Initial Release
```
🎉 Welcome to OmniClalc!

OmniClalc is your all-in-one advanced calculator featuring:

✨ What's Included:
• Basic & Scientific calculator with 50+ functions
• OCR Math Scanner - scan handwritten equations
• AI Math Assistant - get explanations instantly
• Complex Numbers - full arithmetic support
• Matrix Calculator - operations up to 3x3
• Equation Solver - quadratic & linear systems
• Statistics Mode - data analysis with charts
• Programmer Calculator - binary, hex, bitwise
• Unit Converter - 10+ conversion categories
• Math Arena - gamified learning

🚀 Perfect for:
• Students & teachers
• Engineers & scientists
• Programmers & developers
• Anyone who loves math!

💯 100% Free, No Ads, All Features Unlocked!

Download now and supercharge your calculations!
```

---

## ✅ Final Pre-Flight Check

Before hitting "Publish":

- [ ] Tested on real device (not just emulator)
- [ ] App icon looks good at all sizes
- [ ] Screenshots are high quality
- [ ] Description has no typos
- [ ] Privacy policy is live
- [ ] Support email is working
- [ ] Keystore is backed up
- [ ] Build is not debug build
- [ ] App doesn't crash on launch
- [ ] All buttons work
- [ ] Ready for success! 🚀

---

**Good luck with your launch! 🎉**

Remember: Every successful app started with version 1.0. Launch is just the beginning!
