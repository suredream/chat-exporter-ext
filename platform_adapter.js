export const platforms = {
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
