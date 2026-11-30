Bible BFF — AI-Powered Bible Study App
A modern AI-powered Bible study companion that makes scripture engaging, relatable, and easy to understand.
“I never knew how much tea was in the Bible until I used Bible BFF.”
✨ Features
Tab	Description
🏠 Home	Daily devotionals, streak tracking, quick-start access
📖 Stories	Bible stories with context + AI narration
💛 Feeling	Get verses based on your current emotions
💬 Chat	Ask questions and receive scripture-based answers
☕ Tea	Break down verses in fun styles (BFF, Pastor, Drama, TikTok)
🙏 Prayer	Prayer journal with request tracking
📋 Plan	Guided reading plans (7, 14, 30 days)
🔍 Search	Instantly find any Bible verse
💾 Saved	Bookmark favorites and view history
💡 Why Bible BFF?

Traditional Bible study can feel difficult or disconnected.

Bible BFF transforms scripture into a conversation, making it:

Relatable
Easy to understand
Emotionally engaging
Accessible anytime

Whether you're curious, struggling, or seeking guidance — this app meets you where you are.

## Run the app locally

Download [bible-bff-github.zip](./bible-bff-github.zip), extract it, and open the `bible-bff-github` folder containing `index.html`. From that folder run `python3 -m http.server 8000 --bind 127.0.0.1` and visit `http://127.0.0.1:8000/`. The extracted README includes the settings steps for AI features. The current standalone HTML uses the Anthropic API directly from your browser. Add your key in Settings; it is kept in `sessionStorage` for the current tab session and sent to Anthropic for AI requests. It is not committed to this repository or persisted in `localStorage`. **This is a learning/demo setup, not a secure production architecture:** browser-side keys can be accessed by scripts running in the page. For a public deployment, route AI requests through a server-side endpoint and keep the key in a server secret. Run `npm test` to execute the AI-client and HTML-integrity checks.
