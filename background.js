console.log("🔵 Background script loaded");

// Default settings
const DEFAULT_SETTINGS = {
  defaultAction: 'clipboard' // 'clipboard' or 'download' or 'both'
};

// Create context menus function
function createContextMenus() {
  console.log("🔵 Creating context menus");
  
  // Remove existing menus first
  chrome.contextMenus.removeAll(() => {
  
  chrome.contextMenus.create({
    id: "export-clipboard",
    title: "Export to clipboard",
    contexts: ["page"],
    documentUrlPatterns: [
      "*://chat.openai.com/*",
      "*://chatgpt.com/*", 
      "*://copilot.microsoft.com/*",
      "*://gemini.google.com/*",
      "*://aistudio.google.com/*"
    ]
  });
  
  chrome.contextMenus.create({
    id: "export-markdown",
    title: "Export to Markdown file",
    contexts: ["page"],
    documentUrlPatterns: [
      "*://chat.openai.com/*",
      "*://chatgpt.com/*",
      "*://copilot.microsoft.com/*", 
      "*://gemini.google.com/*",
      "*://aistudio.google.com/*"
    ]
  });
  
  chrome.contextMenus.create({
    id: "separator",
    type: "separator",
    contexts: ["page"],
    documentUrlPatterns: [
      "*://chat.openai.com/*",
      "*://chatgpt.com/*",
      "*://copilot.microsoft.com/*",
      "*://gemini.google.com/*", 
      "*://aistudio.google.com/*"
    ]
  });
  
  chrome.contextMenus.create({
    id: "export-settings",
    title: "Chat Exporter Settings",
    contexts: ["page"],
    documentUrlPatterns: [
      "*://chat.openai.com/*",
      "*://chatgpt.com/*",
      "*://copilot.microsoft.com/*",
      "*://gemini.google.com/*",
      "*://aistudio.google.com/*"
    ]
  });
  });
}

// Create context menus on installation and startup
chrome.runtime.onInstalled.addListener(() => {
  createContextMenus();
});

chrome.runtime.onStartup.addListener(() => {
  createContextMenus();
});

// Create context menus immediately when background script loads
createContextMenus();

// Handle context menu clicks
chrome.contextMenus.onClicked.addListener((info, tab) => {
  console.log("🔵 Context menu clicked:", info.menuItemId);
  
  if (info.menuItemId === "export-clipboard") {
    performExport(tab, { copy: true, download: false });
  } else if (info.menuItemId === "export-markdown") {
    performExport(tab, { copy: false, download: true });
  } else if (info.menuItemId === "export-settings") {
    chrome.tabs.create({ url: chrome.runtime.getURL("popup.html") });
  }
});

// Handle extension icon click
chrome.action.onClicked.addListener(async (tab) => {
  console.log("🔵 Extension icon clicked");
  
  // Get user's default action preference
  const result = await chrome.storage.sync.get(DEFAULT_SETTINGS);
  const settings = result;
  
  console.log("🔵 Current settings:", settings);
  
  let exportOptions;
  switch (settings.defaultAction) {
    case 'clipboard':
      exportOptions = { copy: true, download: false };
      break;
    case 'download':
      exportOptions = { copy: false, download: true };
      break;
    case 'both':
      exportOptions = { copy: true, download: true };
      break;
    default:
      exportOptions = { copy: true, download: false };
  }
  
  performExport(tab, exportOptions);
});

// Perform export function
function performExport(tab, options) {
  console.log("🔵 Performing export with options:", options);
  
  chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: (copy, download) => {
      console.log("🔵 Script injected, sending message:", { copy, download });
      window.postMessage({ type: "CHAT_EXPORT", copy, download });
    },
    args: [options.copy, options.download],
  }).catch(error => {
    console.error("❌ Script injection failed:", error);
  });
}

// Handle download messages from content script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log("🔵 Background received message:", message);
  
  if (message.type === "DOWNLOAD_MD") {
    console.log("🔵 Processing download request for:", message.filename);
    console.log("🔵 Content length:", message.content?.length);
    
    try {
      // Create data URL instead of blob URL (works in service workers)
      const dataUrl = 'data:text/markdown;charset=utf-8,' + encodeURIComponent(message.content);
      
      console.log("🔵 Created data URL, length:", dataUrl.length);
      
      chrome.downloads.download({
        url: dataUrl,
        filename: `${message.filename}.md`,
        saveAs: false
      }, (downloadId) => {
        if (chrome.runtime.lastError) {
          console.error("❌ Download error:", chrome.runtime.lastError);
          console.error("❌ Full error object:", JSON.stringify(chrome.runtime.lastError));
        } else {
          console.log("✅ Download started with ID:", downloadId);
        }
        
        // Send response back to content script
        sendResponse({ success: !chrome.runtime.lastError, downloadId });
      });
      
      // Return true to indicate we'll send response asynchronously
      return true;
      
    } catch (error) {
      console.error("❌ Error in background script:", error);
      console.error("❌ Error stack:", error.stack);
      sendResponse({ success: false, error: error.message });
    }
  }
});