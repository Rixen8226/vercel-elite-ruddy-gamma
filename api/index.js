// api/index.js
// Universal Vercel Proxy API for all sites (JaiClub, OkWin, ShreeWin, VeerGames, MaanWin)
// Deploy: cd "vercel setup" && npx vercel --prod

const SITE_MAP = {
  "jaiclub09.com":   { api: "https://api.jaiclubapi.com",   origin: "https://jaiclub09.com" },
  "www.8okwin4.com": { api: "https://imgametransit.com",    origin: "https://www.8okwin4.com" },
  "8okwin4.com":     { api: "https://imgametransit.com",    origin: "https://www.8okwin4.com" },
  "shreewin55.com":  { api: "https://api.shreewinapi.com",  origin: "https://shreewin55.com" },
  "veergame7.com":   { api: "https://api.veergameapi.com",  origin: "https://veergame7.com" },
  "maanwin5.com":    { api: "https://maanwin5.com",         origin: "https://maanwin5.com" },
};

function istNow() {
  const d = new Date(Date.now() + 5.5 * 3600 * 1000);
  return d.toISOString().replace("T", " ").slice(0, 19);
}

function setCors(res) {
  res.setHeader("Access-Control-Allow-Origin",          "*");
  res.setHeader("Access-Control-Allow-Methods",         "GET, POST, PUT, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers",         "*");
  res.setHeader("Access-Control-Allow-Private-Network", "true");
  res.setHeader("Access-Control-Max-Age",               "86400");
  res.setHeader("Cache-Control",                        "public, max-age=0, must-revalidate");
}

function resolveTarget(domainurl) {
  if (!domainurl) return null;
  const clean = String(domainurl).trim().toLowerCase().replace(/^https?:\/\//, "").split("/")[0];
  if (SITE_MAP[clean]) return SITE_MAP[clean];
  const noWww = clean.replace(/^www\./, "");
  if (SITE_MAP[noWww]) return SITE_MAP[noWww];
  return null;
}

export default async function handler(req, res) {
  setCors(res);

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  const pathname = (req.url || "/").split("?")[0];

  // Match /api/webapi/Login or /api/webapi/Register (or /api/Home/Login, /api/Home/Register)
  const isAuthEndpoint = /^\/api\/(webapi|Home)\/(Login|Register)$/i.test(pathname);
  if (!isAuthEndpoint) {
    return res.status(404).json({
      code: 11,
      msg: "Url is not exist",
      msgCode: 5,
      TraceId: "",
      ServiceNowTime: istNow(),
    });
  }

  if (req.method !== "POST") {
    return res.status(405).json({
      code: 11,
      msg: "Method not allowed",
      msgCode: 12,
      TraceId: "",
      ServiceNowTime: istNow(),
    });
  }

  let body = req.body;
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch { body = {}; }
  }
  if (!body || typeof body !== "object") body = {};

  const target = resolveTarget(body.domainurl);
  if (!target) {
    return res.status(200).json({
      code: 8,
      msg: "Channel does not exist",
      msgCode: 105,
      traceId: "",
      serviceNowTime: istNow(),
    });
  }

  // Ensure domainurl matches target origin host
  body.domainurl = new URL(target.origin).hostname;

  const realIp =
    (req.headers["x-forwarded-for"] || "").split(",")[0].trim() ||
    req.headers["x-real-ip"] ||
    "";

  try {
    const upstreamResp = await fetch(`${target.api}${pathname}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json;charset=UTF-8",
        "Accept":       "application/json, text/plain, */*",
        "Origin":       target.origin,
        "Referer":      target.origin + "/",
        "ar-origin":    req.headers["ar-origin"]  || target.origin,
        "ar-real-ip":   req.headers["ar-real-ip"] || realIp,
        "User-Agent":   req.headers["user-agent"] || "Mozilla/5.0",
      },
      body: JSON.stringify(body),
    });

    const text = await upstreamResp.text();
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    return res.status(upstreamResp.status).send(text);
  } catch (err) {
    return res.status(502).json({
      code: 1,
      msg: "Proxy error: " + err.message,
      msgCode: 1,
      TraceId: "",
      ServiceNowTime: istNow(),
    });
  }
}
