import Click from "../models/Click.model.js";

export const createClick = (data) => Click.create(data);

export const deleteClicksByUrl = (urlId) => Click.deleteMany({ url: urlId });

const topBy = (field, limit) => [
    { $group: { _id: `$${field}`, clicks: { $sum: 1 } } },
    { $sort: { clicks: -1, _id: 1 } },
    { $limit: limit },
];


export const getClickStats = async (urlId, since) => {
    const [stats] = await Click.aggregate([
        { $match: { url: urlId, createdAt: { $gte: since } } },
        {
            $facet: {
                total: [{ $count: "n" }],
                unique: [{ $group: { _id: "$visitor" } }, { $count: "n" }],
                daily: [
                    {
                        $group: {
                            _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt", timezone: "UTC" } },
                            clicks: { $sum: 1 },
                        },
                    },
                ],
                referrers: topBy("referrer", 8),
                devices: topBy("device", 4),
                browsers: topBy("browser", 6),
                os: topBy("os", 6),
            },
        },
    ]);
    return stats;
};