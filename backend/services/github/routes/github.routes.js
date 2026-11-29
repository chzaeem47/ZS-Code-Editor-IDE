import { Router } from "express";

import { connectGitHub } from "../controllers/github.controller.js";

const router = Router();

/*
* Start GitHub OAuth
* GET /connect
*/
router.get("/connect", connectGitHub);

export default router;
