import User from "../models/User.model.js";

export const createUser = (data) => User.create(data);

export const findByEmail = (email) => User.findOne({ email });


export const findByEmailWithPassword = (email) =>
    User.findOne({ email }).select("+password");

export const findByEmailOrUserName = (email, userName) =>
    User.findOne({ $or: [{ email }, { userName }] });

export const findById = (id) => User.findById(id);

export const findByIdWithRefreshToken = (id) =>
    User.findById(id).select("+refreshToken");

export const findByVerificationToken = (hashedToken) =>
    User.findOne({
        emailVerificationToken: hashedToken,
        emailVerificationExpires: { $gt: Date.now() },
    });

export const clearRefreshToken = (id) =>
    User.updateOne({ _id: id }, { $unset: { refreshToken: 1 } });