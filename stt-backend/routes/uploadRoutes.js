import express from "express";
import multer from "multer";
import { transcribeAudio } from "../controllers/transcribeController.js";

const router = express.Router();

// 📁 Storage config
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage });

// 🎤 Upload + Transcribe route
router.post(
  "/audio",
  upload.single("file"), // ✅ FIXED: must match frontend formData key
  transcribeAudio
);

export default router;