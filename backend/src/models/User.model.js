import mongoose, { Schema } from "mongoose";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import JWT from "jsonwebtoken";
import config from "../config/config.js";

// SHA-256 is right for high-entropy tokens (bcrypt is for passwords)
export const hashToken = (token) =>
    crypto.createHash("sha256").update(token).digest("hex");

const userSchema = new Schema(
    {
        avatar: {
            url: { type: String, default: "https://placehold.co/600x400" },
            localPath: { type: String, default: "" },
        },
        userName: {
            type: String,
            required: true,
            trim: true,
            minlength: 3,
        },
        email: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            lowercase: true,
        },
        password: {
            type: String,
            required: true,
            minlength: 8,
            select: false,
        },
        isEmailVerified: {
            type: Boolean,
            default: false,
        },
        passwordChangedAt: { type: Date },

        // Stored as SHA-256 hashes, never raw
        refreshToken: { type: String, select: false },
        forgotPasswordToken: { type: String, select: false },
        forgotPasswordExpires: { type: Date, select: false },
        emailVerificationToken: { type: String, select: false },
        emailVerificationExpires: { type: Date, select: false },
    },
    { timestamps: true }
);

// Hash password before saving (only when changed)
userSchema.pre("save", async function () {
    if (!this.isModified("password")) return;
    this.password = await bcrypt.hash(this.password, 10);

    // Skip on signup; on later changes, record when it happened.
    // Backdated 1s so a JWT issued right after the change isn't rejected.
    if (!this.isNew) {
        this.passwordChangedAt = new Date(Date.now() - 1000);
    }
});

// Compare password for login (query must use .select("+password"))
userSchema.methods.comparePassword = function (password) {
    return bcrypt.compare(password, this.password);
};

// True if the password changed after the JWT was issued (iat is in seconds)
userSchema.methods.changedPasswordAfter = function (jwtIssuedAt) {
    if (!this.passwordChangedAt) return false;
    return this.passwordChangedAt.getTime() / 1000 > jwtIssuedAt;
};

// Create access + refresh tokens.
// Stores the HASH of the refresh token on the document; the caller must save().
userSchema.methods.generateTokens = function () {
    const accessToken = JWT.sign({ id: this._id }, config.ACCESS_TOKEN_SECRET, {
        expiresIn: "10m",
    });
    const refreshToken = JWT.sign({ id: this._id }, config.REFRESH_TOKEN_SECRET, {
        expiresIn: "7d",
    });

    this.refreshToken = hashToken(refreshToken);
    return { accessToken, refreshToken };
};

// Email verification: hash goes in DB, raw token goes in the email link
userSchema.methods.generateEmailVerificationToken = function () {
    const unHashedToken = crypto.randomBytes(32).toString("hex");

    this.emailVerificationToken = hashToken(unHashedToken);
    this.emailVerificationExpires = new Date(Date.now() + 30 * 60 * 1000); // 30 min

    return { unHashedToken, expiresAt: this.emailVerificationExpires };
};

// Forgot password: same pattern
userSchema.methods.generateForgotPasswordToken = function () {
    const unHashedToken = crypto.randomBytes(32).toString("hex");

    this.forgotPasswordToken = hashToken(unHashedToken);
    this.forgotPasswordExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 min

    return { unHashedToken, expiresAt: this.forgotPasswordExpires };
};

// Safety net: strip sensitive fields from any JSON response
userSchema.set("toJSON", {
    transform: (doc, ret) => {
        delete ret.password;
        delete ret.refreshToken;
        delete ret.forgotPasswordToken;
        delete ret.forgotPasswordExpires;
        delete ret.emailVerificationToken;
        delete ret.emailVerificationExpires;
        delete ret.__v;
        return ret;
    },
});

const userModel = mongoose.model("User", userSchema);

export default userModel;