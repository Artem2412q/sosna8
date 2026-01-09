# Sosna 8 — website (static + optional admin)

## What's inside
- Multi-language static site: `/ru`, `/en`, `/mn`, `/zh`
- Content files: `/data/<lang>/site.json`
- Optional admin panel (Decap CMS): `/admin`
- Optional Telegram notifications (Netlify Function): `/netlify/functions/telegram.js`

## Quick local preview
Open `index.html` in your browser (or use any local server).

## Deploy (recommended): Netlify
1) Create a GitHub repo and upload the folder contents.
2) Connect repo to Netlify.
3) Build settings: **publish = .** (already in `netlify.toml`)
4) Enable **Identity** + **Git Gateway** (for /admin) if you want to edit content via CMS.

### Telegram notifications
In Netlify → Site settings → Environment variables:
- `TELEGRAM_BOT_TOKEN` = token from @BotFather
- `TELEGRAM_CHAT_ID` = your chat id (see comment in `telegram.js`)

After that, booking & callback forms will send you a message in Telegram.

## Editing content without CMS
Just edit `/data/<lang>/site.json` and re-upload.

## Phone / Telegram
- Phone: 89770218843
- Telegram: @artem_myuu
