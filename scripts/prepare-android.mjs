import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

function run(cmd) {
  console.log(`> ${cmd}`);
  execSync(cmd, { stdio: 'inherit' });
}

const pkg = JSON.parse(fs.readFileSync(path.resolve('package.json'), 'utf8'));
const versionCode = Number.parseInt(process.env.APP_VERSION_CODE || '1', 10) || 1;
const versionName = process.env.APP_VERSION_NAME || pkg.version || '1.0.0';

const androidDir = path.resolve('android');
if (!fs.existsSync(androidDir)) {
  run('npx cap add android');
}

// Generate all Android adaptive launcher icons & splash screens from ./assets
run(
  'npx capacitor-assets generate --android --iconBackgroundColor "#114b59" --iconBackgroundColorDark "#114b59" --splashBackgroundColor "#114b59" --splashBackgroundColorDark "#114b59"'
);

const appMainDir = path.join(androidDir, 'app', 'src', 'main');
const javaPkgDir = path.join(appMainDir, 'java', 'com', 'ctvscompanion', 'app');
const valuesDir = path.join(appMainDir, 'res', 'values');
const xmlDir = path.join(appMainDir, 'res', 'xml');

fs.mkdirSync(valuesDir, { recursive: true });
fs.mkdirSync(xmlDir, { recursive: true });
fs.mkdirSync(javaPkgDir, { recursive: true });

// 1. Align Android theme colors with the CTVS Companion clinical teal palette
const colorsXml = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="colorPrimary">#1A5C6B</color>
    <color name="colorPrimaryDark">#114B59</color>
    <color name="colorAccent">#1A5C6B</color>
</resources>
`;
fs.writeFileSync(path.join(valuesDir, 'colors.xml'), colorsXml, 'utf8');

// 2. Expose cache/updates directory to FileProvider for Android APK installation
const filePathsXml = `<?xml version="1.0" encoding="utf-8"?>
<paths xmlns:android="http://schemas.android.com/apk/res/android">
    <external-path name="my_images" path="." />
    <cache-path name="my_cache_images" path="." />
    <cache-path name="apk_updates" path="updates/" />
</paths>
`;
fs.writeFileSync(path.join(xmlDir, 'file_paths.xml'), filePathsXml, 'utf8');

// 3. Add REQUEST_INSTALL_PACKAGES permission to AndroidManifest.xml
const manifestPath = path.join(appMainDir, 'AndroidManifest.xml');
let manifestXml = fs.readFileSync(manifestPath, 'utf8');
if (!manifestXml.includes('android.permission.REQUEST_INSTALL_PACKAGES')) {
  manifestXml = manifestXml.replace(
    '<uses-permission android:name="android.permission.INTERNET" />',
    `<uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.REQUEST_INSTALL_PACKAGES" />`
  );
  fs.writeFileSync(manifestPath, manifestXml, 'utf8');
}

