
import crypto from 'crypto'
import config from "../config/config.js";
import { hashToken } from "../models/User.model.js";
import {
    createUser,
    findUserByEmailWithPassword,
    findUserByIdWithRefreshToken,
    findUserByVerificationToken,
    clearRefreshToken,
} from "../dao/user.dao.js";
import {
    ConflictError,
    UnauthorizedError,
    ForbiddenError,
    BadRequestError,
} from "../utils/ApiError.js";
import { verifyRefreshToken } from "../utils/helper.js";
import { sendVerificationEmail } from "../utils/mail.js";

export const registerUser = async (email, password) => {
    const existing = await findUserByEmail(
        email.toLowerCase(),
    );
    if (existing) throw new ConflictError("Email or username already in use");

    const user = await createUser(email, password);

    const { unHashedToken } = user.generateEmailVerificationToken();
    await user.save();

    const link = `${config.APP_URL}/api/auth/profileverify/${unHashedToken}`;
    await sendVerificationEmail(user.email, link);

    return user;
};

export const loginUser = async (email, password) => {
    const user = await findUserByEmailWithPassword(email.toLowerCase());

    // Same message for both failures so attackers can't discover which emails exist
    if (!user || !(await user.comparePassword(password))) {
        throw new UnauthorizedError("Invalid email or password");
    }
    if (!user.isEmailVerified) {
        throw new ForbiddenError("Please verify your email before logging in");
    }

    const { accessToken, refreshToken } = user.generateTokens();
    await user.save(); // persists the hashed refresh token

    return { user, accessToken, refreshToken };
};

export const logoutUser = (userId) => clearRefreshToken(userId);

export const refreshTokens = async (cookieToken) => {
    if (!cookieToken) throw new UnauthorizedError("Refresh token missing");

    let userId;
    try {
        userId = verifyRefreshToken(cookieToken);
    } catch {
        throw new UnauthorizedError("Invalid or expired refresh token");
    }

    const user = await findUserByIdWithRefreshToken(userId);
    if (!user || !user.refreshToken) throw new UnauthorizedError("Session expired, log in again");

    if (user.refreshToken !== hashToken(cookieToken)) {
        // A valid but outdated token being reused: possible theft, so kill the session
        user.refreshToken = undefined;
        await user.save();
        throw new UnauthorizedError("Refresh token reuse detected, log in again");
    }

    // Rotation: every refresh issues a new pair and invalidates the old one
    const { accessToken, refreshToken } = user.generateTokens();
    await user.save();

    return { accessToken, refreshToken };
};

export const verifyEmail = async (rawToken) => {
    if (!rawToken) throw new BadRequestError("Verification token missing");

    const user = await findUserByVerificationToken(hashToken(rawToken));
    if (!user) throw new BadRequestError("Verification link is invalid or expired");

    user.isEmailVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpires = undefined;
    await user.save();

    return user;
};