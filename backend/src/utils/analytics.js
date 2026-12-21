import crypto from "crypto";
import config from "../config/config.js";


const BOT_PATTERN =
    /bot|crawl|spider|slurp|preview|facebookexternalhit|facebot|whatsapp\/|embedly|monitor|uptime|lighthouse|headless|curl|wget|python-|axios|node-fetch|go-http-client|java\/|okhttp|libwww|httpclient/i;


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


const getVisitorId = (req, ua) =>
    crypto
        .createHmac("sha256", config.ACCESS_TOKEN_SECRET)
        .update(`visitor|${req.ip}|${ua}`)
        .digest("hex")
        .slice(0, 32);

export const parseClick = (req) => {
    const ua = req.get("user-agent") ?? "";

    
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