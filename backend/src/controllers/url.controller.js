import config from "../config/config.js";
import {
    createShortUrlService,
    resolveShortUrlService,
    getUserUrlsService,
    updateAliasService,
    deleteUrlService
} from "../services/url.services.js";
import { BadRequestError } from "../utils/ApiError.js";
import wrapAsync from "../utils/asyncHandler.js";
import { parseClick } from "../utils/analytics.js";


const toResponse = (urlDoc) => ({
    id: urlDoc._id,
    fullUrl: urlDoc.fullUrl,
    shortCode: urlDoc.shortCode,
    shortUrl: `${config.APP_URL}/${urlDoc.shortCode}`,
    clicks: urlDoc.clicks,
    isCustom: urlDoc.isCustom,
     expiresAt: urlDoc.expiresAt ?? null,
    createdAt: urlDoc.createdAt,
});

export const create_short_url = wrapAsync(async (req, res) => {
    const { fullUrl, customAlias } = req.body;
    if (!fullUrl) throw new BadRequestError("fullUrl is required");

    
    const userId = req.user?._id ?? null;

    const urlDoc = await createShortUrlService(fullUrl, customAlias, userId);

    res.status(201).json({
        success: true,
        message: "Short link created",
        url: toResponse(urlDoc),
    });
});

export const get_my_urls = wrapAsync(async (req, res) => {
    const { urls, stats, pagination } = await getUserUrlsService(req.user._id, {
        page: req.query.page,
        limit: req.query.limit,
    });

    res.status(200).json({
        success: true,
        count: urls.length, // links on THIS page
        stats,              // totals across all pages
        pagination,
        urls: urls.map(toResponse),
    });
});

export const redirect_url = wrapAsync(async (req, res) => {
    // Express answers HEAD requests with this same handler, and only link-preview tools send those
    const parsedClick = req.method === "HEAD" ? { isBot: true } : parseClick(req);

    const destination = await resolveShortUrlService(req.params.shortCode, parsedClick);

    // 302 (temporary), not 301. Browsers cache a 301 forever, so repeat visits
    // would skip our server and the click counter would stop counting.
    res.redirect(302, destination);
});


export const update_alias = wrapAsync(async (req, res) => {
    const urlDoc = await updateAliasService(req.params.id, req.user._id, req.body.customAlias);

    res.status(200).json({
        success: true,
        message: "Alias updated",
        url: toResponse(urlDoc),
    });
});

export const delete_url = wrapAsync(async (req, res) => {
    await deleteUrlService(req.params.id, req.user._id);

    res.status(200).json({ success: true, message: "Link deleted" });
});