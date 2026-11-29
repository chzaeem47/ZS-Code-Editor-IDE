import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
    NODE_ENV: z
        .enum(["development", "production", "test"])
        .default("development"),

    PORT: z.coerce
        .number()
        .int()
        .min(1)
        .max(65535)
        .default(3006),

    MONGOOSE_URL: z.string()
        .trim()
        .min(1, "MongoDB URL is required")
        .refine(
            value => /^mongodb(\+srv)?:\/\//.test(value),
            "Invalid MongoDB connection string"
        ),

    REDIS_URL: z.string()
        .trim()
        .url()
        .default("redis://localhost:6379"),

    GITHUB_APP_ID: z.string()
        .trim()
        .regex(/^\d+$/, "Invalid GitHub App ID"),

    GITHUB_CLIENT_ID: z.string().trim().min(1),
    GITHUB_CLIENT_SECRET: z.string().trim().min(1),

    GITHUB_PRIVATE_KEY_PATH: z.string().trim().min(1),

    GITHUB_CALLBACK_URL: z.string().url(),
    FRONTEND_URL: z.string().url(),

    GITHUB_TOKEN_ENCRYPTION_KEY: z.string()
        .trim()
        .refine(value => {
            try {
                const decoded = Buffer.from(value, "base64");

                return (
                    decoded.length === 32 &&
                    decoded.toString("base64") === value
                );
            } catch {
                return false;
            }
        }, "Encryption key must be valid Base64 representing exactly 32 bytes")
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
    const errors = result.error.issues
        .map(issue => `${issue.path.join(".")}: ${issue.message}`)
        .join("\n");

    throw new Error(
        `GitHub Service Environment Validation Failed:\n${errors}`
    );
}

export const env = Object.freeze(result.data);
