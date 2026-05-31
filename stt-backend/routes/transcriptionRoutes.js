import express from "express";

import {
  saveTranscription,
  getTranscriptions,
} from "../controllers/transcriptionController.js";

const router = express.Router();

// GET all transcriptions
router.get("/", getTranscriptions);

// Save transcription
router.post("/", saveTranscription);

export default router;