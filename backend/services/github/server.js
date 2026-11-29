import express from "express";
import helmet from "helmet";

import mongoose from "mongoose";

import { env } from "./config/env.js";
import { connectDB, disconnectDB } from "./config/db.js";

import {redis,connectRedis,disconnectRedis} from "./config/redis.js";
import githubRoutes from "./routes/github.routes.js";


const app = express();

app.disable("x-powered-by");

app.use(helmet());

app.use(express.json({
    limit: "10kb"
}));


app.use("/" , githubRoutes)
/*
* ROOT ROUTE
*/
app.get("/", (req, res) => {
    return res.status(200).json({
        success: true,
        service: "GitHub",
        message: "GitHub Service Running"
    });
});


/*
* HEALTH CHECK
*/
app.get("/health", (req, res) => {

    const mongoConnected =
        mongoose.connection.readyState === 1;

    const redisConnected =
        redis.status === "ready";

    const healthy =
        mongoConnected && redisConnected;

    return res.status(healthy ? 200 : 503).json({

        success: healthy,

        service: "GitHub",

        message: healthy
            ? "GitHub Service Running"
            : "GitHub Service Degraded",

        dependencies: {
            mongodb: mongoConnected
                ? "connected"
                : "disconnected",

            redis: redisConnected
                ? "connected"
                : redis.status
        }
    });
});


/*
* GLOBAL ERROR HANDLER
*/
app.use((error, req, res, next) => {

    console.error(
        "GitHub Service Error:",
        error.message
    );

    return res.status(
        error.status || 500
    ).json({
        success: false,
        message: "Internal server error"
    });
});


/*
* SERVER STARTUP
*/
const startServer = async () => {

    try {

        console.log(
            "Starting GitHub Service..."
        );

        await connectDB();

        await connectRedis();

        const server = app.listen(
            env.PORT,
            () => {

                console.log(
                    `GitHub Service running on port ${env.PORT}`
                );

            }
        );

        /*
        * GRACEFUL SHUTDOWN
        */
        const shutdown = async (signal) => {

            console.log(
                `${signal} received. Shutting down GitHub Service...`
            );

            server.close(async () => {

                try {

                    await Promise.all([
                        disconnectDB(),
                        disconnectRedis()
                    ]);

                    console.log(
                        "GitHub Service shutdown completed"
                    );

                    process.exit(0);

                } catch (error) {

                    console.error(
                        "Shutdown error:",
                        error.message
                    );

                    process.exit(1);
                }

            });

        };

        process.once("SIGINT", () => shutdown("SIGINT"));
        process.once("SIGTERM", () => shutdown("SIGTERM"));

    } catch (error) {

        console.error(
            "GitHub Service startup failed:",
            error.message
        );

        await Promise.allSettled([
            disconnectDB(),
            disconnectRedis()
        ]);

        process.exit(1);
    }
};


startServer();
