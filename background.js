chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "copy-as-png",
    title: "Copy Image as PNG",
    contexts: ["image"]
  });
});

let creating; // Global promise to avoid race conditions when creating the offscreen document

async function setupOffscreenDocument(path) {
  // Check if an offscreen document is already open
  const existingContexts = await chrome.runtime.getContexts({
    contextTypes: ['OFFSCREEN_DOCUMENT'],
    documentUrls: [chrome.runtime.getURL(path)]
  });

  if (existingContexts.length > 0) {
    return;
  }

  // Create it
  if (creating) {
    await creating;
  } else {
    creating = chrome.offscreen.createDocument({
      url: path,
      reasons: ['CLIPBOARD'],
      justification: 'Write converted PNG image to system clipboard'
    });
    await creating;
    creating = null;
  }
}

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId === "copy-as-png") {
    try {
      const res = await fetch(info.srcUrl);
      const buffer = await res.arrayBuffer();
      const uint8Array = new Uint8Array(buffer);
      
      let binary = "";
      const len = uint8Array.byteLength;
      for (let i = 0; i < len; i++) {
        binary += String.fromCharCode(uint8Array[i]);
      }
      const base64data = "data:" + res.headers.get("content-type") + ";base64," + btoa(binary);

      // Setup the offscreen document
      await setupOffscreenDocument('offscreen.html');

      // Send the image data to the offscreen document to process and copy
      chrome.runtime.sendMessage({
        type: 'copy-image',
        target: 'offscreen',
        dataUrl: base64data
      });
    } catch (err) {
      console.error("Error fetching or copying image:", err);
    }
  }
});