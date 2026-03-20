# WEBP to PNG Copier

A simple, lightweight browser extension for Microsoft Edge (and Google Chrome) that adds right-click context menu options to easily copy or save any image on the web—especially WEBP images—as a standard PNG.

This solves the common annoyance of copying a WEBP image from a browser and being unable to paste it into image editors (like Photoshop) or chat applications (like Discord), or trying to save WEBP files to your local File Explorer.

## Features
* **Right-click Integration**: Adds two new options directly to your browser's native context menu: "Copy Image as PNG" and "Save Image as PNG".
* **Instant Background Copying**: Utilizes the Manifest V3 Offscreen API to instantly write to your clipboard without annoying permission prompts, delayed interactions, or requiring page focus.
* **Direct Saving**: Bypasses the restrictive "clipboard to File Explorer" limitation by allowing you to instantly trigger a "Save As" prompt to download a clean `.png` file.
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
3. Choose either:
   * **Copy Image as PNG**: To immediately Paste (`Ctrl+V` or `Cmd+V`) the image into your favorite application (Photoshop, Discord, Word, etc.).
   * **Save Image as PNG**: To open a standard download dialog and save the file directly to your File Explorer as a `.png`.

## Technical Details (Manifest V3)
This extension uses:
* `background.js` (Service Worker) to manage the context menu, fetch the image buffer to bypass strict webpage CSP/CORS rules, and handle the native `chrome.downloads` API for saving.
* `offscreen.html` & `offscreen.js` to render the image to an invisible HTML5 `<canvas>`, convert it to a PNG data format, and either pass it back for downloading or write it to the system clipboard using the asynchronous Clipboard API (`navigator.clipboard.write`).
* Ephemeral document management to prevent port-hanging bugs.
