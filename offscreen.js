chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.target !== 'offscreen') {
    return false;
  }
  
  if (message.type !== 'copy-image' && message.type !== 'save-image') {
    return false;
  }

  // Handle the async processing without blocking the listener
  processImage(message, sendResponse);
  
  // MUST return true synchronously to tell Chrome to wait for sendResponse asynchronously
  return true; 
});

async function processImage(message, sendResponse) {
  try {
    const dataUrl = message.dataUrl;
    
    // Load the image onto a canvas
    const img = new Image();
    const imageLoadPromise = new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
    });
    img.src = dataUrl;
    await imageLoadPromise;
    
    const canvas = document.getElementById('canvas');
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0);
    
    // Process based on action requested
    if (message.type === 'copy-image') {
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': blob })
      ]);
      sendResponse({ success: true });
    } else if (message.type === 'save-image') {
      const pngDataUrl = canvas.toDataURL('image/png');
      sendResponse({ success: true, dataUrl: pngDataUrl });
    }
  } catch (error) {
    console.error(error);
    sendResponse({ success: false, error: error.message });
  }
}