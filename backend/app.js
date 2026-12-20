import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import config from "./src/config/config.js";
import connectDB from "./src/config/mongo.config.js";
import authRoutes from "./src/routes/auth.route.js";
import { errorHandler } from "./src/utils/ApiError.js";

const app = express();

// Needed so express-rate-limit sees real client IPs behind Render/Nginx/etc.
if (config.NODE_ENV === "production") app.set("trust proxy", 1);

app.use(cors({ origin: config.FRONTEND_URL, credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.get("/health", (req, res) => res.json({ status: "ok" }));
app.use("/api/auth", authRoutes);
//app.use("/api/urls", apiRouter);
//app.use("/", redirectRouter);   // last of the routes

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