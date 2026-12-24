// Halcyon Bakery & Café — Cooper-Young, Memphis TN — hand-rolled node server (no frameworks). Built 2026-12-23.
// Serves public/, relays the contact form to the lane mailbox via Brevo HTTP API (SMTP egress is blocked on Railway),
// logs funnel lines: OPEN <site> {"t":...} on pixel, CLICK on utm GET, CONTACT on validated form POST.
const http = require("http");
const fs = require("fs");
const path = require("path");

const PUBLIC = path.join(__dirname, "public");
const SITE = "johanis-kitchen-martinez-ga";
const LANEBOX = "jarvis+websites@onsmalltalk.com";
const MIME = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png",
  ".gif": "image/gif", ".svg": "image/svg+xml", ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8", ".ico": "image/x-icon"
};

function log(msg) {
  // funnel lines must stay bare-prefixed: OPEN/CLICK/CONTACT + label + JSON
  process.stdout.write(msg + "\n");
}

function readBody(req, done) {
  let data = "";
  req.on("data", (c) => { data += c; if (data.length > 1e6) req.destroy(); });
  req.on("end", () => done(data));
}

function formish(ct) {
  return /x-www-form-urlencoded/i.test(ct || "");
}

function parseForm(data, ct) {
  if (/json/i.test(ct || "")) { try { return JSON.parse(data || "{}"); } catch (e) { return {}; } }
  const out = {};
  for (const pair of (data || "").split("&")) {
    if (!pair) continue;
    const i = pair.indexOf("=");
    const k = decodeURIComponent(pair.slice(0, i).replace(/\+/g, " "));
    out[k] = decodeURIComponent(pair.slice(i + 1).replace(/\+/g, " "));
  }
  return out;
}

function escapeHtml(s) {
  return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function relayToBrevo(f) {
  const key = process.env.BREVO_API_KEY;
  if (!key) return Promise.resolve({ ok: false, why: "NO_KEY" });
  const safe = (s, n) => escapeHtml((s || "").slice(0, n));
  const subj = `[${SITE} site] ${f.purpose || "Message"} from ${f.name || "visitor"}`.slice(0, 140);
  const text =
    `Purpose: ${f.purpose || "—"}\nFrom: ${f.name || "—"} <${f.email || "—"}>\nPhone: ${f.phone || "—"}\n\n${f.message || ""}\n\n-- sent from the ${SITE} site`;
  const html =
    `<h3>${safe(f.purpose, 80)}</h3><p><b>From:</b> ${safe(f.name, 120)} &lt;${safe(f.email, 160)}&gt;<br><b>Phone:</b> ${safe(f.phone, 60)}</p><p>${safe(f.message, 6000).replace(/\n/g, "<br>")}</p><hr><p style="color:#888;font-size:12px">sent from the ${SITE} site</p>`;
  const payload = {
    sender: { name: "Johanis' Kitchen site form", email: LANEBOX },
    replyTo: { name: f.name || "Visitor", email: f.email || LANEBOX },
    to: [{ name: "Johanis' Kitchen inquiries", email: LANEBOX }],
    subject: subj, textContent: text, htmlContent: html
  };
  return fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": key, "content-type": "application/json" },
    body: JSON.stringify(payload)
  }).then(async (r) => {
    if (r.ok) return { ok: true };
    const t = await r.text();
    return { ok: false, why: `BREVO_${r.status} ${t.slice(0, 200)}` };
  }).catch((e) => ({ ok: false, why: "ERR " + (e.message || e) }));
}

const srv = http.createServer((req, res) => {
  const u = new URL(req.url, "http://x/");
  const q = new URLSearchParams(u.search);
  const pathname = (u.pathname || "/").replace(/\/{2,}/g, "/");

  // demo-era noindex header (comes off on payment)
  res.setHeader("x-robots-tag", "noindex, nofollow");

  if (pathname === "/healthz") {
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ ok: true, site: SITE, ts: Date.now() }));
    return;
  }

  const ts = new Date().toISOString();
  const ua = (req.headers["user-agent"] || "").slice(0, 60);

  if (pathname === "/open") {
    const token = q.get("t") || "none";
    log(`OPEN ${SITE} ${JSON.stringify({ t: token, ua, ts })}`);
    try {
      const img = fs.readFileSync(path.join(PUBLIC, "pixel.gif"));
      res.writeHead(200, { "content-type": "image/gif", "cache-control": "no-store" });
      res.end(img);
    } catch (e) { res.writeHead(404); res.end(); }
    return;
  }

  if (req.method === "GET" && [...q.keys()].some((k) => k.startsWith("utm_"))) {
    log(`CLICK ${SITE} ${JSON.stringify({ c: q.get("utm_content") || "none", path: pathname, ua, ts })}`);
  }

  if (pathname === "/contact" && req.method === "POST") {
    readBody(req, async (body) => {
      const f = parseForm(body, req.headers["content-type"]);
      if (!f.name || !f.email || !f.message) {
        res.writeHead(400, { "content-type": "text/html; charset=utf-8" });
        res.end("<h3>Missing fields</h3><p>Name, email, and a message are required. <a href='/contact'>Back to the form</a></p>");
        return;
      }
      const t = f.t || f.utm_content || "direct";
      log(`CONTACT ${SITE} ${JSON.stringify({ name: (f.name || "").slice(0, 60), phone: !!f.phone, email: (f.email || "").slice(0, 80), message: (f.message || "").slice(0, 200), t, ua, ts })}`);
      const relay = await relayToBrevo(f);
      if (relay.ok) {
        res.writeHead(303, { location: "/thanks" });
        res.end();
      } else {
        log(`MAILERR ${relay.why}`);
        res.writeHead(502, { "content-type": "text/html; charset=utf-8" });
        res.end("<h3>Your message is written down, but our mail relay hiccuped.</h3><p>Email us directly at <a href='mailto:johaniskitchen@gmail.com'>johaniskitchen@gmail.com</a> or reach us on <a href='https://www.instagram.com/johanis.kitchen/'>Instagram @johanis.kitchen</a> — sorry about that.</p>");
      }
    });
    return;
  }

  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405); res.end("method not allowed"); return;
  }

  let p = pathname === "/" ? "/index.html" : pathname;
  if (/\/$/.test(p)) p = p.slice(0, -1) + ".html";
  if (!path.extname(p)) p += ".html";
  let file;
  try { file = decodeURIComponent(p); } catch (e) { res.writeHead(400); res.end("bad path"); return; }
  const full = path.normalize(path.join(PUBLIC, file));
  if (!full.startsWith(PUBLIC)) { res.writeHead(403); res.end("nope"); return; }

  fs.readFile(full, (err, data) => {
    if (err) {
      try { data = fs.readFileSync(path.join(PUBLIC, "404.html")); err.code = "ENOENT404"; }
      catch (e2) { res.writeHead(404); res.end("not found"); return; }
    }
    const ext = path.extname(full).toLowerCase();
    const code = err && err.code === "ENOENT404" ? 404 : 200;
    res.writeHead(code, { "content-type": MIME[ext] || "application/octet-stream" });
    if (req.method === "HEAD") { res.end(); return; }
    res.end(data);
  });
});

const port = parseInt(process.env.PORT || "8080", 10);
srv.listen(port, () => log(`listening ${SITE} :${port}`));
