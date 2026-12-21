import { recordClickService } from "./analytics.service.js";
import mongoose from "mongoose";
import config from "../config/config.js";
import {
    createUrl,
    findUrlByShortCode,
    incrementClicksByShortCode,
    findUrlsByUser,
    getUserUrlStats,
    updateShortCodeByIdAndUser,
    deleteUrlByIdAndUser,
    findActiveUrlByShortCode
} from "../dao/url.dao.js";
import { generateNanoId } from "../utils/helper.js";
import { deleteClicksByUrl } from "../dao/click.dao.js";
import { BadRequestError, ConflictError, NotFoundError } from "../utils/ApiError.js";

const MAX_URL_LENGTH = 2048;
const MAX_GENERATE_ATTEMPTS = 5;
const ALIAS_REGEX = /^[a-zA-Z0-9_-]{3,30}$/;



const GUEST_LINK_TTL_MS = 2 * 24 * 60 * 60 * 1000; // 2 days

// Guest links expire, links owned by a user never do
const expiryFor = (userId) => (userId ? undefined : new Date(Date.now() + GUEST_LINK_TTL_MS));


const DEFAULT_PAGE_SIZE = 10;
const MAX_PAGE_SIZE = 50;

const RESERVED = new Set([
    "api", "health", "login", "register", "dashboard", "admin", "me",
    "forgot-password", "reset-password", "verify-email", "assets", "analytics",
]);

const OWN_HOSTS = [config.APP_URL, config.FRONTEND_URL].map((u) => new URL(u).hostname);

const validateFullUrl = (raw) => {
    if (!raw || typeof raw !== "string") throw new BadRequestError("URL is required");

    const value = raw.trim();
    if (value.length > MAX_URL_LENGTH) throw new BadRequestError("URL is too long");

    let parsed;
    try {
        parsed = new URL(value);
    } catch {
        throw new BadRequestError("Enter a valid URL, including http:// or https://");
    }

    if (!["http:", "https:"].includes(parsed.protocol)) {
        throw new BadRequestError("Only http and https links are allowed");
    }
    if (OWN_HOSTS.includes(parsed.hostname)) {
        throw new BadRequestError("You can't shorten a link to this site");
    }

    return value;
};

const validateAlias = (alias) => {
    if (!ALIAS_REGEX.test(alias)) {
        throw new BadRequestError(
            "Custom alias must be 3 to 30 characters: letters, numbers, - or _"
        );
    }
    if (RESERVED.has(alias.toLowerCase())) {
        throw new BadRequestError("That alias is reserved, choose another");
    }
};


const isDuplicateKey = (err) => err?.code === 11000;

export const createShortUrlService = async (fullUrl, customAlias, userId = null) => {
    const cleanUrl = validateFullUrl(fullUrl);

    
    if (customAlias) {
        const alias = customAlias.trim();
        validateAlias(alias);

        if (await findUrlByShortCode(alias)) {
            throw new ConflictError("That alias is already taken");
        }
        try {
            return await createUrl({ fullUrl: cleanUrl, shortCode: alias, isCustom: true, user: userId ,expiresAt:expiryFor(userId)});
        } catch (err) {
            
            if (isDuplicateKey(err)) throw new ConflictError("That alias is already taken");
            throw err;
        }
    }

    
    for (let attempt = 0; attempt < MAX_GENERATE_ATTEMPTS; attempt++) {
        const shortCode = generateNanoId();
        if (await findUrlByShortCode(shortCode)) continue;

        try {
            return await createUrl({ fullUrl: cleanUrl, shortCode, user: userId,expiresAt:expiryFor(userId) });
        } catch (err) {
            if (isDuplicateKey(err)) continue;
            throw err;
        }
    }

    throw new Error("Could not generate a unique short code, please try again");
};


// export const resolveShortUrlService = async (shortCode) => {
//     const urlDoc = await incrementClicksByShortCode(shortCode);
//     if (!urlDoc) throw new NotFoundError("Short link not found");
//     return urlDoc.fullUrl;
// };



// Used by the redirect route. Returns the destination.
// Bots get redirected but are not counted, so link previews don't inflate the numbers.
export const resolveShortUrlService = async (shortCode, parsedClick) => {
    const urlDoc = parsedClick.isBot
        ? await findActiveUrlByShortCode(shortCode)
        : await incrementClicksByShortCode(shortCode);

    if (!urlDoc) throw new NotFoundError("Short link not found");

    // Not awaited on purpose: the visitor is redirected without waiting for this write
    //if (!parsedClick.isBot) recordClickService(urlDoc._id, parsedClick);

    // Guest links expire in 2 days and have no owner who could see analytics
if (!parsedClick.isBot && urlDoc.user) recordClickService(urlDoc._id, parsedClick);

    return urlDoc.fullUrl;
};


const toPositiveInt = (value, fallback) => {
    const n = Number.parseInt(value, 10);
    return Number.isFinite(n) && n > 0 ? n : fallback;
};

export const getUserUrlsService = async (userId, { page, limit } = {}) => {
    const safePage = toPositiveInt(page, 1);
    
    const safeLimit = Math.min(toPositiveInt(limit, DEFAULT_PAGE_SIZE), MAX_PAGE_SIZE);

    // Both queries are independent, so they run at the same time
    const [urls, stats] = await Promise.all([
        findUrlsByUser(userId, { skip: (safePage - 1) * safeLimit, limit: safeLimit }),
        getUserUrlStats(userId),
    ]);

    return {
        urls,
        stats, // { totalLinks, totalClicks } across ALL pages
        pagination: {
            page: safePage,
            limit: safeLimit,
            totalPages: Math.max(1, Math.ceil(stats.totalLinks / safeLimit)),
        },
    };
};


export const updateAliasService = async (urlId, userId, customAlias) => {
    if (!customAlias || typeof customAlias !== "string") {
        throw new BadRequestError("customAlias is required");
    }
    const alias = customAlias.trim();
    validateAlias(alias); 

    
    if (!mongoose.isValidObjectId(urlId)) throw new NotFoundError("Link not found");

    try {
        const urlDoc = await updateShortCodeByIdAndUser(urlId, userId, alias);
        // Same message whether the link doesn't exist or belongs to someone else
        if (!urlDoc) throw new NotFoundError("Link not found");
        return urlDoc;
    } catch (err) {
        if (isDuplicateKey(err)) throw new ConflictError("That alias is already taken");
        throw err;
    }
};

export const deleteUrlService = async (urlId, userId) => {
    // A malformed id would crash the query, so treat it as "not found"
    if (!mongoose.isValidObjectId(urlId)) throw new NotFoundError("Link not found");

    const deleted = await deleteUrlByIdAndUser(urlId, userId);
    // Same message whether the link doesn't exist or belongs to someone else
    if (!deleted) throw new NotFoundError("Link not found");

    // The link is gone, so its click history has no use. If this fails, the records
    // still disappear by themselves after 90 days, so it must not fail the request.
    await deleteClicksByUrl(deleted._id).catch((err) =>
        console.error("Failed to delete clicks for removed link:", err.message)
    );
};