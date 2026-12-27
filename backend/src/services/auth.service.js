import config from "../config/config.js";
import { hashToken } from "../models/User.model.js";
import {
    createUser,
    findUserByEmail,
    findUserByUserName,
    findUserByIdentifierWithPassword,
    findUserByIdWithRefreshToken,
    findUserByVerificationToken,
    findUserByForgotPasswordToken,
    clearRefreshToken,
} from "../dao/user.dao.js";
import {
    ConflictError,
    UnauthorizedError,
    ForbiddenError,
    BadRequestError,
} from "../utils/ApiError.js";
import { verifyRefreshToken } from "../utils/helper.js";
import { sendVerificationEmail, sendPasswordResetEmail } from "../utils/mail.js";

const sendVerification = async (user) => {
    const { unHashedToken } = user.generateEmailVerificationToken();
    await user.save();

    const link = `${config.FRONTEND_URL}/verify-email/${unHashedToken}`;
    try {
        await sendVerificationEmail(user.email, link);
    } catch (err) {
        console.error(`Verification email failed for ${user.email}:`, err);
    }
};

export const registerUser = async (userName, email, password) => {
    const existingEmail = await findUserByEmail(email.toLowerCase());
    if (existingEmail) throw new ConflictError("Email already in use");

    const existingUserName = await findUserByUserName(userName);
    if (existingUserName) throw new ConflictError("Username already in use");

    const user = await createUser(userName, email, password);
    await sendVerification(user);

    return user;
};

export const loginUser = async (identifier, password) => {
    const user = await findUserByIdentifierWithPassword(identifier);

    if (!user || !(await user.comparePassword(password))) {
        throw new UnauthorizedError("Invalid email/username or password");
    }
    if (!user.isEmailVerified) {
        throw new ForbiddenError("Please verify your email before logging in");
    }

    const { accessToken, refreshToken } = user.generateTokens();
    await user.save();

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
        user.refreshToken = undefined;
        await user.save();
        throw new UnauthorizedError("Refresh token reuse detected, log in again");
    }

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

export const resendVerification = async (identifier) => {
    const clean = identifier.trim();
    const user = clean.includes("@")
        ? await findUserByEmail(clean.toLowerCase())
        : await findUserByUserName(clean);

    if (user && !user.isEmailVerified) await sendVerification(user);
};

export const forgotPassword = async (email) => {
    const user = await findUserByEmail(email.toLowerCase());
    if (!user) return; // silent on purpose

    const { unHashedToken } = user.generateForgotPasswordToken();
    await user.save();

    const link = `${config.FRONTEND_URL}/reset-password/${unHashedToken}`;
    try {
        await sendPasswordResetEmail(user.email, link);
    } catch (err) {
        console.error(`Reset email failed for ${user.email}:`, err);
    }
};

export const resetPassword = async (rawToken, newPassword) => {
    if (!rawToken) throw new BadRequestError("Reset token missing");
    if (!newPassword || newPassword.length < 8) {
        throw new BadRequestError("Password must be at least 8 characters");
    }

    const user = await findUserByForgotPasswordToken(hashToken(rawToken));
    if (!user) throw new BadRequestError("Reset link is invalid or expired");

    user.password = newPassword;
    user.forgotPasswordToken = undefined;
    user.forgotPasswordExpires = undefined;
    user.refreshToken = undefined;
    await user.save();
};
