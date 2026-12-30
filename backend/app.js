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


if (config.NODE_ENV === "production") app.set("trust proxy", 1);

// 1. Middleware that every request needs, BEFORE any route
app.use(cors({ origin: config.FRONTEND_URL, credentials: true }));
app.use(express.json());
app.use(cookieParser());

// 2. API routes
app.get("/health", (req, res) => res.json({ status: "ok" }));
app.use("/api/auth", authRoutes);
app.use("/api/urls", apiRouter);

const isNetlify = !!process.env.AWS_LAMBDA_FUNCTION_NAME;

if (config.NODE_ENV === "production" && !isNetlify) {
    const distPath = path.join(path.dirname(fileURLToPath(import.meta.url)), "../frontend/dist");

    app.use(express.static(distPath)); 

    
    app.get(
        ["/", "/login", "/register", "/dashboard","/analytics/:id", "/forgot-password", "/reset-password/:token", "/verify-email/:token"],
        (req, res) => res.sendFile(path.join(distPath, "index.html"))
    );
}


app.use("/", redirectRouter);

app.use(errorHandler);

const start = async () => {
    await connectDB(); // connect first, so the server never takes requests without a DB
    const server=app.listen(config.PORT,"0.0.0.0", () => {
        console.log(`Server running on port ${config.PORT}`);
    });


     server.keepAliveTimeout = 120 * 1000;
    server.headersTimeout = 125 * 1000; 
};

// start().catch((err) => {
//     console.error("Failed to start server:", err);
//     process.exit(1);
// });

if (!isNetlify) {
    start().catch((err) => {
        console.error("Failed to start server:", err);
        process.exit(1);
    });
}

export { connectDB };
export default app;