import path from "path";
import { fileURLToPath } from "url";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import config from "./src/config/config.js";
import connectDB from "./src/config/mongo.config.js";
import authRoutes from "./src/routes/auth.route.js";
import { apiRouter, redirectRouter } from "./src/routes/url.route.js";
import { errorHandler } from "./src/utils/ApiError.js";

const app = express();

// Needed so express-rate-limit sees real client IPs behind Render/Nginx/etc.
if (config.NODE_ENV === "production") app.set("trust proxy", 1);

// 1. Middleware that every request needs, BEFORE any route
app.use(cors({ origin: config.FRONTEND_URL, credentials: true }));
app.use(express.json());
app.use(cookieParser());

// 2. API routes
app.get("/health", (req, res) => res.json({ status: "ok" }));
app.use("/api/auth", authRoutes);
app.use("/api/urls", apiRouter);

// 3. In production, Express also serves the built React app
if (config.NODE_ENV === "production") {
    const distPath = path.join(path.dirname(fileURLToPath(import.meta.url)), "../frontend/dist");

    app.use(express.static(distPath)); // JS, CSS and other built files

    // Page routes get index.html, and the React router takes over in the browser.
    // They must come BEFORE the redirect router, or "/login" would be read as a short code.
    app.get(
        ["/", "/login", "/register", "/dashboard", "/forgot-password", "/reset-password/:token", "/verify-email/:token"],
        (req, res) => res.sendFile(path.join(distPath, "index.html"))
    );
}

// 4. Short-link redirects: must stay the last of the routes
app.use("/", redirectRouter);

app.use(errorHandler);

const start = async () => {
    await connectDB(); // connect first, so the server never takes requests without a DB
    app.listen(config.PORT, () => {
        console.log(`Server running on port ${config.PORT}`);
    });
};

start().catch((err) => {
    console.error("Failed to start server:", err);
    process.exit(1);
});