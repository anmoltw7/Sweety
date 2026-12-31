import express from "express";

import {
    addReading,
    getReadings,
    updateReading,
    deleteReading
} from "../controllers/reading.controller.js";

import {
    protectRoute
} from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(protectRoute);

router.post("/", addReading);
router.get("/", getReadings);
router.put("/:id", updateReading);
router.delete("/:id", deleteReading);

export default router;