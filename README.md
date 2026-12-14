# Cardiac Z Score

A clinical Web & Android application implementing the **Daubeney et al. (1999)** log-normal BSA cardiac structure z-score nomogram (Table 1D-2), with Du Bois BSA calculation, reverse z-score lookup, interactive nomogram curves, and inline clinical reference explanations.

All calculations run 100% locally with no backend or API keys required, so both the **Web app** and the **Android APK** build and host completely free on GitHub.

## Build the Android App (APK) on GitHub — Free

This repository includes Capacitor configuration (`com.cardiaczscore.app`), the custom **Cardiac Z Score** adaptive icon and splash screen assets, and an automated GitHub Actions build workflow (`.github/workflows/build-android.yml`).

1. Push this project to a GitHub repository (default branch `main`).
2. Open the **Actions** tab in your GitHub repository.
3. Click **Build Android APK** (it runs automatically on every push to `main`, or click **Run workflow** manually).
4. Once complete, scroll to **Artifacts** and download **`Cardiac-Z-Score-APK`** (`Cardiac-Z-Score.apk`).
5. Copy the APK to your Android phone and tap it to install (allow installing apps from your browser/files app when prompted).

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
