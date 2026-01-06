# Arena Marbles - Google Play Store Deployment Guide

## ✅ Setup Complete!

Capacitor has been installed and configured for your Arena Marbles game!

---

## Current Status

✅ Capacitor Core installed (v6.1.2)
✅ Android platform added
✅ React app built successfully
✅ App configured:
   - **App Name:** Arena Marbles
   - **Package ID:** com.arenamarbles.game
   - **Build Directory:** /app/frontend/build

---

## Next Steps to Deploy to Play Store

### 1. Generate App Icons

You need app icons in various sizes. You can:

**Option A: Use an online generator**
- Go to https://icon.kitchen or https://appicon.co
- Upload a 1024x1024 icon image
- Download the Android icon pack
- Place icons in `/app/frontend/android/app/src/main/res/`

**Option B: Use existing placeholder icons**
- Capacitor has added default icons already
- Located in `/app/frontend/android/app/src/main/res/mipmap-*/`

### 2. Update App Configuration

Edit `/app/frontend/android/app/src/main/AndroidManifest.xml`:

```xml
<manifest>
    <application
        android:label="Arena Marbles"
        android:icon="@mipmap/ic_launcher"
        android:roundIcon="@mipmap/ic_launcher_round"
        ...>
```

### 3. Set Version Information

Edit `/app/frontend/android/app/build.gradle`:

```gradle
android {
    defaultConfig {
        applicationId "com.arenamarbles.game"
        minSdkVersion 22
        targetSdkVersion 34
        versionCode 1
        versionName "1.0.0"
    }
}
```

### 4. Configure Permissions

Already configured in AndroidManifest.xml:
- INTERNET (for web content)
- ACCESS_NETWORK_STATE (for connectivity)

### 5. Generate Signing Key

For Play Store, you need to sign your APK/AAB:

```bash
cd /app/frontend/android
keytool -genkey -v -keystore arena-marbles-release.keystore \
  -alias arena-marbles \
  -keyalg RSA -keysize 2048 -validity 10000
```

Save this keystore file securely! You'll need it for all future updates.

### 6. Configure Signing

Create `/app/frontend/android/key.properties`:

```properties
storePassword=YOUR_STORE_PASSWORD
keyPassword=YOUR_KEY_PASSWORD
keyAlias=arena-marbles
storeFile=../arena-marbles-release.keystore
```

Update `/app/frontend/android/app/build.gradle`:

```gradle
def keystoreProperties = new Properties()
def keystorePropertiesFile = rootProject.file('key.properties')
if (keystorePropertiesFile.exists()) {
    keystoreProperties.load(new FileInputStream(keystorePropertiesFile))
}

android {
    ...
    signingConfigs {
        release {
            keyAlias keystoreProperties['keyAlias']
            keyPassword keystoreProperties['keyPassword']
            storeFile keystoreProperties['storeFile'] ? file(keystoreProperties['storeFile']) : null
            storePassword keystoreProperties['storePassword']
        }
    }
    buildTypes {
        release {
            signingConfig signingConfigs.release
            minifyEnabled false
            proguardFiles getDefaultProguardFile('proguard-android.txt'), 'proguard-rules.pro'
        }
    }
}
```

### 7. Build the Release AAB

```bash
cd /app/frontend/android
./gradlew bundleRelease
```

Your signed AAB will be at:
`/app/frontend/android/app/build/outputs/bundle/release/app-release.aab`

### 8. Test the App

Before uploading, test locally:

```bash
# Build debug APK
cd /app/frontend/android
./gradlew assembleDebug

# Install on device (connected via USB with USB debugging enabled)
adb install app/build/outputs/apk/debug/app-debug.apk
```

### 9. Prepare Play Store Listing

You need:

**Required Assets:**
- **App Icon:** 512x512 PNG
- **Feature Graphic:** 1024x500 PNG
- **Screenshots:** At least 2, up to 8 (phone: 16:9 or 9:16 ratio)
- **Privacy Policy URL** (if collecting user data)

**Store Listing Details:**
- **Title:** Arena Marbles
- **Short Description:** 2-player marble battle game with physics
- **Full Description:** 
```
Arena Marbles - The Ultimate 2-Player Marble Battle!

Challenge your friends in intense marble battles! Drag to aim, release to launch, and hit your opponent's marble to score points.

FEATURES:
✓ 6 unique arena maps with different obstacles
✓ Unlock maps by winning games
✓ Customize marble colors and trail effects
✓ Achievement system with rewards
✓ Daily challenges
✓ Tier ranking system (Bronze to Master)
✓ Local 2-player multiplayer
✓ Realistic physics simulation
✓ Beautiful minimalist design

HOW TO PLAY:
1. Tap your marble to select it
2. Drag to aim your shot
3. Release to launch
4. Hit opponent to score points
5. First to 10 points wins!

Unlock all 6 maps, complete achievements, and customize your marbles. Climb the ranks from Bronze to Master tier!

Perfect for quick battles with friends. No ads, completely free!
```

