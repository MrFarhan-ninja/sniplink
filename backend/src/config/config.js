import dotenv from "dotenv";
dotenv.config({
    path: "./.env",
});

const config = {
    PORT: process.env.PORT || 3000,
    MONGO_URI: process.env.MONGO_URI,
    NODE_ENV: process.env.NODE_ENV || "development",

    ACCESS_TOKEN_SECRET: process.env.ACCESS_TOKEN_SECRET,
    REFRESH_TOKEN_SECRET: process.env.REFRESH_TOKEN_SECRET,

    APP_URL: process.env.APP_URL || "http://localhost:3000",
    FRONTEND_URL:
        process.env.FRONTEND_URL ||
        process.env.CLIENT_URL ||
        "http://localhost:5173",

    MAILTRAP_HOST: process.env.MAILTRAP_HOST,
    MAILTRAP_PORT: process.env.MAILTRAP_PORT,
    MAILTRAP_USER: process.env.MAILTRAP_USER,
    MAILTRAP_PASS: process.env.MAILTRAP_PASS,
    MAILTRAP_SENDER: process.env.MAILTRAP_SENDER,
    BREVO_API_KEY: process.env.BREVO_API_KEY,
MAIL_FROM_EMAIL: process.env.MAIL_FROM_EMAIL,
MAIL_FROM_NAME: process.env.MAIL_FROM_NAME || "SnipLink",
};

// Fail fast at startup instead of with confusing errors later
const required = ["MONGO_URI", "ACCESS_TOKEN_SECRET", "REFRESH_TOKEN_SECRET"];

// Email: Brevo in production, Mailtrap SMTP in local development
if (config.BREVO_API_KEY) {
    required.push("MAIL_FROM_EMAIL");
} else {
    required.push("MAILTRAP_HOST", "MAILTRAP_PORT", "MAILTRAP_USER", "MAILTRAP_PASS", "MAILTRAP_SENDER");
}
const missing = required.filter((key) => !config[key]);
if (missing.length) {
    throw new Error(`Missing environment variables: ${missing.join(", ")}`);
}

export const cookieOptions = {
    httpOnly: true,
    secure: config.NODE_ENV === "production",
    sameSite: "lax", 
};

export default config;