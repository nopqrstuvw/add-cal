# Email → Calendar

Paste any event invite email and instantly export it to Google Calendar, Outlook, or a .ics file. No account or API key required for your friends — you host it once with your own Anthropic key.

---

## Deploy to Vercel (free, ~3 minutes)

### Step 1 — Get an Anthropic API key
1. Go to [console.anthropic.com](https://console.anthropic.com/settings/keys)
2. Sign up or log in
3. Click **Create Key**, name it anything, copy it

### Step 2 — Deploy to Vercel
1. Go to [vercel.com](https://vercel.com) and sign up (free)
2. Click **Add New → Project**
3. Choose **"Deploy from a folder"** or upload this zip
4. When prompted for **Environment Variables**, add:
   - Key: `ANTHROPIC_API_KEY`
   - Value: your key from Step 1
5. Click **Deploy**

That's it! Vercel gives you a public URL like `https://your-app.vercel.app` — share it with anyone.

---

## Project structure

```
email-to-calendar/
├── api/
│   └── parse.js       ← serverless function (holds your API key)
├── public/
│   └── index.html     ← the app your friends visit
├── vercel.json        ← routing config
└── README.md
```

---

## How it works

- Your friends visit the URL and paste an email — no login, no API key needed
- The frontend calls `/api/parse` (your serverless function)
- The serverless function uses your `ANTHROPIC_API_KEY` (stored securely in Vercel, never exposed) to call Claude
- Claude extracts the event details and returns them as JSON
- Your friends click "Google Calendar", "Outlook", or "Download .ics"

---

## Cost

Anthropic charges per token. Each email parse costs roughly **$0.001–0.003** (less than a penny). The free tier at Anthropic covers plenty of usage to start.
