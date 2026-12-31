# Kesar 2027

A single-screen New Year 2027 countdown and midnight celebration web app (plus a standalone zero-dependency Python desktop version).

## How It Works

- **Before 12:00 AM (January 1, 2027):** Pure black screen showing only the live countdown timer.
- **At 12:00:00:** Automatically reveals **Happy New Year, 2027.** along with fireworks, multi-wave confetti and marigold petal cannons, floating sky lanterns, ambient glow, color themes (**Kesar**, **Peacock**, **Rose**, **Emerald**), and an optional sound toggle.
- After midnight, tap or click anywhere in the sky to burst more fireworks.

## Run the Web App Locally

```bash
npm install
npm run dev
```

To create a production build:

```bash
npm run build
npm run preview
```

## Deploy to GitHub Pages

1. Push this repository to GitHub on the `main` branch.
2. In your GitHub repository, open **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **GitHub Actions**.
4. Every push to `main` automatically runs `.github/workflows/deploy.yml` and publishes the live site.

## Run the Python Version

No extra packages are required—uses Python's built-in `tkinter` library:

```bash
python kesar_2027.py
```

Press `Esc` to exit.
