# MyWorkPlan

**MyWorkPlan** is a lightweight, zero-build web application to plan and track **Smart Working (WFH)**, **On-Site** days, **Annual Leave**, **Company/Industrial Closures**, **Business Trips**, **Forfait Recovery**, and **Monthly Travel Costs**.

> Another Unsuspectable Tool by [UnsuspectableStudio](https://unsuspectablestudio.firebaseapp.com/en/)

## Features
- **Calendar & Next Month** side-by-side view with quick day-type selector and optional Brush mode.
- **Smart Working Limits**: fixed days/month, percentage of working days, or days/week, with visual alerts for excess days.
- **Auto-Planning**: fills free weekdays alternating Smart Working and On-Site weeks to minimize round trips.
- **Leave & Quarterly Forfait Tracking**: tracks full/half leave days (`0.5`), company closures, and quarterly forfait limits.
- **Cost Forecast & Actuals**: calculates round-trip highway tolls and overnight stays, with **CSV/Excel export**.
- **Custom Day Types & Industrial Closures**: define custom colors/rules and mark editable closure days.
- **Bilingual (IT / EN)** & **Light / Dark Theme**.

## Option 1: Use Locally (Zero Config)
1. Download or clone this repository.
2. Open `index.html` directly in any modern browser (or serve the folder with any static web server like Nginx, Apache, GitHub Pages, or Netlify).
3. All data is saved automatically in your browser's `localStorage` (with JSON export/import backup).

## Option 2: Self-Host in the Cloud (Firebase)
1. Create a free project on [Firebase Console](https://console.firebase.google.com/).
2. Enable **Authentication** (Google and/or Email/Password) and **Cloud Firestore**.
3. Copy `firebase-config.example.js` to `firebase-config.js` and paste your Firebase Web App config.
4. Deploy:
   ```bash
   npx firebase-tools deploy --only hosting,firestore:rules
   ```

## License
MIT License — Copyright (c) 2026 Paolo Scalia — UnsuspectableStudio
