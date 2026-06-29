# 🛒 FreshCart – Smart Grocery Assistant PWA

A mobile-first Progressive Web App for managing your grocery inventory, shopping list, and food waste.

---

## 📱 How to Deploy to GitHub Pages (Free)

### Step 1: Create a GitHub Account
Go to [github.com](https://github.com) and sign up for free.

### Step 2: Create a New Repository
1. Click the **+** button → **New repository**
2. Name it `freshcart` (or anything you like)
3. Set it to **Public**
4. Click **Create repository**

### Step 3: Upload the Files
1. Click **uploading an existing file** on the repo page
2. Drag ALL these files into the upload box:
   - `index.html`
   - `styles.css`
   - `script.js`
   - `manifest.json`
   - `service-worker.js`
   - `icons/` folder (with both PNG files inside)
3. Click **Commit changes**

### Step 4: Enable GitHub Pages
1. Go to your repo → **Settings** tab
2. Scroll to **Pages** in the left sidebar
3. Under **Source**, select **Deploy from a branch**
4. Choose `main` branch, `/ (root)` folder
5. Click **Save**

### Step 5: Get Your URL
After ~1 minute, your app will be live at:
```
https://YOUR-USERNAME.github.io/freshcart/
```

---

## 📲 Add to iPhone Home Screen
1. Open the URL in **Safari** (must be Safari, not Chrome)
2. Tap the **Share button** (box with arrow)
3. Scroll down and tap **Add to Home Screen**
4. Tap **Add**

Your app now works like a native iPhone app — offline too! 🎉

---

## ✨ Features
- **Pantry Tracker** — track what you have with expiration estimates
- **Smart Shopping List** — items auto-appear when unchecked
- **Eat Soon** — see what expires first to reduce food waste
- **Price Compare** — compare prices across Aldi, Walmart, Target, Costco, Publix, Trader Joe's
- **Store Mode** — quick check-off mode while you shop
- **AI Suggestions** — smart restocking tips based on your habits
- **Offline Support** — works without internet after first load
- **Works as iPhone App** — add to home screen via Safari

---

## 📁 File Structure
```
freshcart/
├── index.html          ← Main app
├── styles.css          ← All styles
├── script.js           ← All logic + data
├── manifest.json       ← PWA config
├── service-worker.js   ← Offline support
└── icons/
    ├── icon-192.png    ← App icon
    └── icon-512.png    ← App icon (large)
```

All data is stored in your browser's localStorage — no server, no account needed.
