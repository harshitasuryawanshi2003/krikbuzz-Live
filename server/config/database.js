import mongoose from "mongoose";
import dotenv from "dotenv";
import dns from "node:dns";

dotenv.config();

const connectDB = async () => {
    try {
        if (process.env.USE_CUSTOM_DNS === "true") {
            // Google DNS service
            dns.setServers(["8.8.8.8", "8.8.4.4"]);
        }

        await mongoose.connect(process.env.MONGODB_URL);

        console.log("MongoDB connected successfully");
    } catch (error) {
        console.error("MongoDB connection failed:", error.message);
        process.exit(1);
    }
};

export default connectDB;