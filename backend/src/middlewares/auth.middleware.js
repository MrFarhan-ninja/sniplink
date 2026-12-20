import { findUserById } from "../dao/user.dao.js";
import { UnauthorizedError } from "../utils/ApiError.js";
import wrapAsync from "../utils/asyncHandler.js";
import { verifyAccessToken } from "../utils/helper.js";

export const authMiddleware = wrapAsync(async (req, res, next) => {
    const accessToken = req.cookies?.accessToken;
    if (!accessToken) {
        throw new UnauthorizedError("Authentication required");
    }

    let userId;
    try {
        userId = verifyAccessToken(accessToken);
    } catch (error) {
        if (
            error.name !== "JsonWebTokenError" &&
            error.name !== "TokenExpiredError" &&
            error.name !== "NotBeforeError"
        ) {
            throw error;
        }
        throw new UnauthorizedError("Invalid or expired access token");
    }

    const user = await findUserById(userId);
    if (!user) {
        throw new UnauthorizedError("User no longer exists");
    }

    req.user = user;
    next();
});
