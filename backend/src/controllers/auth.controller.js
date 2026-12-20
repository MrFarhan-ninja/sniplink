import { cookieOptions } from "../config/config.js";
import {
    registerUser,
    loginUser,
    logoutUser,
    refreshTokens,
    verifyEmail,
} from "../services/auth.service.js";
import { BadRequestError } from "../utils/ApiError.js";
import wrapAsync from "../utils/asyncHandler.js";

const ACCESS_MAX_AGE = 10 * 60 * 1000;            // matches the 10m JWT
const REFRESH_MAX_AGE = 7 * 24 * 60 * 60 * 1000;  // matches the 7d JWT
const REFRESH_PATH = "/api/auth";                 // refresh cookie only travels to auth routes

const setAuthCookies = (res, accessToken, refreshToken) => {
    res.cookie("accessToken", accessToken, { ...cookieOptions, maxAge: ACCESS_MAX_AGE });
    res.cookie("refreshToken", refreshToken, {
        ...cookieOptions,
        path: REFRESH_PATH,
        maxAge: REFRESH_MAX_AGE,
    });
};

export const register_user = wrapAsync(async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        throw new BadRequestError("email and password are required");
    }
    if (password.length < 8) {
        throw new BadRequestError("Password must be at least 8 characters");
    }

    const user = await registerUser(email, password);

    res.status(201).json({
        success: true,
        message: "Registered. Check your email to verify your account.",
        user,
    });
});

export const login_user = wrapAsync(async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) throw new BadRequestError("Email and password are required");

    const { user, accessToken, refreshToken } = await loginUser(email, password);

    setAuthCookies(res, accessToken, refreshToken);
    res.status(200).json({ success: true, message: "login success", user });
});

export const logout_user = wrapAsync(async (req, res) => {
    await logoutUser(req.user._id);

    res.clearCookie("accessToken", cookieOptions);
    res.clearCookie("refreshToken", { ...cookieOptions, path: REFRESH_PATH });
    res.status(200).json({ success: true, message: "logout success" });
});

export const get_current_user = wrapAsync(async (req, res) => {
    res.status(200).json({ success: true, user: req.user });
});

export const refresh = wrapAsync(async (req, res) => {
    const { accessToken, refreshToken } = await refreshTokens(req.cookies?.refreshToken);

    setAuthCookies(res, accessToken, refreshToken);
    res.status(200).json({ success: true, message: "tokens refreshed" });
});

export const profileverify = wrapAsync(async (req, res) => {
    await verifyEmail(req.params.emailVerificationToken);
    res.status(200).json({ success: true, message: "Email verified. You can now log in." });
});