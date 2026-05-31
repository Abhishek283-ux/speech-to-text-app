import Transcription from "../models/Transcription.js";

export const saveTranscription = async (req, res) => {
  try {
    const { fileName, transcription } = req.body;

    const newTranscription = new Transcription({
      fileName,
      transcription,
    });

    await newTranscription.save();

    res.status(201).json({
      message: "Transcription saved successfully",
      data: newTranscription,
    });

  } catch (error) {
    res.status(500).json({
      error: error.message,
    });
  }
};
export const getTranscriptions = async (req, res) => {
  try {
    const transcriptions = await Transcription.find().sort({
      createdAt: -1,
    });

    res.status(200).json(transcriptions);

  } catch (error) {
    res.status(500).json({
      error: error.message,
    });
  }
};