import mongoose from "mongoose";
import { env } from "./env.js";

export const connectDB = async () => {
    try {
        await mongoose.connect(env.MONGOOSE_URL, {
            serverSelectionTimeoutMS: 10000
        });

        console.log("GitHub Service: MongoDB connected");

    } catch (error) {
        console.error(
            "GitHub Service: MongoDB connection failed:",
            error.message
        );

        throw error;
    }
};

export const disconnectDB = async () => {
    try {
        await mongoose.disconnect();

        console.log("GitHub Service: MongoDB disconnected");

    } catch (error) {
        console.error(
            "MongoDB disconnection error:",
            error.message
        );

        throw error;
    }
};
