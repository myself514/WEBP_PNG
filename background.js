chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "copy-as-png",
    title: "Copy Image as PNG",
    contexts: ["image"]
  });
  chrome.contextMenus.create({
    id: "save-as-png",
    title: "Save Image as PNG",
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
  if (info.menuItemId === "copy-as-png" || info.menuItemId === "save-as-png") {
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

      const action = info.menuItemId === "copy-as-png" ? 'copy-image' : 'save-image';
      
      // Because Offscreen documents have strict lifecycle limits, we ensure it's freshly created 
      // or we close old ones before sending a message to guarantee the port is open.
      const existingContexts = await chrome.runtime.getContexts({
        contextTypes: ['OFFSCREEN_DOCUMENT'],
        documentUrls: [chrome.runtime.getURL('offscreen.html')]
      });

      if (existingContexts.length > 0) {
        await chrome.offscreen.closeDocument();
      }

      await chrome.offscreen.createDocument({
        url: 'offscreen.html',
        reasons: ['CLIPBOARD'],
        justification: 'Write converted PNG image to system clipboard or parse data URL for saving'
      });

      // Send the image data to the newly created offscreen document
      chrome.runtime.sendMessage({
        type: action,
        target: 'offscreen',
        dataUrl: base64data,
        srcUrl: info.srcUrl
      }, (response) => {
        if (chrome.runtime.lastError) {
          console.error("Messaging error:", chrome.runtime.lastError.message);
          return;
        }

        if (action === 'save-image' && response && response.success) {
          let filename = "image.png";
          try {
            const urlObj = new URL(info.srcUrl);
            let pathName = urlObj.pathname.split('/').pop();
            if (pathName) {
              filename = pathName.replace(/\.[^/.]+$/, "") + ".png";
            }
          } catch(e) {}

          chrome.downloads.download({
            url: response.dataUrl,
            filename: filename,
            saveAs: true // This property forces the browser to open the "Save As" prompt
          });
        }
        
        // Clean up the document after finishing processing
        chrome.offscreen.closeDocument().catch(()=>{});
      });
    } catch (err) {
      console.error("Error fetching or copying image:", err);
    }
  }
});