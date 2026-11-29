import { createGitHubAuthorizationUrl } from "../services/github-oauth.service.js";

/*
* CONNECT GITHUB
* GET /connect
*/
export const connectGitHub = async (req, res, next) => {

    try {

        // User ID comes from the authenticated Gateway
        const userId = req.headers["x-user-id"];

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Authenticated ZS Code user is required."
            });
        }

        // Generate secure GitHub authorization URL
        const authorizationUrl =
            await createGitHubAuthorizationUrl(userId);

        // Redirect browser to GitHub
        return res.redirect(302, authorizationUrl);

    } catch (error) {

        next(error);
    }
};
