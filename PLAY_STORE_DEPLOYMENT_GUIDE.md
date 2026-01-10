# Arena Marbles - Google Play Store Deployment Guide

## ✅ Setup Complete!

Capacitor has been installed and configured for your Arena Marbles game with **full features**!

---

## Current Status

✅ Capacitor Core installed (v6.1.2)  
✅ Android platform added  
✅ React app built successfully  
✅ Web assets synced to Android project  
✅ App configured:
   - **App Name:** Arena Marbles
   - **Package ID:** com.arenamarbles.game
   - **Version:** 1.0.0
   - **Build Directory:** /app/frontend/build

---

## 🎮 Game Features

### Core Gameplay
- **Local Play** - 2 players on same device with Pass-and-Play mode
- **Play vs AI** - 4 difficulty levels (Easy, Medium, Hard, Expert)
- **Online PvP** - Real-time multiplayer via WebSocket
  - Quick Match (random opponents)
  - Private Rooms (invite friends with code)

### Progression & Customization
- **21 Unique Maps** with unlock progression
- **Marble Customization** - Colors and trail effects (Glow, Fire, Rainbow)
- **Achievement System** with rewards
- **Tier Rankings** - Bronze, Silver, Gold, Diamond
- **Leaderboards** and player profiles

### User Accounts
- **Username/Password Login** - Traditional authentication
- **Google Sign-In** - One-click login via Google
- **Guest Mode** - Play without account (local storage)
- **Account Recovery** - Recover by name if data is lost

### Technical
- **Physics-based gameplay** with Matter.js
- **Backend Persistence** - Stats saved to MongoDB
- **JWT Authentication** - Secure session management

---

## 🚀 Building the APK

### Step 1: Deploy the Backend First!

**IMPORTANT:** Before building the app, deploy your backend so the app can connect to it.

1. In Emergent, click **"Deploy"** to deploy your backend
2. Once deployed, you'll get a production URL like: `https://your-app.emergentagent.com`
3. This URL is already configured in your `.env` file

### Step 2: Download the Project

Use Emergent's **"Download"** feature to get all project files as a ZIP.

### Step 3: Install Android Studio

1. Download from: https://developer.android.com/studio
2. Install Android SDK 34 during setup
3. Install Java JDK 17 if not already installed

### Step 4: Open the Android Project

1. Extract the downloaded ZIP
2. Open Android Studio
3. File → Open → Select the `frontend/android` folder
4. Wait for Gradle sync to complete (may take a few minutes)
5. If prompted, install missing SDK components

### Step 5: Build Debug APK (Testing)

1. Build → Build Bundle(s) / APK(s) → Build APK(s)
2. APK location: `android/app/build/outputs/apk/debug/app-debug.apk`
3. Transfer to your Android phone and install

### Step 6: Test on Device

1. Connect your Android device via USB
2. Enable USB Debugging in Developer Options
3. Click "Run" (green play button) in Android Studio
4. Test all features:
   - Login/Register
   - Google Sign-In
   - Play vs AI
   - Local 2-Player with Pass-and-Play
   - Online multiplayer (requires 2 devices)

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

⚠️ **CRITICAL:** Save this keystore file securely! You'll need it for ALL future updates. If lost, you cannot update your app.

### 2. Configure Signing

Create `frontend/android/key.properties`:

```properties
storePassword=YOUR_STORE_PASSWORD
keyPassword=YOUR_KEY_PASSWORD
keyAlias=arena-marbles
storeFile=arena-marbles-release.keystore
```

Update `frontend/android/app/build.gradle` to use the keystore (add before `android {`):

```gradle
def keystoreProperties = new Properties()
def keystorePropertiesFile = rootProject.file('key.properties')
if (keystorePropertiesFile.exists()) {
    keystoreProperties.load(new FileInputStream(keystorePropertiesFile))
}
```

And inside `android { ... }`:

```gradle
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
        minifyEnabled true
        proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
    }
}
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
4. Verify identity (may take 1-2 days)

### 5. Create New App

1. In Play Console, click **"Create app"**
2. Enter app details:
   - App name: Arena Marbles
   - Default language: English
   - App or game: Game
   - Free or paid: Free

### 6. Prepare Store Listing

**Required Assets:**

| Asset | Size | Format |
|-------|------|--------|
| App Icon | 512x512 | PNG |
| Feature Graphic | 1024x500 | PNG |
| Phone Screenshots | Min 2, Max 8 | PNG/JPEG |

**Store Listing Content:**

**Title:** Arena Marbles - Online PvP Battle

**Short Description (80 chars max):**
```
Physics-based marble battles! Play vs AI, local friends, or online opponents.
```

**Full Description:**
```
🎮 ARENA MARBLES - The Ultimate Marble Battle Game!

