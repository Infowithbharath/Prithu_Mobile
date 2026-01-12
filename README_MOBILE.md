# Prithu Mobile App

This is the React Native (Expo) version of the Prithu web application.

## Setup

1.  **Install Dependencies**:
    If you haven't already, run:
    ```bash
    npm install
    ```

2.  **Configure API URL**:
    Open `src/services/api.js`.
    -   If running on **Android Emulator**, the default `http://10.0.2.2:5000/web/api` should work if your backend is running on port 5000.
    -   If running on a **Physical Device**, replace `10.0.2.2` with your computer's local IP address (e.g., `192.168.1.x`).
    -   Ensure your backend is running (`node server.js` in the backend folder).

## Running the App

```bash
npx expo start
```

-   Press `a` for Android Emulator.
-   Press `i` for iOS Simulator.
-   Scan the QR code with the Expo Go app on your physical device.

## Features Implemented

-   **Splash Screen**: Animated logo entry.
-   **Authentication**:
    -   Login (Email/Password).
    -   Register (Email -> OTP -> Details).
    -   Glassmorphism UI matching the web.
    -   Video Background.
-   **State Management**: `AuthContext` with `AsyncStorage` for session persistence.

## Troubleshooting

-   **Network Error**: Check `src/services/api.js` IP address. Ensure Backend is running.
-   **UI Issues**: If Blur/Video doesn't show on Android, ensure you are not in "Low Power Mode" which sometimes disables high-end graphics on some devices, though standard emulators are fine.
