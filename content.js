console.log("🔵 Content script loaded on:", location.hostname);

// Define platforms directly in content script to avoid ES6 module issues
const platforms = {
  "chat.openai.com": {
    name: "ChatGPT",
    selector: "[data-message-author-role]",
    parse(el) {
      const role = el.getAttribute("data-message-author-role");
      const text = el.innerText.trim();
      return role === "user" ? `**Q:** ${text}` : `**A:** ${text}`;
    },
  },
  "chatgpt.com": {
    name: "ChatGPT",
    selector: "[data-message-author-role]",
    parse(el) {
      const role = el.getAttribute("data-message-author-role");
      const text = el.innerText.trim();
      return role === "user" ? `**Q:** ${text}` : `**A:** ${text}`;
    },
  },
  "copilot.microsoft.com": {
    name: "Copilot",
    selector: "[data-message-author-role]",
    parse(el) {
      const role = el.getAttribute("data-message-author-role");
      const text = el.innerText.trim();
      return role === "user" ? `**Q:** ${text}` : `**A:** ${text}`;
    },
  },
  "gemini.google.com": {
    name: "Gemini",
    selector: "div[aria-label='Conversation'] div[role='listitem']",
    parse(el) {
      const isUser =
        el.querySelector("img[alt*='You']") || el.innerText.startsWith("You:");
      const text = el.innerText.trim().replace(/^You:\s*/, "");
      return isUser ? `**Q:** ${text}` : `**A:** ${text}`;
    },
  },
  "aistudio.google.com": {
    name: "AI Studio",
    selector: "div.conversation-container div.message",
    parse(el) {
      const role = el.classList.contains("user") ? "user" : "assistant";
      const text = el.innerText.trim();
      return role === "user" ? `**Q:** ${text}` : `**A:** ${text}`;
    },
  },
};

console.log("🔵 Available platforms:", Object.keys(platforms));

// Fallback download function when extension context is invalidated
function fallbackDownload(content, filename) {
  try {
    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = filename + '.md';
    a.style.display = 'none';
    
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    
    URL.revokeObjectURL(url);
    
    console.log("✅ File download started (fallback)");
    
    // Show success notification
    const notification = document.createElement('div');
    notification.textContent = '✅ File download started';
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: #2196F3;
      color: white;
      padding: 10px 15px;
      border-radius: 5px;
      z-index: 10000;
      font-family: system-ui;
    `;
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 2000);
    
  } catch (error) {
    console.error("❌ Fallback download failed:", error);
    alert(`Download failed: ${error.message}`);
  }
}

window.addEventListener("message", async (event) => {
  console.log("🔵 Message received:", event.data);
  
  if (event.data.type === "CHAT_EXPORT") {
    console.log("🔵 Processing CHAT_EXPORT");
    
    const hostname = location.hostname;
    console.log("🔵 Current hostname:", hostname);
    
    const adapter = Object.entries(platforms).find(([host]) =>
      hostname.includes(host),
    )?.[1];
    
    console.log("🔵 Found adapter:", adapter);

    if (!adapter) {
      console.error("❌ No adapter found for hostname:", hostname);
      alert("Current site is not supported for export");
      return;
    }

    const url = location.href;
    console.log("🔵 Current URL:", url);
    console.log("🔵 Using selector:", adapter.selector);
    
    const nodes = document.querySelectorAll(adapter.selector);
    console.log("🔵 Found nodes:", nodes.length);
    
    if (nodes.length === 0) {
      console.warn("⚠️ No chat messages found with selector:", adapter.selector);
      alert("No chat messages found. The page may not be fully loaded or the selector needs updating.");
      return;
    }
    
    const mdLines = [`[${url}]\n`]; // URL header

    nodes.forEach((el, index) => {
      try {
        const parsed = adapter.parse(el);
        console.log(`🔵 Parsed message ${index}:`, parsed.substring(0, 100) + "...");
        mdLines.push(parsed);
      } catch (error) {
        console.error(`❌ Error parsing message ${index}:`, error);
      }
    });
    
    const mdContent = mdLines.join("\n\n---\n\n");
    console.log("🔵 Generated markdown length:", mdContent.length);

    try {
      if (event.data.copy) {
        try {
          // Try to focus the document first
          window.focus();
          document.body.focus();
          
          await navigator.clipboard.writeText(mdContent);
          console.log("✅ Copied to clipboard");
          
          // Show a temporary notification
          const notification = document.createElement('div');
          notification.textContent = '✅ Copied to clipboard';
          notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #4CAF50;
            color: white;
            padding: 10px 15px;
            border-radius: 5px;
            z-index: 10000;
            font-family: system-ui;
          `;
          document.body.appendChild(notification);
          setTimeout(() => notification.remove(), 2000);
          
        } catch (clipboardError) {
          console.warn("❌ Clipboard API failed, trying fallback:", clipboardError);
          
          // Fallback: create a temporary textarea and copy from it
          const textarea = document.createElement('textarea');
          textarea.value = mdContent;
          textarea.style.cssText = 'position:absolute;left:-9999px;top:-9999px;';
          document.body.appendChild(textarea);
          textarea.select();
          textarea.setSelectionRange(0, 99999);
          
          if (document.execCommand('copy')) {
            console.log("✅ Copied to clipboard (fallback)");
            
            // Show success notification
            const notification = document.createElement('div');
            notification.textContent = '✅ Copied to clipboard';
            notification.style.cssText = `
              position: fixed;
              top: 20px;
              right: 20px;
              background: #4CAF50;
              color: white;
              padding: 10px 15px;
              border-radius: 5px;
              z-index: 10000;
              font-family: system-ui;
            `;
            document.body.appendChild(notification);
            setTimeout(() => notification.remove(), 2000);
          } else {
            throw new Error("Copy failed, please manually select and copy the text");
          }
          
          document.body.removeChild(textarea);
        }
      }
      
      if (event.data.download) {
        const ts = new Date().toISOString().replace(/[-:T]/g, "").slice(0, 15);
        
        try {
          chrome.runtime.sendMessage({
            type: "DOWNLOAD_MD",
            filename: `${adapter.name}_${ts}`,
            content: mdContent,
          }, (response) => {
            if (chrome.runtime.lastError) {
              console.error("❌ Extension context error:", chrome.runtime.lastError);
              // Fallback: create a download link
              fallbackDownload(mdContent, `${adapter.name}_${ts}`);
            } else {
              console.log("✅ Download request sent");
            }
          });
        } catch (error) {
          console.error("❌ Chrome runtime error:", error);
          // Fallback: create a download link
          fallbackDownload(mdContent, `${adapter.name}_${ts}`);
        }
      }
    } catch (error) {
      console.error("❌ Error during export:", error);
      alert(`Export failed: ${error.message}`);
    }
  }
});