// 4. Write native AppUpdaterPlugin.java (check GitHub release, stream APK download with progress, launch Android installer)
const appUpdaterJava = `package com.ctvscompanion.app;

import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import androidx.core.content.FileProvider;
import androidx.core.content.pm.PackageInfoCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.BufferedInputStream;
import java.io.BufferedReader;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

@CapacitorPlugin(name = "AppUpdater")
public class AppUpdaterPlugin extends Plugin {
    private static final String APK_FILENAME = "CTVS-Companion-update.apk";
    private final ExecutorService executor = Executors.newSingleThreadExecutor();

    @PluginMethod
    public void getAppInfo(PluginCall call) {
        try {
            Context context = getContext();
            PackageInfo info = context.getPackageManager().getPackageInfo(context.getPackageName(), 0);
            JSObject result = new JSObject();
            result.put("versionName", info.versionName != null ? info.versionName : "1.0.0");
            result.put("versionCode", PackageInfoCompat.getLongVersionCode(info));
            result.put("packageName", context.getPackageName());
            call.resolve(result);
        } catch (Exception ex) {
            call.reject("Unable to read installed app version", ex);
        }
    }

    @PluginMethod
    public void fetchJson(PluginCall call) {
        String targetUrl = call.getString("url", "");
        if (!isAllowedUpdateUrl(targetUrl)) {
            call.reject("Blocked untrusted update URL");
            return;
        }
        executor.execute(() -> {
            HttpURLConnection conn = null;
            try {
                conn = openFollowingRedirects(targetUrl, 8);
                int status = conn.getResponseCode();
                if (status < 200 || status >= 300) {
                    call.reject("HTTP " + status + " while checking updates");
                    return;
                }
                StringBuilder body = new StringBuilder();
                try (BufferedReader reader = new BufferedReader(
                    new InputStreamReader(conn.getInputStream(), StandardCharsets.UTF_8)
                )) {
                    String line;
                    while ((line = reader.readLine()) != null) {
                        body.append(line);
                    }
                }
                JSObject result = new JSObject();
                result.put("body", body.toString());
                call.resolve(result);
            } catch (Exception ex) {
                call.reject("Failed to check for updates: " + ex.getMessage(), ex);
            } finally {
                if (conn != null) conn.disconnect();
            }
        });
    }

    @PluginMethod
    public void downloadAndInstall(PluginCall call) {
        String apkUrl = call.getString("url", "");
        if (!isAllowedUpdateUrl(apkUrl)) {
            call.reject("Blocked untrusted APK download URL");
            return;
        }

        executor.execute(() -> {
            HttpURLConnection conn = null;
            try {
                File updatesDir = new File(getContext().getCacheDir(), "updates");
                if (!updatesDir.exists()) {
                    updatesDir.mkdirs();
                }
                File tempFile = new File(updatesDir, APK_FILENAME + ".part");
                File targetFile = new File(updatesDir, APK_FILENAME);
                if (tempFile.exists()) {
                    tempFile.delete();
                }

                conn = openFollowingRedirects(apkUrl, 8);
                int status = conn.getResponseCode();
                if (status < 200 || status >= 300) {
                    call.reject("Download failed with HTTP " + status);
                    return;
                }

                long totalBytes = conn.getContentLengthLong();
                long downloadedBytes = 0;
                int lastPercent = -1;

                try (
                    InputStream input = new BufferedInputStream(conn.getInputStream());
                    FileOutputStream output = new FileOutputStream(tempFile)
                ) {
                    byte[] buffer = new byte[16384];
                    int read;
                    while ((read = input.read(buffer)) != -1) {
                        output.write(buffer, 0, read);
                        downloadedBytes += read;
                        int percent = totalBytes > 0
                            ? (int) Math.min(100, (downloadedBytes * 100L) / totalBytes)
                            : -1;
                        if (percent != lastPercent && (percent < 0 || percent % 2 == 0 || percent == 100)) {
                            lastPercent = percent;
                            JSObject progress = new JSObject();
                            progress.put("percent", percent);
                            progress.put("downloadedBytes", downloadedBytes);
                            progress.put("totalBytes", totalBytes);
                            notifyListeners("downloadProgress", progress);
                        }
                    }
                    output.flush();
                }

                if (targetFile.exists()) {
                    targetFile.delete();
                }
                if (!tempFile.renameTo(targetFile)) {
                    call.reject("Failed to finalize downloaded APK file");
                    return;
                }

                String installState = launchApkInstaller(targetFile);
                JSObject result = new JSObject();
                result.put("status", installState);
                call.resolve(result);
            } catch (Exception ex) {
                call.reject("APK download failed: " + ex.getMessage(), ex);
            } finally {
                if (conn != null) conn.disconnect();
            }
        });
    }

    @PluginMethod
    public void installDownloadedApk(PluginCall call) {
        try {
            File targetFile = new File(new File(getContext().getCacheDir(), "updates"), APK_FILENAME);
            if (!targetFile.exists()) {
                call.reject("No downloaded APK available");
                return;
            }
            String installState = launchApkInstaller(targetFile);
            JSObject result = new JSObject();
            result.put("status", installState);
            call.resolve(result);
        } catch (Exception ex) {
            call.reject("Unable to launch Android installer: " + ex.getMessage(), ex);
        }
    }

    private String launchApkInstaller(File apkFile) {
        Context context = getContext();
        PackageManager pm = context.getPackageManager();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && !pm.canRequestPackageInstalls()) {
            Intent settingsIntent = new Intent(
                Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                Uri.parse("package:" + context.getPackageName())
            );
            settingsIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            context.startActivity(settingsIntent);
            return "permission_required";
        }

        Uri apkUri = FileProvider.getUriForFile(
            context,
            context.getPackageName() + ".fileprovider",
            apkFile
        );
        Intent installIntent = new Intent(Intent.ACTION_VIEW);
        installIntent.setDataAndType(apkUri, "application/vnd.android.package-archive");
        installIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
        context.startActivity(installIntent);
        return "installer_launched";
    }

    private HttpURLConnection openFollowingRedirects(String rawUrl, int maxRedirects) throws Exception {
        String currentUrl = rawUrl;
        for (int hop = 0; hop <= maxRedirects; hop++) {
            if (!isAllowedUpdateUrl(currentUrl)) {
                throw new SecurityException("Blocked redirect to untrusted host: " + currentUrl);
            }
            URL url = new URL(currentUrl);
            HttpURLConnection conn = (HttpURLConnection) url.openConnection();
            conn.setInstanceFollowRedirects(false);
            conn.setConnectTimeout(15000);
            conn.setReadTimeout(30000);
            conn.setRequestProperty("User-Agent", "CTVS-Companion-Android");
            conn.setRequestProperty("Accept", "application/json, application/vnd.android.package-archive, */*");
            int code = conn.getResponseCode();
            if (code == HttpURLConnection.HTTP_MOVED_PERM
                || code == HttpURLConnection.HTTP_MOVED_TEMP
                || code == HttpURLConnection.HTTP_SEE_OTHER
                || code == 307
                || code == 308) {
                String location = conn.getHeaderField("Location");
                conn.disconnect();
                if (location == null || location.isEmpty()) {
                    throw new IllegalStateException("Redirect without Location header");
                }
                currentUrl = new URL(url, location).toString();
                continue;
            }
            return conn;
        }
        throw new IllegalStateException("Too many redirects while fetching update");
    }

    private boolean isAllowedUpdateUrl(String rawUrl) {
        if (rawUrl == null || !rawUrl.startsWith("https://")) {
            return false;
        }
        try {
            String host = new URL(rawUrl).getHost().toLowerCase();
            return host.equals("github.com")
                || host.equals("api.github.com")
                || host.endsWith(".githubusercontent.com")
                || host.endsWith(".github.io");
        } catch (Exception ex) {
            return false;
        }
    }
}
`;
fs.writeFileSync(path.join(javaPkgDir, 'AppUpdaterPlugin.java'), appUpdaterJava, 'utf8');

