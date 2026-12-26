#!/bin/bash
# Erzeugt das Android-Projekt bei jedem Lauf neu und baut daraus out/Partyspiele.apk.
# PARTYSPIELE_KEYSTORE: eine Zeile „Passwort:Base64 der PKCS12-Datei“. Ohne Schlüssel entsteht nur eine Test-APK.
set -euo pipefail
cd "$(dirname "$0")"
rm -rf android www out
mkdir -p www out
cp index.html www/index.html
npm install --no-audit --no-fund
npx cap add android

APP=android/app
RES=$APP/src/main/res
JAVA=$APP/src/main/java/de/partyspiele/app
mkdir -p "$JAVA"
cp android-teil/*.java "$JAVA/"
cp -r android-teil/res/. "$RES/"
# Startbild und Symbole von Capacitor durch eigene ersetzen
find "$RES" -name 'splash.png' -delete
find "$RES" -name 'ic_launcher*' -not -path '*/mipmap-anydpi-v26/*' -delete
rm -f "$RES"/values/ic_launcher_background.xml
mkdir -p "$RES/drawable-nodpi" "$RES/mipmap-xxxhdpi"
cp symbole/icon-fg.png "$RES/drawable-nodpi/symbol_vorn.png"
cp symbole/icon-bg.png "$RES/drawable-nodpi/symbol_hinten.png"
cp symbole/icon-legacy.png "$RES/mipmap-xxxhdpi/ic_launcher.png"
cp symbole/icon-legacy.png "$RES/mipmap-xxxhdpi/ic_launcher_round.png"

python3 - <<'PY'
p = 'android/app/src/main/AndroidManifest.xml'
s = open(p, encoding='utf-8').read()
assert s.count('</application>') == 1 and s.count('</manifest>') == 1
s = s.replace('</application>', '''        <provider android:name=".ApkProvider" android:authorities="${applicationId}.updateapk" android:exported="false" android:grantUriPermissions="true">
            <meta-data android:name="android.support.FILE_PROVIDER_PATHS" android:resource="@xml/update_apk_paths" />
        </provider>
    </application>''')
s = s.replace('</manifest>', '''    <uses-permission android:name="android.permission.VIBRATE" />
    <uses-permission android:name="android.permission.REQUEST_INSTALL_PACKAGES" />
</manifest>''')
# Spielstände bleiben auf dem Gerät, wie es in der App steht (keine Google-Sicherung)
assert s.count('android:allowBackup="true"') == 1
s = s.replace('android:allowBackup="true"', 'android:allowBackup="false"')
open(p, 'w', encoding='utf-8').write(s)
# Startbild ab Android 12: dunkler Hintergrund wie die App
p = 'android/app/src/main/res/values/styles.xml'
s = open(p, encoding='utf-8').read()
a = '<item name="android:background">@drawable/splash</item>'
assert s.count(a) == 1
s = s.replace(a, a + '<item name="windowSplashScreenBackground">#0d0b19</item>')
open(p, 'w', encoding='utf-8').write(s)
PY

# Die Nummer muss bei jedem Bau steigen, sonst lehnt Android das Update ab
N=${GITHUB_RUN_NUMBER:-1}
VN=$(sed -nE "s/.*[^A-Za-z]VN='([0-9.]+)'.*/\1/p" index.html | head -1)
[ -n "$VN" ]
sed -i -E "s/versionCode [0-9]+/versionCode $((N * 10))/; s/versionName \"[^\"]*\"/versionName \"$VN.$N\"/" $APP/build.gradle
grep -q "versionCode $((N * 10))$" $APP/build.gradle

TYP=debug
if [ -n "${PARTYSPIELE_KEYSTORE:-}" ]; then
  TYP=release
  K=$(printf '%s' "$PARTYSPIELE_KEYSTORE" | tr -d '[:space:]')
  export PS_PASS="${K%%:*}"
  # Passwort und Schlüssel einzeln verdecken: GitHub verdeckt von sich aus nur das ganze Secret
  if [ -n "${GITHUB_ACTIONS:-}" ]; then echo "::add-mask::$PS_PASS"; echo "::add-mask::${K#*:}"; fi
  export PS_STORE="$(mktemp)"
  trap 'rm -f "$PS_STORE"' EXIT
  printf '%s' "${K#*:}" | base64 -d > "$PS_STORE"
  cat >> $APP/build.gradle <<'GRADLE'

android {
    signingConfigs {
        fest {
            storeFile file(System.getenv("PS_STORE"))
            storeType "pkcs12"
            storePassword System.getenv("PS_PASS")
            keyAlias "app"
            keyPassword System.getenv("PS_PASS")
        }
    }
    buildTypes { release { signingConfig signingConfigs.fest } }
}
GRADLE
fi

npx cap sync android
cd android
chmod +x gradlew
if [ $TYP = release ]; then ./gradlew --no-daemon assembleRelease; else ./gradlew --no-daemon assembleDebug; fi
cd ..
cp $APP/build/outputs/apk/$TYP/app-$TYP.apk out/Partyspiele.apk
ls -la out
