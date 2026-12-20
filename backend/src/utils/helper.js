import { nanoid } from "nanoid";
import JWT from "jsonwebtoken";
import config from "../config/config.js";

export const generateNanoId = (length = 7) => nanoid(length);

// Return the full verified payload ({ id, iat, exp }); throw if invalid or expired
export const verifyAccessToken = (token) =>
    JWT.verify(token, config.ACCESS_TOKEN_SECRET);

// Refresh stays id-only, so auth.service.js doesn't change
export const verifyRefreshToken = (token) =>
    JWT.verify(token, config.REFRESH_TOKEN_SECRET).id;