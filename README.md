# CTVS Companion

**Cardiac z-scores and ICU drug dosing in one place**

CTVS Companion is an offline bedside reference Web & Android application for cardiothoracic and vascular surgery teams, combining:

1. **Cardiac Z-Scores** — BSA-indexed z-scores for ten cardiac structures from the Daubeney (Wessex) log-normal equations (*Cardiol Young* 1999), measurement → z-score lookup, interactive nomogram curves, and automatic flagging when BSA falls outside 0.1–2.0 m².
2. **ICU Drug Calculator** — Bidirectional infusion conversions (`dose ↔ ml/hr`) across 36 cardiac ICU drugs with titration tables and a weight-based syringe builder, a Running Infusions board with hourly/24-hour fluid totals, 43 weight-based boluses with automatic single-dose caps, and 55 searchable fixed adult standard doses.

Every calculation runs 100% locally on the device with no internet connection, backend, or patient identifiers required. Designed with a modular tool registry (`src/modules/registry.ts`) so future CTVS bedside tools plug in cleanly.

> **Important:** CTVS Companion supports clinical decisions; it does not replace them. Reference ranges and default dilutions reflect commonly used values and may differ from your institution's protocols. Check every dose, concentration and z-score independently before acting on it, and adjust for renal function, age and clinical context.
>
> **Developed by Dr. Alok Anshu, Department of CTVS, PGIMER, Chandigarh**

## Build & Auto-Update the Android App (APK) on GitHub — Free

This repository includes Capacitor configuration (`com.ctvscompanion.app`), a native Android `AppUpdater` plugin, custom clinical teal adaptive icon & splash assets, and an automated GitHub Actions build workflow (`.github/workflows/build-android.yml`).

1. Push this project to a **public** GitHub repository (default branch `main`).
2. Open the **Actions** tab and run **Build Android APK** (it also runs automatically on every push to `main`).
3. On every build, GitHub Actions automatically:
   - Increments Android `versionCode` (`github.run_number`) and stamps `versionName` (`1.0.0+<build>`).
   - Publishes a **GitHub Release** with both **`CTVS-Companion.apk`** and **`update.json`**.
   - Uploads **`CTVS-Companion-APK`** as a workflow artifact.
4. Install **`CTVS-Companion.apk`** on your Android phone (from **Releases** or **Actions → Artifacts**).
5. Whenever you push future changes to `main`, installed phones automatically detect the newer GitHub Release when online, auto-download `CTVS-Companion.apk` in the background (configurable in **About → App Updates**), and open Android's native installer prompt.

### Optional: One-Time Signing Secret for Seamless In-Place Android Upgrades

Android only allows installing a newer APK directly on top of an older one if both APKs are signed with the **same keystore** (otherwise Android asks you to uninstall the old version first). To enable seamless in-place upgrades forever:

1. Generate a keystore once on your computer:
   ```bash
   keytool -genkeypair -v -keystore ctvs-release.jks -alias ctvs -keyalg RSA -keysize 2048 -validity 10000
   base64 -w 0 ctvs-release.jks
   ```
2. In your GitHub repository, open **Settings → Secrets and variables → Actions** and add:
   - `ANDROID_KEYSTORE_BASE64` (the base64 output)
   - `ANDROID_KEYSTORE_PASSWORD`
   - `ANDROID_KEY_ALIAS` (`ctvs`)
   - `ANDROID_KEY_PASSWORD`

When these secrets are present, GitHub Actions automatically builds and publishes a signed release APK; if omitted, it falls back cleanly to a debug APK.

## Host the Web App on GitHub Pages — Free

1. In your GitHub repository, open **Settings → Pages**.
2. Under **Build and deployment → Source**, select **GitHub Actions**.
3. Push to `main` or run **Deploy to GitHub Pages** from the **Actions** tab.
4. Your live URL will appear at `https://<your-username>.github.io/<repository-name>/`.

## Local Development

```bash
npm install
npm run dev
```

To prepare the native Android project locally (for Android Studio):

```bash
npm run build
npm run android:prepare
npx cap open android
```