**Category:** Games > Casual or Games > Action
**Content Rating:** Everyone (ESRB: Everyone)
**Tags:** multiplayer, physics, casual, marble game, 2 player

### 10. Create Google Play Console Account

1. Go to https://play.google.com/console
2. Pay one-time $25 registration fee
3. Create developer account

### 11. Upload to Play Console

1. **Create New App**
   - Click "Create app"
   - Select "Arena Marbles"
   - Choose default language and app/game type

2. **Set up Store Listing**
   - Upload all required graphics
   - Write descriptions
   - Add screenshots

3. **Content Rating**
   - Fill out questionnaire
   - Get automatic rating

4. **Pricing & Distribution**
   - Select "Free"
   - Choose countries
   - Accept content policies

5. **Upload AAB**
   - Go to "Production" track
   - Create new release
   - Upload your AAB file
   - Set release notes

6. **Submit for Review**
   - Review all sections (green checkmarks)
   - Submit app for review
   - Wait 3-7 days for approval

---

## Quick Commands Reference

### Build React App
```bash
cd /app/frontend
yarn build
```

### Sync Changes to Android
```bash
cd /app/frontend
npx cap sync android
```

### Open in Android Studio
```bash
cd /app/frontend
npx cap open android
```

### Build Release AAB
```bash
cd /app/frontend/android
./gradlew bundleRelease
```

### Build Debug APK
```bash
cd /app/frontend/android
./gradlew assembleDebug
```

---

## Important Notes

### Make Changes to Your App
After making changes to your React code:
1. `cd /app/frontend && yarn build`
2. `npx cap sync android`
3. Rebuild APK/AAB

### Update Version
Before each Play Store update, increment version in `android/app/build.gradle`:
```gradle
versionCode 2  // Increment by 1
versionName "1.0.1"  // Update version string
```

### Environment Variables
Your `.env` file with REACT_APP_BACKEND_URL is included in the build.
For production, consider:
- Using production backend URL
- Removing test buttons
- Adding analytics (Firebase, etc.)

---

## Troubleshooting

### Gradle Build Fails
```bash
cd /app/frontend/android
./gradlew clean
./gradlew bundleRelease
```

### Permissions Issues
Make gradlew executable:
```bash
chmod +x /app/frontend/android/gradlew
```

### Android Studio Not Found
You need Android Studio with:
- Android SDK 34
- Build Tools
- Platform Tools

Install from: https://developer.android.com/studio

---

## Testing Checklist

Before submitting to Play Store:

- [ ] Test all 6 maps
- [ ] Test customization (colors, trails)
- [ ] Test achievements unlock
- [ ] Test daily challenges
- [ ] Test scoring for both players
- [ ] Test physics (marbles don't escape)
- [ ] Test on different screen sizes
- [ ] Test offline functionality
- [ ] Remove debug/test features
- [ ] Verify no console errors
- [ ] Test app icon looks good
- [ ] Screenshots look professional

---

## Current App Structure

```
/app/frontend/
├── build/                 # Production React build
├── android/              # Native Android project
│   ├── app/
│   │   ├── src/main/
│   │   │   ├── res/     # Icons and resources
│   │   │   └── AndroidManifest.xml
│   │   └── build.gradle # App config
│   └── gradlew          # Gradle wrapper
├── src/                 # React source code
├── public/              # Public assets
└── capacitor.config.json # Capacitor config
```

---

## Play Store Requirements

✅ App must be stable (no crashes)
✅ Must comply with policies (no spam, malware, inappropriate content)
✅ Privacy policy if collecting personal data
✅ Target SDK 34 (Android 14)
✅ Min SDK 22 (Android 5.1)
✅ 64-bit support
✅ Content rating completed
✅ Store listing complete with graphics

---

## Support & Resources

- **Capacitor Docs:** https://capacitorjs.com/docs
- **Android Docs:** https://developer.android.com
- **Play Console Help:** https://support.google.com/googleplay/android-developer

---

**Good luck with your Play Store launch! 🚀**

Your Arena Marbles game is ready for the world!
