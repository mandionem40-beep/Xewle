import { getRequest } from "@tanstack/react-start/server";

const APPS = [
  [/WhatsApp/i, "whatsapp"],
  [/musical_ly|TikTok|BytedanceWebview/i, "tiktok"],
  [/Instagram/i, "instagram"],
  [/FBAN|FBAV|FB_IAB/i, "facebook"],
  [/Snapchat/i, "snapchat"],
];
const SITES = [
  [/whatsapp|wa\.me/, "whatsapp"],
  [/tiktok/, "tiktok"],
  [/instagram/, "instagram"],
  [/facebook|fb\./, "facebook"],
  [/google\./, "google"],
  [/youtube|youtu\.be/, "youtube"],
  [/snapchat/, "snapchat"],
];

// Lieu approximatif donné par l'hébergeur (pays et région) et type d'appareil. L'adresse IP n'est jamais gardée.
export function visitOrigin(referrer) {
  const { headers, url } = getRequest();
  const agent = headers.get("user-agent") || "";
  if (/bot|crawl|spider|preview|facebookexternalhit|headless/i.test(agent) && !/FBAN|FBAV/.test(agent)) return null;
  let site = "";
  try {
    site = referrer ? new URL(referrer).hostname : "";
  } catch {
    site = "";
  }
  const own = headers.get("x-forwarded-host") || new URL(url).host;
  if (site && own.startsWith(site)) site = "";
  const source =
    APPS.find(([pattern]) => pattern.test(agent))?.[1] ??
    SITES.find(([pattern]) => pattern.test(site))?.[1] ??
    (site ? "autre" : "direct");
  const country = (headers.get("x-vercel-ip-country") || "").toUpperCase().slice(0, 2);
  return {
    source,
    country: country || null,
    region: (headers.get("x-vercel-ip-country-region") || "").toUpperCase().replace(/^SN-/, "").slice(0, 3) || null,
    device: /iPhone|iPad|iPod/.test(agent) ? "iphone" : /Android/.test(agent) ? "android" : "ordinateur",
  };
}
