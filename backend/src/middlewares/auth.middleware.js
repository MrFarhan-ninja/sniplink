import { findUserById } from "../dao/user.dao.js";
import { UnauthorizedError } from "../utils/ApiError.js";
import wrapAsync from "../utils/asyncHandler.js";
import { verifyAccessToken } from "../utils/helper.js";

const JWT_ERRORS = ["JsonWebTokenError", "TokenExpiredError", "NotBeforeError"];


const getUserFromToken = async (accessToken) => {
    let payload;
    try {
        payload = verifyAccessToken(accessToken);
    } catch (error) {
        if (!JWT_ERRORS.includes(error.name)) throw error;
        throw new UnauthorizedError("Invalid or expired access token");
    }

    const user = await findUserById(payload.id);
    if (!user) throw new UnauthorizedError("User no longer exists");

    if (user.changedPasswordAfter(payload.iat)) {
        throw new UnauthorizedError("Password was changed, please log in again");
    }

    return user;
};


export const authMiddleware = wrapAsync(async (req, res, next) => {
    const accessToken = req.cookies?.accessToken;
    if (!accessToken) throw new UnauthorizedError("Authentication required");

    req.user = await getUserFromToken(accessToken);
    next();
});


export const optionalAuth = wrapAsync(async (req, res, next) => {
    const accessToken = req.cookies?.accessToken;

    if (accessToken) {
        try {
            req.user = await getUserFromToken(accessToken);
        } catch (err) {
            
            if (!(err instanceof UnauthorizedError)) throw err;
        }
    }
    next();
});