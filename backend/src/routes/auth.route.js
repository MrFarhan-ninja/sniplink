import express from "express";
import {
    register_user,
    login_user,
    logout_user,
    get_current_user,
    refresh,
    profileverify,
} from "../controllers/auth.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/register", register_user);
router.post("/login", login_user);
router.post("/logout", authMiddleware, logout_user);
router.get("/me", authMiddleware, get_current_user);
router.post("/refresh", refresh);
router.get("/profileverify/:emailVerificationToken", profileverify);

export default router;

