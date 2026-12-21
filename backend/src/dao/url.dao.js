import Url from "../models/Url.model.js";

export const createUrl = async ({ fullUrl, shortCode, isCustom = false, user = null,expiresAt }) => {
    const newUrl = new Url({ fullUrl, shortCode, isCustom, user,expiresAt });
    await newUrl.save();
    return newUrl;
};

export const findUrlByShortCode = (shortCode) => Url.findOne({ shortCode });



export const updateShortCodeByIdAndUser = (id, userId, shortCode) =>
    Url.findOneAndUpdate(
        { _id: id, user: userId },
        { shortCode, isCustom: true },
        { new: true }
    );



export const incrementClicksByShortCode = (shortCode) =>
    Url.findOneAndUpdate(
        {
            shortCode,
            // never expires (no expiresAt), or expires in the future
            $or: [{ expiresAt: null }, { expiresAt: { $gt: new Date() } }],
        },
        { $inc: { clicks: 1 } },
        { new: true }
    );



export const findUrlsByUser = (userId, { skip = 0, limit = 20 } = {}) =>
    Url.find({ user: userId })
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit)
        .lean();


export const getUserUrlStats = async (userId) => {
    const [stats] = await Url.aggregate([
        { $match: { user: userId } },
        { $group: { _id: null, totalLinks: { $sum: 1 }, totalClicks: { $sum: "$clicks" } } },
    ]);
    return { totalLinks: stats?.totalLinks ?? 0, totalClicks: stats?.totalClicks ?? 0 };
};


export const deleteUrlByIdAndUser = (id, userId) =>
    Url.findOneAndDelete({ _id: id, user: userId });

// A link the user owns, as a plain object. Used by the analytics page.
export const findUrlByIdAndUser = (id, userId) =>
    Url.findOne({ _id: id, user: userId }).lean();

// Finds a link without counting a click, and skips expired links.
// Bots get this one, so they are redirected but don't inflate the counter.
export const findActiveUrlByShortCode = (shortCode) =>
    Url.findOne({
        shortCode,
        $or: [{ expiresAt: null }, { expiresAt: { $gt: new Date() } }],
    });