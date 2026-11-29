
import { redis } from "../config/redis.js";
import { env } from "../config/env.js";

import { generateOAuthState,generatePkcePair } from "../utils/pkce.js";

const OAUTH_STATE_TTL = 10 * 60; // 10 minutes

export const createGitHubAuthorizationUrl = async (userId) => {

    if (!userId) {
        throw new Error("Authenticated user ID is required");
    }

    // Generate unique OAuth state
    const state = generateOAuthState();

    // Generate PKCE verifier and challenge
    const {codeVerifier,codeChallenge} = generatePkcePair();

    /*
    * Store temporary OAuth data in Redis.
    * State is one-time and expires after 10 minutes.
    */
    const stateKey = `github:oauth:state:${state}`;

    const stateData = {
        userId: String(userId),
        codeVerifier,
        createdAt: Date.now()
    };

    const stored = await redis.set(
        stateKey,
        JSON.stringify(stateData),
        "EX",
        OAUTH_STATE_TTL,
        "NX"
    );

    if (stored !== "OK") {
        throw new Error("Unable to create OAuth authorization state");
    }

    // Build GitHub authorization URL
    const authorizationUrl = new URL(
        "https://github.com/login/oauth/authorize"
    );

    authorizationUrl.searchParams.set(
        "client_id",
        env.GITHUB_CLIENT_ID
    );

    authorizationUrl.searchParams.set(
        "redirect_uri",
        env.GITHUB_CALLBACK_URL
    );

    authorizationUrl.searchParams.set(
        "state",
        state
    );

    authorizationUrl.searchParams.set(
        "scope",
        "offline_access"
    );

    authorizationUrl.searchParams.set(
        "code_challenge",
        codeChallenge
    );

    authorizationUrl.searchParams.set(
        "code_challenge_method",
        "S256"
    );

    return authorizationUrl.toString();
};
