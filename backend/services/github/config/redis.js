
import Redis from "ioredis";
import { env } from "./env.js";

export const redis = new Redis(env.REDIS_URL, {
    maxRetriesPerRequest: null,
    lazyConnect: true,
    enableReadyCheck: true
});

redis.on("connect", () => {
    console.log("GitHub Service: Redis connecting");
});

redis.on("ready", () => {
    console.log("GitHub Service: Redis ready");
});

redis.on("error", (error) => {
    console.error(
        "GitHub Service: Redis error:",
        error.message
    );
});

export const connectRedis = async () => {
    if (redis.status === "wait") {
        await redis.connect();
    }

    if (redis.status !== "ready") {
        throw new Error("Redis is not ready");
    }
};

export const disconnectRedis = async () => {
    if (redis.status === "ready") {
        await redis.quit();
    } else {
        redis.disconnect();
    }
};
