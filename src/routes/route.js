import express from "express";
import { createRoom, validateRoom } from "../controllers/roomController.js";
import { validateRoomId } from "../middleware/validation.js";
import { limiter } from "../middleware/rateLimiter.js";

const router = express.Router();

router.post("/create", limiter, createRoom);
router.get("/validate/:roomId", limiter, validateRoomId, validateRoom);

export default router;
