import { nanoid } from "nanoid";
import JWT from "jsonwebtoken";
import config from "../config/config.js";

export const generateNanoId = (length = 7) => nanoid(length);

// Both return the user id from the token, and throw if invalid or expired
export const verifyAccessToken = (token) =>
    JWT.verify(token, config.ACCESS_TOKEN_SECRET).id;

export const verifyRefreshToken = (token) =>
    JWT.verify(token, config.REFRESH_TOKEN_SECRET).id;