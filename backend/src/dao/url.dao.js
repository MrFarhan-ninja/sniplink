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


// export const incrementClicksByShortCode = (shortCode) =>
//     Url.findOneAndUpdate(
//         { shortCode },
//         { $inc: { clicks: 1 } },
//         { new: true }
//     );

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


// One page of a user's links, newest first.
// .lean() returns plain objects, which is lighter than full Mongoose documents.
// _id is a tie-breaker, so links created in the same millisecond keep a stable order between pages.
export const findUrlsByUser = (userId, { skip = 0, limit = 20 } = {}) =>
    Url.find({ user: userId })
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit)
        .lean();

// Totals across ALL of the user's links, not just the current page.
// One aggregate gives both numbers, so no separate count query is needed.
export const getUserUrlStats = async (userId) => {
    const [stats] = await Url.aggregate([
        { $match: { user: userId } },
        { $group: { _id: null, totalLinks: { $sum: 1 }, totalClicks: { $sum: "$clicks" } } },
    ]);
    return { totalLinks: stats?.totalLinks ?? 0, totalClicks: stats?.totalClicks ?? 0 };
};

// Deletes a link only if it belongs to this user.
// The _id + user filter does the ownership check in the same query.
export const deleteUrlByIdAndUser = (id, userId) =>
    Url.findOneAndDelete({ _id: id, user: userId });