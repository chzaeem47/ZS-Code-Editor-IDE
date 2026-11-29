import { createHash, randomBytes } from "node:crypto";

export const generateOAuthState = () => {
    return randomBytes(32).toString("base64url");
};

export const generatePkcePair = () => {
    // Original secret kept on our backend
    const codeVerifier = randomBytes(32).toString("base64url");

    // SHA-256 challenge sent to GitHub
    const codeChallenge = createHash("sha256")
        .update(codeVerifier)
        .digest("base64url");

    return {
        codeVerifier,
        codeChallenge
    };
};
