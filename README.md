# Aster Calculator

Aster is a responsive scientific calculator built with plain HTML, CSS and JavaScript. It runs in a browser and can also be packaged as a Windows desktop app or Android app.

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

Use Node.js 24 or newer:

```bash
npm install
npm test
npm run build:web
```

You can open `index.html` directly in a modern browser or serve the project with:

```bash
npx --yes http-server .
```

## Android APK

The project uses Capacitor 8.7.1. Android 8 (API 26) and newer are supported.

### Build locally

Install Android Studio 2026.1.4 or newer, Android SDK Platform 36, and JDK 21. Then run:

```bash
npm install
npm run build:web
npx cap add android
npx cap sync android
cd android
./gradlew assembleDebug
```

On Windows, use `gradlew.bat assembleDebug`.

The installable debug APK is created at:

`android/app/build/outputs/apk/debug/app-debug.apk`

### Build automatically on GitHub

The workflow at `.github/workflows/android-apk.yml` builds an APK when code is pushed to `main`, when manually started, and when a GitHub Release is published.

1. Open the repository's **Actions** tab.
2. Select **Build Aster Android APK**.
3. Open the latest completed run.
4. Download **Aster-Calculator-Android-APK** from its Artifacts section.

When you publish a GitHub Release, the workflow builds the APK and attaches `Aster-Calculator-Android-debug.apk` to that release automatically.

**Signing note:** This workflow currently produces a debug-signed APK for testing and direct installation. It is suitable as a GitHub Release download for testers, but it is not a production signing setup for Google Play. Before distributing production updates, configure a persistent release keystore using GitHub Actions secrets. Never commit a keystore or its passwords to this repository.

## Project structure

```text
aster-calculator/
├── .github/workflows/android-apk.yml
├── scripts/prepare-web.mjs
├── src/
│   ├── app.js
│   └── calculator.js
├── tests/calculator.test.js
├── capacitor.config.json
├── index.html
├── main.cjs
├── package.json
└── styles.css
```

## Tech stack

- HTML5 and CSS3
- Vanilla JavaScript (ES modules)
- Electron for the portable Windows desktop build
- Capacitor 8.7.1 for the Android application
- GitHub Actions for automated APK builds

## License

MIT. See [LICENSE](LICENSE).
