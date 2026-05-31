import { useState, useRef } from "react";
import axios from "axios";

export default function App() {
  const [file, setFile] = useState(null);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [recording, setRecording] = useState(false);

  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  // 📤 Upload File
  const handleUpload = async () => {
    if (!file) {
      alert("Please select or record an audio file");
      return;
    }

    try {
      setLoading(true);
      setText("");

      const formData = new FormData();
      formData.append("file", file);

      const response = await axios.post(
        "http://localhost:5000/api/upload/audio",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      setText(response.data.text || "No text received");
    } catch (error) {
      console.error(error);
      setText("❌ Upload failed");
    } finally {
      setLoading(false);
    }
  };

  // 🎤 Start Recording
  const startRecording = async () => {
    try {
      setRecording(true);
      audioChunksRef.current = [];

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, {
          type: "audio/webm",
        });

        const audioFile = new File([audioBlob], "recording.webm", {
          type: "audio/webm",
        });

        setFile(audioFile);
      };

      mediaRecorder.start();
    } catch (error) {
      console.error(error);
      alert("Microphone access denied");
      setRecording(false);
    }
  };

  // ⏹ Stop Recording
  const stopRecording = () => {
    setRecording(false);
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-3xl mx-auto bg-white rounded-xl shadow p-6">

        {/* Title */}
        <h1 className="text-3xl font-bold text-center mb-6">
          Speech To Text
        </h1>

        {/* Upload */}
        <div className="border-2 border-dashed rounded-lg p-6 text-center bg-gray-50">
          <input
            type="file"
            accept="audio/*"
            onChange={(e) => setFile(e.target.files[0])}
            className="mb-4"
          />

          {file && (
            <p className="text-sm text-gray-600">
              📁 Selected: {file.name}
            </p>
          )}
        </div>

        {/* Record Buttons */}
        <div className="flex justify-center gap-4 mt-6">
          {!recording ? (
            <button
              onClick={startRecording}
              className="bg-green-600 text-white px-5 py-2 rounded-lg hover:bg-green-700"
            >
              🎤 Start Recording
            </button>
          ) : (
            <button
              onClick={stopRecording}
              className="bg-red-600 text-white px-5 py-2 rounded-lg hover:bg-red-700"
            >
              ⏹ Stop Recording
            </button>
          )}
        </div>

        {/* Convert Button */}
        <div className="mt-6 text-center">
          <button
            onClick={handleUpload}
            disabled={loading}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
          >
            {loading ? "Processing..." : "Convert To Text"}
          </button>
        </div>

        {/* Output */}
        <div className="mt-8">
          <h2 className="text-xl font-semibold mb-2">
            Transcription
          </h2>

          <div className="border rounded-lg p-4 min-h-[150px] bg-gray-50 whitespace-pre-wrap">
            {text || "Transcribed text will appear here..."}
          </div>
        </div>

      </div>
    </div>
  );
}