chrome.runtime.onMessage.addListener(handleMessages);

async function handleMessages(message, sender, sendResponse) {
  if (message.target !== 'offscreen' || message.type !== 'copy-image') {
    return false;
  }
  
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
    
    // Extract PNG blob
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    
    // Write to clipboard explicitly using Clipboard API
    await navigator.clipboard.write([
      new ClipboardItem({ 'image/png': blob })
    ]);
    
    sendResponse({ success: true });
    window.close();
  } catch (error) {
    console.error(error);
    sendResponse({ success: false, error: error.message });
  }
  return true; // indicates an async response
}