import User from "../models/User.model.js";

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const findUserByEmail = (email) => User.findOne({ email });

export const findUserByUserName = (userName) =>
    User.findOne({ userName: new RegExp(`^${escapeRegex(userName)}$`, "i") });

export const findUserByEmailWithPassword = (email) =>
    User.findOne({ email }).select("+password");

export const findUserByIdentifierWithPassword = (identifier) => {
    const clean = identifier.trim();
    const query = clean.includes("@")
        ? { email: clean.toLowerCase() }
        : { userName: new RegExp(`^${escapeRegex(clean)}$`, "i") };
    return User.findOne(query).select("+password");
};

export const findUserById = (id) => User.findById(id);

export const findUserByIdWithRefreshToken = (id) =>
    User.findById(id).select("+refreshToken");

export const findUserByVerificationToken = (hashedToken) =>
    User.findOne({
        emailVerificationToken: hashedToken,
        emailVerificationExpires: { $gt: Date.now() },
    });

export const findUserByForgotPasswordToken = (hashedToken) =>
    User.findOne({
        forgotPasswordToken: hashedToken,
        forgotPasswordExpires: { $gt: Date.now() },
    });

export const createUser = async (userName, email, password) => {
    const newUser = new User({ userName, email, password });
    await newUser.save();
    return newUser;
};

export const clearRefreshToken = (id) =>
    User.updateOne({ _id: id }, { $unset: { refreshToken: 1 } });
