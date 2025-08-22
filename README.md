# Chat Exporter

Author: Jun Xiong (junxiong360@gmail.com)

A Chrome browser extension for exporting AI chat conversations to Markdown format. Supports ChatGPT (now), Microsoft Copilot, Google Gemini, and Google AI Studio (WIP).

## Features

- **One-click export**: Click the extension icon to instantly export chat conversations
- **Multiple export options**: Copy to clipboard or download as Markdown file
- **Context menu integration**: Right-click for quick export options
- **Keyboard shortcut**: Shift+Cmd+L (Mac) or Ctrl+Shift+L (Windows/Linux)
- **Configurable behavior**: Set your preferred default action
- **Multi-platform support**: Works with ChatGPT, Microsoft Copilot, Google Gemini, and Google AI Studio

## Installation

### Install from Chrome Web Store (Coming Soon)
*This extension is pending review for the Chrome Web Store.*

### Manual Installation (Developer Mode)

1. **Download the extension**:
   - Clone this repository or download as ZIP
   - Extract the files to a folder on your computer

2. **Enable Developer Mode in Chrome**:
   - Open Chrome and go to `chrome://extensions/`
   - Toggle on "Developer mode" in the top right corner

3. **Load the extension**:
   - Click "Load unpacked" button
   - Select the folder containing the extension files
   - The extension should now appear in your extensions list

4. **Pin the extension** (optional but recommended):
   - Click the Extensions puzzle piece icon in Chrome toolbar
   - Click the pin icon next to "Chat Exporter"

## How to Use

### Quick Export (Recommended)
1. **Navigate to a supported chat platform** (ChatGPT, Copilot, Gemini, AI Studio)
2. **Click the Chat Exporter icon** in your Chrome toolbar
3. The chat will be exported according to your default setting (clipboard by default)

### Context Menu Options
1. **Right-click anywhere on a supported chat page**
2. **Select from the context menu**:
   - "Export to clipboard" - Copies chat content to system clipboard
   - "Export to Markdown file" - Downloads chat as .md file to ~/Downloads
   - "Chat Exporter Settings" - Opens configuration page

### Keyboard Shortcut
- **Mac**: `Shift + Command + L`
- **Windows/Linux**: `Ctrl + Shift + L`

### Configure Default Behavior
1. **Right-click on any supported chat page**
2. **Select "Chat Exporter Settings"** from the context menu
3. **Choose your preferred default action**:
   - **Export to clipboard**: Copy content to system clipboard
   - **Export to Markdown file**: Download as .md file
   - **Export to both**: Copy to clipboard AND download file
4. **Click "Save Settings"**

## Supported Platforms

- **ChatGPT** (chat.openai.com, chatgpt.com)
- **Microsoft Copilot** (copilot.microsoft.com)
- **Google Gemini** (gemini.google.com)
- **Google AI Studio** (aistudio.google.com)

## Output Format

The exported Markdown includes:
- **URL header**: Link to the original conversation
- **Formatted messages**: Questions marked with `**Q:**`, answers with `**A:**`
- **Clean separators**: `---` between each message exchange
- **Timestamp filename**: Files are named like `ChatGPT_20241225143022.md`

### Example Output
```markdown
[https://chat.openai.com/c/abc123]

**Q:** How do I install a Chrome extension?

---

**A:** To install a Chrome extension, follow these steps:
1. Open Chrome and go to chrome://extensions/
2. Enable Developer mode...

---

**Q:** What about from the Chrome Web Store?

---

**A:** From the Chrome Web Store, simply...
```

## Permissions

The extension requires these permissions:
- **activeTab**: To access content on the current tab
- **scripting**: To inject scripts for content extraction
- **downloads**: To save files to your Downloads folder
- **contextMenus**: To add right-click menu options
- **storage**: To save your preferences

## Troubleshooting

### Context menus not appearing
- Try reloading the extension: Go to `chrome://extensions/`, find Chat Exporter, click the reload icon
- Make sure you're on a supported website
- Check that the extension is enabled

### Export not working
- Ensure you're on a supported chat platform
- Check the browser console (F12) for error messages
- Try reloading the page and the extension

### Clipboard copy failed
- Make sure the browser tab is focused (click on it first)
- Some browsers require user interaction before clipboard access
- Try using the download option instead

### Downloads not working
- Check Chrome's download permissions
- Verify Downloads folder is accessible
- Try the clipboard option as an alternative

## Development

### Project Structure
```
chat-exporter/
├── manifest.json          # Extension configuration
├── background.js          # Service worker for context menus and downloads
├── content.js             # Content script for message extraction
├── popup.html             # Settings page UI
├── popup.js               # Settings page logic
├── platform_adapter.js   # Platform-specific selectors (unused)
└── styles.css             # Empty stylesheet
```

### Key Components
- **Background Script**: Handles context menus, downloads, and extension icon clicks
- **Content Script**: Extracts chat messages and formats them as Markdown
- **Settings Page**: Allows users to configure default export behavior

### Building
No build process required - this is a vanilla JavaScript extension.

## Contributing

Contributions are welcome! Please feel free to submit issues, feature requests, or pull requests.

### Adding Support for New Platforms
To add support for a new chat platform:

1. **Add the platform configuration** in `content.js`:
```javascript
"newplatform.com": {
  name: "New Platform",
  selector: "[data-message]", // CSS selector for chat messages
  parse(el) {
    // Logic to extract and format message content
    const isUser = el.classList.contains('user-message');
    const text = el.innerText.trim();
    return isUser ? `**Q:** ${text}` : `**A:** ${text}`;
  }
}
```

2. **Add URL patterns** in `manifest.json` and `background.js`:
```json
"*://newplatform.com/*"
```

3. **Test the implementation** on the target platform

## License

MIT License - see LICENSE file for details.

## Privacy

This extension:
- ✅ **Does not collect any personal data**
- ✅ **Does not send data to external servers**
- ✅ **Only processes data locally in your browser**
- ✅ **Only accesses content when you trigger an export**
- ✅ **Settings are stored locally in Chrome sync storage**

## Changelog

### Version 1.0.0
- Initial release
- Support for ChatGPT, Copilot, Gemini, AI Studio
- Copy to clipboard and download functionality
- Context menu integration
- Configurable default actions
- Keyboard shortcut support
