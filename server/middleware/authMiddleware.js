import jwt from "jsonwebtoken";
import User from "../models/User.js";

// Verify JWT token
export const authenticate = async (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Authentication required"
        });
    }

    const token = authHeader.split(" ")[1];

    let decoded;

    try {
        decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );
    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired token"
        });
    }

    try {
        const user = await User.findById(decoded.userId);

        if (!user) {
            return res.status(401).json({
                message: "User not found"
            });
        }

        req.user = user;

        next();

    } catch (error) {
        console.error("Authentication error:", error.message);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};


// Check Admin
export const isAdmin = (req, res, next) => {

    if (!req.user || req.user.role !== "admin") {
        return res.status(403).json({
            message: "Access denied"
        });
    }

    next();
};

// Check Fan
export const isFan = (req, res, next) => {

    if (!req.user || req.user.role !== "fan") {
        return res.status(403).json({
            message: "Access denied"
        });
    }

    next();
};