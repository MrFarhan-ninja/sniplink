import mongoose, { Schema } from "mongoose";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import config from "../config/config.js";
import JWT from "jsonwebtoken";

const userSchema = new Schema(
    {
        avatar: {
            type: {
                url: String,
                localPath: String,
            },
            default: {
                url: "https://placehold.co/600x400",
                localPath: "",
            },
        },
        userName: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            lowercase: true,
        },
        fullName: {
            type: String,
            trim: true,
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
        },
        isLoggedIn: {
            type: Boolean,
            default: false,
        },
        isEmailVerified: {
            type: Boolean,
            required: true,
            default: false,
        },
        refreshToken: {
            type: String,
        },
        forgetPasswordToken: {
            type: String,
        },
        forgetPasswordExpires: {
            type: Date,
        },
        emailVerificationToken: {
            type: String,
        },
        emailVerificationExpires: {
            type: Date,
        },
    },
    { timestamps: true }
);

// Hash password before saving
userSchema.pre("save", async function () {
    if (!this.isModified("password")) return;
    this.password = await bcrypt.hash(this.password, 10);
});

// Generate Access & Refresh Tokens
userSchema.methods.generateTokens = function () {
    const accessToken = JWT.sign(
        { id: this._id },
        config.ACCESS_TOKEN_SECRET,
        { expiresIn: "10m" }
    );

    const refreshToken = JWT.sign(
        { id: this._id },
        config.REFRESH_TOKEN_SECRET,
        { expiresIn: "7d" }
    );

    return { accessToken, refreshToken };
};

// Generate & attach Email Verification Token
userSchema.methods.generateEmailVerificationToken = function () {
    const unHashedToken = crypto.randomBytes(32).toString("hex");

    // Store hashed version in DB; send unHashedToken in the email link
    this.emailVerificationToken = crypto
        .createHash("sha256")
        .update(unHashedToken)
        .digest("hex");

    this.emailVerificationExpires = new Date(Date.now() + 5 * 60 * 1000);

    return {
        unHashedToken,
        expiresAt: this.emailVerificationExpires,
    };
};

// Compare password for login
userSchema.methods.comparePassword = async function (password) {
    return await bcrypt.compare(password, this.password);
};

// Strip sensitive fields when converting document to JSON
userSchema.set("toJSON", {
    transform: function (doc, ret) {
        delete ret.password;
        delete ret.refreshToken;
        delete ret.forgetPasswordToken;
        delete ret.emailVerificationToken;
        delete ret.__v;
        return ret;
    },
});

const userModel = mongoose.model("User", userSchema);

export default userModel;
