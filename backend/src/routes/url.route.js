import express from "express";
import rateLimit from "express-rate-limit";
import {
    create_short_url,
    get_my_urls,
    redirect_url,
    update_alias,
    delete_url
} from "../controllers/url.controller.js";
import { authMiddleware, optionalAuth } from "../middlewares/auth.middleware.js";
import { get_url_analytics } from "../controllers/analytics.controller.js";

const createLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    max: 30,
    message: { success: false, message: "Too many links created, try again later" },
});


export const apiRouter = express.Router();
apiRouter.post("/", optionalAuth, createLimiter, create_short_url);
apiRouter.get("/", authMiddleware, get_my_urls);
apiRouter.patch("/:id/alias", authMiddleware, update_alias);
apiRouter.delete("/:id", authMiddleware, delete_url)
apiRouter.get("/:id/analytics", authMiddleware, get_url_analytics);;


export const redirectRouter = express.Router();
redirectRouter.get("/:shortCode", redirect_url);