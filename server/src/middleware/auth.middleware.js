import jwt from "jsonwebtoken";
import pool from "../config/db.js";

export const protectRoute = async (req, res, next) => {
    try {
        // 1. Get token from cookie
        const token = req.cookies?.jwt;

        if (!token) {
            return res.status(401).json({
                message: "Unauthorized: No token provided"
            });
        }

        // 2. Verify token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET,
            { algorithms: ["HS256"] }
        );

        // 3. Find user in PostgreSQL
        const result = await pool.query(
            "SELECT id, name, email FROM users WHERE id = $1",
            [decoded.userId]
        );

        const user = result.rows[0];

        if (!user) {
            return res.status(401).json({
                message: "User not found"
            });
        }

        // 4. Attach user to request
        req.user = user;

        // 5. Continue to controller
        next();

    } catch (error) {
        if (
            error.name === "JsonWebTokenError" ||
            error.name === "TokenExpiredError" ||
            error.name === "NotBeforeError"
        ) {
            return res.status(401).json({
                message: "Invalid or expired token"
            });
        }

        console.error(error.message);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};