/* ============================================================
   POST /api/translate  { text, target:"mr"|"hi" } -> { translation }

   One serverless function so no translation key ever reaches the
   browser. Providers are tried in order and the first usable
   answer wins:

     1. Google Cloud Translation - only when
        GOOGLE_TRANSLATE_API_KEY is set. Adding that key in Vercel
        upgrades quality with no code change.
     2. MyMemory - no key, no card. 5,000 chars/day per IP
        anonymously, 50,000 with MYMEMORY_EMAIL set.
     3. LibreTranslate - public instance, last resort.

   Keys are read from process.env only. They are never logged,
   echoed, or returned. Upstream error bodies are never forwarded:
   they can quote the request back.
   ============================================================ */

const ALLOWED = ["mr", "hi"];
const MAX_CHARS = 2000;
const MYMEMORY_CHUNK = 450;   // MyMemory caps a single q at 500

/* ---------- provider 1: Google ---------- */
async function google(text, target) {
  const key = process.env.GOOGLE_TRANSLATE_API_KEY;
  if (!key) return null;                       // not configured -> next provider

  const r = await fetch(
    "https://translation.googleapis.com/language/translate/v2?key=" + encodeURIComponent(key),
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ q: text, target: target, source: "en", format: "text" })
    }
  );
  if (!r.ok) return null;
  const d = await r.json();
  const out = d && d.data && d.data.translations && d.data.translations[0];
  return (out && out.translatedText) || null;
}

/* ---------- provider 2: MyMemory ---------- */
/* Splits on sentence ends so no chunk exceeds the q limit. */
function chunk(text, size) {
  const parts = text.match(/[^.!?]+[.!?]*\s*/g) || [text];
  const out = [];
  let buf = "";
  for (const p of parts) {
    if (buf && (buf + p).length > size) { out.push(buf); buf = ""; }
    if (p.length > size) {                     // a single very long sentence
      for (let i = 0; i < p.length; i += size) out.push(p.slice(i, i + size));
    } else {
      buf += p;
    }
  }
  if (buf) out.push(buf);
  return out;
}

function decode(s) {
  return String(s)
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

async function myMemory(text, target) {
  const email = process.env.MYMEMORY_EMAIL;
  const pieces = chunk(text, MYMEMORY_CHUNK);
  const done = [];

  for (const piece of pieces) {
    let url = "https://api.mymemory.translated.net/get?q=" + encodeURIComponent(piece)
            + "&langpair=" + encodeURIComponent("en|" + target);
    if (email) url += "&de=" + encodeURIComponent(email);

    const r = await fetch(url);
    if (!r.ok) return null;
    const d = await r.json();
    if (!d || Number(d.responseStatus) !== 200) return null;
    const t = d.responseData && d.responseData.translatedText;
    if (!t) return null;
    done.push(decode(t));
  }
  return done.join(" ").replace(/\s+/g, " ").trim() || null;
}

/* ---------- provider 3: LibreTranslate ---------- */
async function libre(text, target) {
  const url = process.env.LIBRETRANSLATE_URL || "https://translate.disroot.org/translate";
  const r = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ q: text, source: "en", target: target, format: "text" })
  });
  if (!r.ok) return null;
  const d = await r.json();
  return (d && d.translatedText) || null;
}

const CHAIN = [["google", google], ["mymemory", myMemory], ["libretranslate", libre]];

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  let body = req.body;
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch (e) { body = null; }
  }
  if (!body || typeof body !== "object") {
    return res.status(400).json({ error: "Invalid body" });
  }

  const text = typeof body.text === "string" ? body.text : "";
  const target = typeof body.target === "string" ? body.target : "";

  if (!text.trim()) return res.status(400).json({ error: "Nothing to translate" });
  if (text.length > MAX_CHARS) return res.status(400).json({ error: "Text too long" });
  if (ALLOWED.indexOf(target) === -1) return res.status(400).json({ error: "Unsupported language" });

  for (const [name, fn] of CHAIN) {
    try {
      const out = await fn(text, target);
      if (out) {
        console.log("translate: served by " + name);   // provider name only
        res.setHeader("Cache-Control", "no-store");
        return res.status(200).json({ translation: String(out), provider: name });
      }
    } catch (e) {
      /* try the next provider; never surface the upstream error */
    }
  }

  console.log("translate: all providers failed");
  return res.status(502).json({ error: "Translation is unavailable right now" });
};
