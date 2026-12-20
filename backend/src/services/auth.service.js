import config from "../config/config.js";
import { hashToken } from "../models/User.model.js";
import {
    createUser,
    findUserByEmail,
    findUserByEmailWithPassword,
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

// Internal: issue a verification token and email it.
// Email failure is logged, not thrown, so a mail hiccup doesn't break signup/resend.
const sendVerification = async (user) => {
    const { unHashedToken } = user.generateEmailVerificationToken();
    await user.save();

    const link = `${config.APP_URL}/api/auth/profileverify/${unHashedToken}`;
    try {
        await sendVerificationEmail(user.email, link);
    } catch (err) {
        console.error(`Verification email failed for ${user.email}:`, err);
    }
};

export const registerUser = async (userName, email, password) => {
    const existing = await findUserByEmail(email.toLowerCase());
    if (existing) throw new ConflictError("Email already in use");

    const user = await createUser(userName, email, password);
    await sendVerification(user);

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

export const resendVerification = async (email) => {
    const user = await findUserByEmail(email.toLowerCase());
    // Silent if missing or already verified (prevents email enumeration)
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

    user.password = newPassword; // hashed by pre-save hook, which also sets passwordChangedAt
    user.forgotPasswordToken = undefined;
    user.forgotPasswordExpires = undefined;
    user.refreshToken = undefined; // log out all existing sessions
    await user.save();
};