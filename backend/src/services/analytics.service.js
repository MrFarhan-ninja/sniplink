import mongoose from "mongoose";
import { createClick, getClickStats } from "../dao/click.dao.js";
import { findUrlByIdAndUser } from "../dao/url.dao.js";
import { NotFoundError } from "../utils/ApiError.js";
import config from "../config/config.js";

const DAY_MS = 24 * 60 * 60 * 1000;
const RANGES = [7, 30, 90];

// Saves one click. The redirect never waits for this and never fails because of it:
// any error is logged and swallowed.
export const recordClickService = (urlId, parsedClick) => {
    const { isBot, ...fields } = parsedClick;
    return createClick({ url: urlId, ...fields }).catch((err) =>
        console.error("Failed to record click:", err.message)
    );
};

const toRows = (rows) => rows.map((r) => ({ name: r._id ?? "Unknown", clicks: r.clicks }));

export const getUrlAnalyticsService = async (urlId, userId, days) => {
    if (!mongoose.isValidObjectId(urlId)) throw new NotFoundError("Link not found");

    // Same message for "doesn't exist" and "belongs to someone else"
    const urlDoc = await findUrlByIdAndUser(urlId, userId);
    if (!urlDoc) throw new NotFoundError("Link not found");

    // Anything other than 7, 30 or 90 falls back to 30
    const range = RANGES.includes(Number(days)) ? Number(days) : 30;

    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    const since = new Date(today.getTime() - (range - 1) * DAY_MS);

    const stats = await getClickStats(urlDoc._id, since);

    // Days with no clicks don't exist in the database, so fill them with 0 for the chart
    const perDay = new Map(stats.daily.map((d) => [d._id, d.clicks]));
    const daily = Array.from({ length: range }, (_, i) => {
        const date = new Date(since.getTime() + i * DAY_MS).toISOString().slice(0, 10);
        return { date, clicks: perDay.get(date) ?? 0 };
    });

    return {
        link: {
            id: urlDoc._id,
            shortCode: urlDoc.shortCode,
            shortUrl: `${config.APP_URL}/${urlDoc.shortCode}`,
            fullUrl: urlDoc.fullUrl,
            allTimeClicks: urlDoc.clicks,
            createdAt: urlDoc.createdAt,
        },
        range,
        summary: {
            clicks: stats.total[0]?.n ?? 0,
            uniqueVisitors: stats.unique[0]?.n ?? 0,
        },
        daily,
        referrers: toRows(stats.referrers),
        devices: toRows(stats.devices),
        browsers: toRows(stats.browsers),
        os: toRows(stats.os),
    };
};