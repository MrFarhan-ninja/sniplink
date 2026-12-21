import crypto from "crypto";
import config from "../config/config.js";

// Link-preview fetchers, crawlers and scripts. They get redirected but never counted.
const BOT_PATTERN =
    /bot|crawl|spider|slurp|preview|facebookexternalhit|facebot|whatsapp\/|embedly|monitor|uptime|lighthouse|headless|curl|wget|python-|axios|node-fetch|go-http-client|java\/|okhttp|libwww|httpclient/i;

// Order matters: the first match wins. Browsers built on Chrome mention "Chrome" too,
// so the more specific names must come before it.
const BROWSERS = [
    ["Edge", /edg(e|a|ios)?\//i],
    ["Opera", /opr\/|opera/i],
    ["Samsung Internet", /samsungbrowser/i],
    ["Firefox", /firefox|fxios/i],
    ["Instagram", /instagram/i],
    ["Facebook", /fban|fbav/i],
    ["Chrome", /chrome|crios/i],
    ["Safari", /safari/i],
];

// iPhone user agents contain "Mac OS X", and Android ones contain "Linux", so those come first
const OSES = [
    ["iOS", /iphone|ipad|ipod/i],
    ["Android", /android/i],
    ["Windows", /windows/i],
    ["macOS", /mac os x|macintosh/i],
    ["ChromeOS", /cros/i],
    ["Linux", /linux|x11/i],
];

const detect = (list, ua) => list.find(([, pattern]) => pattern.test(ua))?.[0] ?? "Other";

const detectDevice = (ua, os) => {
    // Android phones say "Mobile", Android tablets don't
    if (/ipad|tablet/i.test(ua) || (/android/i.test(ua) && !/mobile/i.test(ua))) return "tablet";
    if (/mobile|iphone|ipod|android/i.test(ua)) return "mobile";
    if (["Windows", "macOS", "Linux", "ChromeOS"].includes(os)) return "desktop";
    return "other";
};

// Several domains are the same place, so they are merged to keep the charts readable
const REFERRER_ALIASES = {
    "t.co": "x.com",
    "twitter.com": "x.com",
    "l.facebook.com": "facebook.com",
    "lm.facebook.com": "facebook.com",
    "m.facebook.com": "facebook.com",
    "l.instagram.com": "instagram.com",
    "out.reddit.com": "reddit.com",
    "old.reddit.com": "reddit.com",
};

const OWN_HOST = new URL(config.APP_URL).hostname.replace(/^www\./, "");

// Only the site name is kept, never the full address, which could contain private details
const getReferrer = (req) => {
    const raw = req.get("referer");
    if (!raw) return "direct";
    try {
        const host = new URL(raw).hostname.replace(/^www\./, "").toLowerCase();
        if (!host || host === OWN_HOST) return "direct";
        return (REFERRER_ALIASES[host] ?? host).slice(0, 100);
    } catch {
        return "direct";
    }
};

// A one-way keyed hash. It can count unique visitors, but nobody can turn it back into an IP.
const getVisitorId = (req, ua) =>
    crypto
        .createHmac("sha256", config.ACCESS_TOKEN_SECRET)
        .update(`visitor|${req.ip}|${ua}`)
        .digest("hex")
        .slice(0, 32);

export const parseClick = (req) => {
    const ua = req.get("user-agent") ?? "";

    // No user agent at all is never a normal browser
    if (!ua || BOT_PATTERN.test(ua)) return { isBot: true };

    const os = detect(OSES, ua);
    return {
        isBot: false,
        referrer: getReferrer(req),
        device: detectDevice(ua, os),
        browser: detect(BROWSERS, ua),
        os,
        visitor: getVisitorId(req, ua),
    };
};