Challenge players worldwide or AI opponents in intense marble battles! Drag to aim, release to launch, and hit your opponent's marble to score points.

🤖 PLAY VS AI
✓ 4 Difficulty Levels - Easy, Medium, Hard, Expert
✓ Smart AI that adapts to your skill
✓ Perfect for practice or solo play

🌐 ONLINE MULTIPLAYER
✓ Quick Match - Find random opponents instantly
✓ Private Rooms - Create rooms and invite friends with codes
✓ Real-time gameplay with WebSocket technology
✓ Global leaderboards

👥 LOCAL 2-PLAYER
✓ Pass-and-Play mode for same-device gameplay
✓ Perfect for playing with friends in person

🏆 PROGRESSION SYSTEM
✓ 21 unique arena maps with different obstacles
✓ Unlock maps by winning games
✓ Customize marble colors and trail effects (Glow, Fire, Rainbow!)
✓ Achievement system with rewards
✓ Tier ranking: Bronze → Silver → Gold → Diamond

🔐 ACCOUNTS & PROFILES
✓ Create account or sign in with Google
✓ Play as guest without account
✓ Stats and progress saved to cloud
✓ Recover account if you switch devices

🎯 HOW TO PLAY
1. Choose your game mode (AI, Local, or Online)
2. Drag your marble to aim
3. Release to launch
4. Hit opponent's marble to score
5. First to reach the point cap wins!

⚡ FEATURES
✓ Realistic physics simulation
✓ Beautiful minimalist design
✓ Smooth 60fps gameplay
✓ Works offline (AI & Local modes)

Completely FREE - No ads, no purchases!
Download now and start battling!
```

**Category:** Games > Casual  
**Content Rating:** Everyone  
**Tags:** multiplayer, online, physics, casual, marble, pvp, ai, battle

### 7. Content Rating Questionnaire

In Play Console, complete the content rating questionnaire:
- Violence: None
- Sexual content: None
- Language: None
- Controlled substances: None
- User interaction: Yes (online multiplayer)

### 8. Upload AAB & Submit

1. Go to Production → Create new release
2. Upload your `app-release.aab` file
3. Add release notes
4. Review and rollout

---

## 🔧 Maintenance Commands

### Rebuild after code changes
```bash
cd /app/frontend
yarn build
npx cap sync android
```

### Update version (before each update)
Edit `android/app/build.gradle`:
```gradle
versionCode 2  // Increment by 1 for each release
versionName "1.0.1"
```

### Check Capacitor status
```bash
npx cap doctor
```

---

## 📋 Pre-Launch Checklist

### Backend
- [ ] Deploy backend via Emergent
- [ ] Verify backend URL works
- [ ] Test API endpoints

### Testing
- [ ] Test login/register with username & password
- [ ] Test Google Sign-In
- [ ] Test Play vs AI (all 4 difficulties)
- [ ] Test Local 2-Player with Pass-and-Play
- [ ] Test online Quick Match (needs 2 devices)
- [ ] Test private room codes
- [ ] Test all 21 maps load properly
- [ ] Test marble customization (colors, trails)
- [ ] Test physics (marbles don't escape arena)
- [ ] Test on different screen sizes
- [ ] Test profile stats save correctly

### Store Assets
- [ ] Create app icon (512x512 PNG)
- [ ] Create feature graphic (1024x500 PNG)
- [ ] Take at least 4 screenshots
- [ ] Write store description

### Release
- [ ] Generate signing keystore
- [ ] Backup keystore securely!
- [ ] Build signed release AAB
- [ ] Complete content rating questionnaire
- [ ] Set up privacy policy URL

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
- Install Android SDK 34, Build Tools 34.0.0

**Build fails with Java error:**
- Make sure Java 17 is installed
- Set JAVA_HOME environment variable

**App crashes on launch:**
- Check Logcat in Android Studio for errors
- Verify backend URL is correct in `.env`

**Google Sign-In not working:**
- Make sure backend is deployed and accessible
- Check browser console for CORS errors

**Online play not connecting:**
- Verify backend is running
- Check internet permissions in AndroidManifest.xml
- Test WebSocket connection

---

## 📚 Resources

- Capacitor Docs: https://capacitorjs.com/docs
- Android Developer: https://developer.android.com
- Play Console Help: https://support.google.com/googleplay/android-developer
- Emergent Deployment: Use the Deploy button in Emergent UI

---

## 🎉 Congratulations!

Your Arena Marbles game is ready for the Play Store! Follow this guide step by step, and you'll have your game published for millions of Android users to enjoy.

**Good luck with your Play Store launch! 🚀🎮**
