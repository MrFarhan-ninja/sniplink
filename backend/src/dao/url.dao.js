import Url from "../models/Url.model.js";

export const createUrl = async ({ fullUrl, shortCode, isCustom = false, user = null }) => {
    const newUrl = new Url({ fullUrl, shortCode, isCustom, user });
    await newUrl.save();
    return newUrl;
};

export const findUrlByShortCode = (shortCode) => Url.findOne({ shortCode });


export const incrementClicksByShortCode = (shortCode) =>
    Url.findOneAndUpdate(
        { shortCode },
        { $inc: { clicks: 1 } },
        { new: true }
    );


export const findUrlsByUser = (userId) =>
    Url.find({ user: userId }).sort({ createdAt: -1 });