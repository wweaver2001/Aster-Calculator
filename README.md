# Aster Calculator

Aster is a responsive scientific calculator built with plain HTML, CSS and JavaScript. The same interface can run in a browser, as a portable Windows desktop app, or inside an Android app.

## Features

- Standard and scientific calculator modes
- Trigonometric, logarithmic, root, power and factorial operations
- Degree/radian switching and adjustable decimal precision
- Calculation history and memory controls
- Light and dark themes
- Keyboard input and copy-result support
- Responsive layout for desktop and mobile screens
- Local calculation history; no account or backend required

## Run the web version

Use a Node.js 24 or newer:

```bash
npm test
```

You can also open `index.html` directly in a modern browser. For a local server:

```bash
npx --yes http-server .
```

## Build the portable Windows EXE locally

On Windows 10/11 with Node.js 24 or newer:

```bash
npm install
npm run dist:win
```

The portable executable is created in `release/`. It does not need a conventional installer. The first launch may take a moment while the portable app extracts its files.

## Build the Android APK locally

Install Android Studio 2026.1.4 or newer, the Android SDK Platform 37, and JDK 21 (or use the JDK bundled with Android Studio). Then run:

```bash
npm install
npm run build:web
npx cap add android
npx cap sync android
cd android
./gradlew assembleDebug
```

On Windows, use `gradlew.bat assembleDebug` instead of `./gradlew assembleDebug`.

The debug APK is created at:

`android/app/build/outputs/apk/debug/app-debug.apk`

For a signed release APK, create a signing key and configure Android release signing in the generated Android project. Do not commit private signing keys or passwords to GitHub.

## Build both apps using GitHub Actions

The repository includes `.github/workflows/build-apps.yml`. After pushing the project to the `main` or `master` branch:

1. Open the repository on GitHub.
2. Select **Actions**.
3. Open **Build Aster Calculator apps**.
4. Wait for both jobs to complete.
5. Open the completed workflow run and download the two artifacts:
   - `Aster-Calculator-Windows-Portable`
   - `Aster-Calculator-Android-APK`

The workflow can also be started manually using **Run workflow**. Artifacts are retained for 30 days. The Android workflow uses Capacitor 9 and produces a debug APK suitable for testing and sideloading; it is not a Play Store signed release. The app supports Android API 26 and newer.

## Project structure

```text
aster-calculator/
├── .github/workflows/build-apps.yml
├── scripts/prepare-web.mjs
├── src/
│   ├── app.js
│   └── calculator.js
├── tests/
│   └── calculator.test.js
├── capacitor.config.json
├── index.html
├── main.cjs
├── package.json
└── styles.css
```

## Tech stack

- HTML5 and CSS3
- Vanilla JavaScript (ES modules)
- Electron 45 for the Windows desktop wrapper
- Capacitor 9 for the Android WebView wrapper
- GitHub Actions for cloud builds

## License

MIT. See [LICENSE](LICENSE).