// 5. Register AppUpdaterPlugin in MainActivity.java
const mainActivityJava = `package com.ctvscompanion.app;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(AppUpdaterPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
`;
fs.writeFileSync(path.join(javaPkgDir, 'MainActivity.java'), mainActivityJava, 'utf8');

// 6. Stamp versionCode / versionName and optional release signing config into android/app/build.gradle
const buildGradlePath = path.join(androidDir, 'app', 'build.gradle');
let buildGradle = fs.readFileSync(buildGradlePath, 'utf8');
buildGradle = buildGradle
  .replace(/versionCode\s+\d+/, `versionCode ${versionCode}`)
  .replace(/versionName\s+"[^"]+"/, `versionName "${versionName}"`);

if (
  process.env.ANDROID_KEYSTORE_PATH &&
  !buildGradle.includes('signingConfigs {')
) {
  buildGradle = buildGradle.replace(
    'buildTypes {',
    `signingConfigs {
        release {
            storeFile file(System.getenv("ANDROID_KEYSTORE_PATH"))
            storePassword System.getenv("ANDROID_KEYSTORE_PASSWORD")
            keyAlias System.getenv("ANDROID_KEY_ALIAS")
            keyPassword System.getenv("ANDROID_KEY_PASSWORD")
        }
    }
    buildTypes {`
  );
  buildGradle = buildGradle.replace(
    'release {',
    `release {
            signingConfig signingConfigs.release`
  );
}
fs.writeFileSync(buildGradlePath, buildGradle, 'utf8');

// 7. Sync the built Vite web bundle into Android assets
run('npx cap sync android');
console.log(
  `CTVS Companion Android project prepared successfully (v${versionName}, versionCode ${versionCode}).`
);
