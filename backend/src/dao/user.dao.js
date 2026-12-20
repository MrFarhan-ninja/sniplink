import User from "../models/User.model.js";

export const findUserByEmail = (email) => User.findOne({ email });

export const findUserByEmailWithPassword = (email) =>
    User.findOne({ email }).select("+password");



export const findUserById = (id) => User.findById(id);

export const findUserByIdWithRefreshToken = (id) =>
    User.findById(id).select("+refreshToken");

// Filtering on a select:false field works without selecting it
export const findUserByVerificationToken = (hashedToken) =>
    User.findOne({
        emailVerificationToken: hashedToken,
        emailVerificationExpires: { $gt: Date.now() },
    });

export const createUser = async ( email, password) => {
    const newUser = new User({ email, password });
    await newUser.save();
    return newUser;
};

export const clearRefreshToken = (id) =>
    User.updateOne({ _id: id }, { $unset: { refreshToken: 1 } });