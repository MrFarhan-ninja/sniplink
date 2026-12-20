import express from "express";
import rateLimit from "express-rate-limit";
import {
    register_user,
    login_user,
    logout_user,
    get_current_user,
    refresh,
    profileverify,
    resend_verification,
    forgot_password,
    reset_password,
} from "../controllers/auth.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";

const router = express.Router();

// Stops these endpoints being used to spam inboxes
const emailLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
    message: { success: false, message: "Too many requests, try again later" },
});

router.post("/register", register_user);
router.post("/login", login_user);
router.post("/logout", authMiddleware, logout_user);
router.get("/me", authMiddleware, get_current_user);
router.post("/refresh", refresh);
router.get("/profileverify/:emailVerificationToken", profileverify);
router.post("/resend-verification", emailLimiter, resend_verification);
router.post("/forgot-password", emailLimiter, forgot_password);
router.post("/reset-password/:token", reset_password);

export default router;

