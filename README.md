# WEBP to PNG Copier

A simple, lightweight browser extension for Microsoft Edge (and Google Chrome) that adds a right-click context menu option to easily copy any image on the web—especially WEBP images—to your system clipboard as a standard PNG.

This solves the common annoyance of copying a WEBP image from a browser and being unable to paste it into image editors (like Photoshop) or chat applications (like Discord) that do not fully support the WEBP format.

## Features
* **Right-click Integration**: Adds a "Copy Image as PNG" option directly to your browser's native context menu.
* **Instant Background Copying**: Utilizes the Manifest V3 Offscreen API to instantly write to your clipboard without annoying permission prompts, delayed interactions, or requiring page focus.
* **CORS Bypass**: Fetches the image data in the background service worker, avoiding cross-origin resource sharing (CORS) blocks that commonly prevent images from being read on strict websites.

## Installation (Developer Mode)

Since this is an unpacked local extension, you can install it manually:

### For Microsoft Edge
1. Open Microsoft Edge.
2. Type `edge://extensions/` in the address bar and press Enter.
3. Turn on the **"Developer mode"** toggle switch (usually found on the left sidebar).
4. Click the **"Load unpacked"** button.
5. Select the folder containing this extension's files (`WEBP_PNG`).

### For Google Chrome
1. Open Google Chrome.
2. Type `chrome://extensions/` in the address bar and press Enter.
3. Turn on the **"Developer mode"** toggle switch (usually found in the top-right corner).
4. Click the **"Load unpacked"** button.
5. Select the folder containing this extension's files (`WEBP_PNG`).

## How to Use
1. Find any image on a webpage.
2. **Right-click** the image.
3. Select **"Copy Image as PNG"** from the context menu.
4. **Paste** (`Ctrl+V` or `Cmd+V`) the image into your favorite application (Photoshop, Discord, Word, etc.).

## Technical Details (Manifest V3)
This extension uses:
* `background.js` (Service Worker) to manage the context menu and fetch the image buffer to bypass strict webpage CSP/CORS rules.
* `offscreen.html` & `offscreen.js` to render the image to an invisible HTML5 `<canvas>`, convert it to a PNG `Blob`, and write it to the system clipboard using the asynchronous Clipboard API (`navigator.clipboard.write`).
