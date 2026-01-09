/**
 * Netlify Function: send booking/callback to Telegram
 * Configure env vars in Netlify:
 * - TELEGRAM_BOT_TOKEN
 * - TELEGRAM_CHAT_ID
 *
 * How to get chat_id:
 * 1) Create bot via @BotFather
 * 2) Send any message to your bot
 * 3) Open: https://api.telegram.org/bot<YOUR_TOKEN>/getUpdates
 * 4) Find "chat":{"id": ...}
 */
export async function handler(event) {
  try {
    if (event.httpMethod !== "POST") {
      return { statusCode: 405, body: "Method Not Allowed" };
    }

    const BOT = process.env.TELEGRAM_BOT_TOKEN;
    const CHAT = process.env.TELEGRAM_CHAT_ID;

    if (!BOT || !CHAT) {
      return { statusCode: 200, body: JSON.stringify({ ok: false, reason: "telegram_env_missing" }) };
    }

    const data = JSON.parse(event.body || "{}");
    const type = data.type || "booking";
    const payload = data.payload || {};
    const lang = data.lang || "ru";

    const safe = (v) => (v ?? "").toString().trim();
    const pets = payload.pets === "yes" ? "Yes" : "No";
    const sauna = payload.sauna === "yes" ? "Yes" : "No";

    let text = "";
    if (type === "callback") {
      text =
`📞 Sosna 8 — Call back request
Phone: ${safe(payload.phone)}
Comment: ${safe(payload.comment)}
Lang: ${lang}`;
    } else {
      text =
`🗓️ Sosna 8 — New booking request
Name: ${safe(payload.name)}
Phone: ${safe(payload.phone)}
Dates: ${safe(payload.checkin)} → ${safe(payload.checkout)}
Guests: ${safe(payload.guests)}
Pets: ${pets}
Sauna: ${sauna}
Comment: ${safe(payload.comment)}
Lang: ${lang}`;
    }

    const url = `https://api.telegram.org/bot${BOT}/sendMessage`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: CHAT,
        text,
        disable_web_page_preview: true
      })
    });

    const out = await res.json().catch(()=>({}));
    return { statusCode: 200, body: JSON.stringify({ ok: true, telegram: out.ok }) };

  } catch (e) {
    return { statusCode: 200, body: JSON.stringify({ ok: false, error: e.message }) };
  }
}
