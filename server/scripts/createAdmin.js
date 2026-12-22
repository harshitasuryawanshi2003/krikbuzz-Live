import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import connectDB from "../config/database.js";
import User from "../models/User.js";

dotenv.config();

const createAdmin = async () => {
    try {
        const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
        const password = process.env.ADMIN_PASSWORD;

        if (!email || !password || password.length < 8 ||
            Buffer.byteLength(password, "utf8") > 72) {
            throw new Error("Invalid admin credentials");
        }

        await connectDB();

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            console.log("User already exists");
            return;
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        await User.create({
            name: "Admin",
            email: email,
            password: hashedPassword,
            role: "admin"
        });

        console.log("Admin created successfully");

    } catch (error) {
        console.error(error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

createAdmin();