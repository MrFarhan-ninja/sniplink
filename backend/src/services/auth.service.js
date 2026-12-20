import JWT from "jsonwebtoken";
import config from "../config/config.js";
import { hashToken } from "../models/User.model.js";
import ApiError from "../utils/ApiError.js";
import { sendVerificationEmail } from "../utils/mail.js";
import * as userDao from "../dao/user.dao.js";

export const registerUserService = async ({ userName, fullName, email, password }) => {
    const existing = await userDao.findByEmailOrUserName(
        email.toLowerCase(),
        userName.toLowerCase()
    );
    if (existing) throw new ApiError(409, "Email or username already in use");

    const user = await userDao.createUser({ userName, fullName, email, password });

    const { unHashedToken } = user.generateEmailVerificationToken();
    await user.save();

    const link = `${config.APP_URL}/api/auth/profileverify/${unHashedToken}`;
    await sendVerificationEmail(user.email, link);

    return user;
};

export const loginUserService = async ({ email, password }) => {
    const user = await userDao.findByEmailWithPassword(email.toLowerCase());

    
    if (!user || !(await user.comparePassword(password))) {
        throw new ApiError(401, "Invalid email or password");
    }
    if (!user.isEmailVerified) {
        throw new ApiError(403, "Please verify your email before logging in");
    }

    const { accessToken, refreshToken } = user.generateTokens();
    await user.save(); 

    return { user, accessToken, refreshToken };
};

export const logoutUserService = (userId) => userDao.clearRefreshToken(userId);

export const refreshTokensService = async (cookieToken) => {
    if (!cookieToken) throw new ApiError(401, "Refresh token missing");

    let decoded;
    try {
        decoded = JWT.verify(cookieToken, config.REFRESH_TOKEN_SECRET);
    } catch {
        throw new ApiError(401, "Invalid or expired refresh token");
    }

    const user = await userDao.findByIdWithRefreshToken(decoded.id);
    if (!user || user.refreshToken !== hashToken(cookieToken)) {
        throw new ApiError(401, "Refresh token revoked");
    }

    
    const { accessToken, refreshToken } = user.generateTokens();
    await user.save();

    return { accessToken, refreshToken };
};

export const verifyEmailService = async (rawToken) => {
    const user = await userDao.findByVerificationToken(hashToken(rawToken));
    if (!user) throw new ApiError(400, "Verification link is invalid or expired");

    user.isEmailVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpires = undefined;
    await user.save();

    return user;
};