# Claude Chat Extractor

A lightweight Chrome extension that exports your Claude.ai conversations as clean `.md` (Markdown) files — with one click.

Useful when you hit the free-tier context limit and need to carry your conversation context into a new chat or another AI model.

---

## Features

- One-click export button injected directly into Claude.ai
- Exports full conversation in order — your messages and Claude's responses
- Clean Markdown output with code blocks, headings, and formatting preserved
- Auto-named file based on your chat title
- No external servers — everything runs locally in your browser
- No API keys required

---

## Installation

> Chrome Web Store submission is pending. Install manually for now.

1. Download the zip or clone this repository
2. Open Chrome and go to `chrome://extensions`
3. Enable **Developer mode** (toggle in the top-right)
4. Click **Load unpacked**
5. Select the `claude-extractor` folder (the one containing `manifest.json`)
6. Open any Claude.ai chat — you'll see the **⬇ Export Chat** button in the bottom-right corner

---

## Usage

1. Open a chat on [claude.ai](https://claude.ai)
2. Click the orange **⬇ Export Chat** button (bottom-right)
3. A `.md` file named after your chat title will be downloaded automatically

---

## File Structure

```
claude-extractor/
├── manifest.json     # Chrome extension manifest (MV3)
├── content.js        # Main script — button injection + extraction logic
├── turndown.js       # HTML → Markdown converter (MIT, by Dom Christie)
└── README.md
```

---

## How It Works

The extension injects a content script into `claude.ai`. When you click the button, it:

1. Finds all message containers in the DOM using class selectors
2. Sorts them by DOM position to preserve conversation order
3. Converts HTML content to Markdown
4. Triggers a `.md` file download named after the chat title

No data leaves your browser. No network requests are made by this extension.

---

## Limitations

- Uploaded images in chat are not included (DOM scraping cannot extract binary files)
- DOM selectors may break if Claude.ai updates their frontend — open an issue if the button stops working
- Only works on `claude.ai` — not the API or other Claude interfaces

---

## Contributing

PRs welcome. If Claude.ai changes their DOM and the selectors break, the fix is usually a one-liner in `content.js`.

---

## License

MIT — see [LICENSE](LICENSE)
