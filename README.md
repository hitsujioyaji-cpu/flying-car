# Neon Coast Flyer

A 16-second animation made in Blender: a blocky 80s car on a neon beach road closes its
gull-wing doors, lifts off, folds its wheels flat, loops once and flies into a striped
synthwave sunset.

This repo is a small installable web app (PWA) that plays the video.

## Install on a Mac

- **Safari (macOS Sonoma or later):** open the site, then **File → Add to Dock**.
- **Chrome / Edge:** open the site, then click the install icon at the right end of the
  address bar (or the app's **Install app** button).

After the first full play, the video is saved for offline viewing.

## Files

- `index.html` – the player page
- `manifest.webmanifest` – app name, colours and icons
- `sw.js` – service worker for fast start and offline playback
- `flying-car.mp4` – the rendered animation (1920×1080, 24 fps)
- `icons/` – app icons rendered from the scene
