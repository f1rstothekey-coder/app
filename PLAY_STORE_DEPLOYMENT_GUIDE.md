# Arena Marbles - Google Play Store Deployment Guide

## ✅ Setup Complete!

Capacitor has been installed and configured for your Arena Marbles game with **Online PvP Multiplayer**!

---

## Current Status

✅ Capacitor Core installed (v6.1.2)  
✅ Android platform added  
✅ React app built successfully with online multiplayer  
✅ Web assets synced to Android project  
✅ App configured:
   - **App Name:** Arena Marbles
   - **Package ID:** com.arenamarbles.game
   - **Version:** 1.0.0
   - **Build Directory:** /app/frontend/build

---

## 🎮 Game Features

- **Local Play** - 2 players on same device
- **Online PvP** - Real-time multiplayer via WebSocket
  - Quick Match (random opponents)
  - Private Rooms (invite friends with code)
- **21 Unique Maps** with unlock progression
- **Marble Customization** - Colors and trail effects (Glow, Fire, Rainbow)
- **Achievement System** with rewards
- **Leaderboards** and player profiles
- **Physics-based gameplay** with Matter.js

---

## 🚀 Building the APK

### Option 1: Build Locally with Android Studio (Recommended)

Since the Android SDK is not available in this cloud environment, you need to build locally:

**Step 1: Download the project**
- Use Emergent's "Download" feature to get the project files

**Step 2: Install Android Studio**
- Download from: https://developer.android.com/studio
- Install Android SDK 34 during setup

**Step 3: Open the Android project**
```bash
# Navigate to the project
cd frontend
```

**Step 4: Open in Android Studio**
- File → Open → Select the `frontend/android` folder
- Wait for Gradle sync to complete (may take a few minutes)
- If prompted, install missing SDK components

**Step 5: Build Debug APK**
- Build → Build Bundle(s) / APK(s) → Build APK(s)
- APK location: `android/app/build/outputs/apk/debug/app-debug.apk`

**Step 6: Install on Device**
- Connect your Android device via USB
- Enable USB Debugging in Developer Options
- Click "Run" in Android Studio

### Option 2: Command Line Build

If you have Android SDK installed locally:

```bash
cd frontend/android
export ANDROID_SDK_ROOT=/path/to/android/sdk
export JAVA_HOME=/path/to/java/17
./gradlew assembleDebug
```

---

## 📱 Play Store Submission

### 1. Generate Signing Key

For Play Store release, you need to sign your app:

```bash
cd frontend/android
keytool -genkey -v -keystore arena-marbles-release.keystore \
  -alias arena-marbles \
  -keyalg RSA -keysize 2048 -validity 10000
```

⚠️ **IMPORTANT:** Save this keystore file securely! You'll need it for all future updates.

### 2. Configure Signing

Create `frontend/android/key.properties`:

```properties
storePassword=YOUR_STORE_PASSWORD
keyPassword=YOUR_KEY_PASSWORD
keyAlias=arena-marbles
storeFile=arena-marbles-release.keystore
```

### 3. Build Release AAB

```bash
cd frontend/android
./gradlew bundleRelease
```

Output: `android/app/build/outputs/bundle/release/app-release.aab`

### 4. Create Google Play Console Account

1. Go to https://play.google.com/console
2. Pay one-time $25 registration fee
3. Create developer account

### 5. Prepare Store Listing

**Required Assets:**
- App Icon: 512x512 PNG
- Feature Graphic: 1024x500 PNG  
- Screenshots: At least 2, up to 8

**Store Listing:**

**Title:** Arena Marbles

**Short Description:**
```
Online PvP marble battle! Challenge friends or random opponents in physics-based arena combat.
```

**Full Description:**
```
Arena Marbles - The Ultimate Online Marble Battle!

Challenge players worldwide in intense marble battles! Drag to aim, release to launch, and hit your opponent's marble to score points.

🌐 ONLINE MULTIPLAYER
✓ Quick Match - Find random opponents instantly
✓ Private Rooms - Create rooms and invite friends with codes
✓ Real-time gameplay with WebSocket technology

🎮 GAME FEATURES
✓ 21 unique arena maps with different obstacles
✓ Unlock maps by winning games
✓ Customize marble colors and trail effects (Glow, Fire, Rainbow!)
✓ Achievement system with rewards
✓ Leaderboards and player profiles
✓ Tier ranking system (Bronze to Diamond)
✓ Local 2-player multiplayer
✓ Realistic physics simulation
✓ Beautiful minimalist design

🎯 HOW TO PLAY
1. Choose Online Play or Local Play
2. Drag your marble to aim
3. Release to launch
4. Hit opponent's marble to score
5. First to 10 points wins!

Perfect for quick battles with friends anywhere in the world!
Completely FREE - No ads, no purchases!
```

**Category:** Games > Casual  
**Content Rating:** Everyone  
**Tags:** multiplayer, online, physics, casual, marble game, pvp

---

## 🔧 Quick Commands

### Rebuild after code changes
```bash
cd /app/frontend
yarn build
npx cap sync android
```

### Update version (before each update)
Edit `android/app/build.gradle`:
```gradle
versionCode 2  // Increment by 1
versionName "1.0.1"
```

---

## ⚠️ Important: Backend URL

The app connects to a backend for online play. For production:

1. **Deploy your backend** to a production server
2. **Update** `frontend/.env`:
   ```
   REACT_APP_BACKEND_URL=https://your-production-server.com
   ```
3. **Rebuild** the app

---

## 📋 Pre-Launch Checklist

- [ ] Test online Quick Match with 2 devices
- [ ] Test room codes work correctly
- [ ] Test all 21 maps load properly
- [ ] Test marble customization (colors, trails)
- [ ] Test physics (marbles don't escape arena)
- [ ] Test on different screen sizes
- [ ] Create app icon (512x512)
- [ ] Take screenshots for store listing
- [ ] Deploy backend to production server
- [ ] Update REACT_APP_BACKEND_URL
- [ ] Generate signing keystore
- [ ] Build signed release AAB

---

## 🆘 Troubleshooting

**Gradle sync fails:**
```bash
cd frontend/android
./gradlew clean
./gradlew build
```

**Missing SDK:**
- Open Android Studio → Tools → SDK Manager
- Install Android SDK 34

**WebSocket not connecting:**
- Check backend is running
- Verify REACT_APP_BACKEND_URL is correct
- Check internet permissions in AndroidManifest.xml

---

## 📚 Resources

- Capacitor: https://capacitorjs.com/docs
- Android: https://developer.android.com
- Play Console: https://play.google.com/console

---

**Good luck with your Play Store launch! 🚀🎮**
