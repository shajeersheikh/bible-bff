# Bible BFF — AI-Powered Bible Study Companion

A browser-based Bible study app for exploring Scripture through daily devotionals, verse search, story context, guided reading plans, prayer journaling, and optional AI-assisted explanations.

> A learning and personal-study companion. AI-generated explanations are not a substitute for reading the source passage or consulting trusted pastoral and scholarly resources.

## Features

| Feature | What it helps with |
| --- | --- |
| Daily devotionals | Build a simple daily reading habit and track streaks |
| Bible stories | Explore familiar stories with context and accessible explanations |
| Feeling-based verses | Find passages related to a selected mood or situation |
| AI chat | Ask Scripture-related questions and receive contextual responses |
| Verse styles | Explore explanations in different conversational styles |
| Prayer journal | Record prayer requests and track their status |
| Reading plans | Follow guided 7-, 14-, and 30-day plans |
| Verse search | Look up Bible passages by reference |
| Saved items | Bookmark favorites and revisit recent study history |

## Run locally

The app is a standalone HTML experience; no frontend build step is required.

1. Clone or download this repository.
2. From the repository root, start a local server:

   ```bash
   python3 -m http.server 8000 --bind 127.0.0.1
   ```

3. Open [http://127.0.0.1:8000/bible-bff-v5.html](http://127.0.0.1:8000/bible-bff-v5.html).

You can also download the bundled [standalone app archive](./bible-bff-github.zip) and follow the included setup notes.

## Optional AI setup

AI Chat, Feeling, and verse-style explanations require an Anthropic API key.

- Add the key in the app's Settings panel.
- The key is held in `sessionStorage` for the current browser tab session and sent directly from the browser to Anthropic.
- It is not committed to this repository or persisted in `localStorage`.
- Other app preferences, saved items, and study history may use browser `localStorage` on the current device.

**Security note:** this direct-browser API-key setup is for local learning and personal experimentation, not a secure public deployment. Scripts running in the page can access browser-held credentials. A public deployment should send AI requests through a server-side endpoint and store the provider key in a server-side secret.

## Tests

Use Node.js 18 or later:

```bash
npm test
```

The test suite checks inline JavaScript syntax, document integrity, AI request handling, provider error reporting, chat history behavior, and session-scoped API-key storage.

## Data and privacy

- Bible passage lookup uses the external Bible API referenced by the app.
- AI requests are sent to Anthropic only when an AI-powered feature is used.
- Saved items and history are stored in the browser; this repository does not provide a user account or cloud-sync service.
- Do not enter sensitive personal information into prompts or prayer notes when using a shared device.

## Feedback

Open an issue with the page or feature, steps to reproduce, expected behavior, and observed behavior. Do not include API keys, private prayer notes, or other personal information.

## License

See [LICENSE](LICENSE).
