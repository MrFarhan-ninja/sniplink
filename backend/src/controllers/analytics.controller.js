import { getUrlAnalyticsService } from "../services/analytics.service.js";
import wrapAsync from "../utils/asyncHandler.js";

export const get_url_analytics = wrapAsync(async (req, res) => {
    const data = await getUrlAnalyticsService(req.params.id, req.user._id, req.query.days);

    res.status(200).json({ success: true, ...data });
});