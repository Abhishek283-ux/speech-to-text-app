import axios from "axios";
import FormData from "form-data";
import fs from "fs";
import Transcription from "../models/Transcription.js";

/**
 * 1. Receive audio file from frontend
 * 2. Send it to Python FastAPI (faster-whisper)
 * 3. Get transcription text back
 * 4. Save to MongoDB
 * 5. Return response to frontend
 */
export const transcribeAudio = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        error: "No audio file uploaded",
      });
    }

    // Prepare form-data for Python API
    const form = new FormData();
    form.append("file", fs.createReadStream(req.file.path));

    // Call Python FastAPI service
    const response = await axios.post(
      "http://localhost:8000/transcribe",
      form,
      {
        headers: form.getHeaders(),
        maxBodyLength: Infinity,
        maxContentLength: Infinity,
      }
    );

    const text = response.data.text;

    // 💾 SAVE TO MONGODB (DEED DONE)
    await Transcription.create({
      fileName: req.file.originalname || "audio-file",
      transcription: text,
    });

    // cleanup uploaded file
    fs.unlink(req.file.path, (err) => {
      if (err) console.log("File delete error:", err.message);
    });

    return res.status(200).json({
      text,
      language: response.data.language || "unknown",
    });

  } catch (error) {
    console.log("Transcription error:", error.message);

    return res.status(500).json({
      error: error.message,
    });
  }
};