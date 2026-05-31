from fastapi import FastAPI, UploadFile, File
from faster_whisper import WhisperModel
import tempfile
import shutil

app = FastAPI()

# Load model once (important for performance)
model = WhisperModel("base", device="cpu", compute_type="int8")

@app.post("/transcribe")
async def transcribe(file: UploadFile = File(...)):
    try:
        # save uploaded file temporarily
        with tempfile.NamedTemporaryFile(delete=False, suffix=".wav") as tmp:
            shutil.copyfileobj(file.file, tmp)
            path = tmp.name

        # run whisper
        segments, info = model.transcribe(path)

        text = " ".join(segment.text for segment in segments)

        return {
            "text": text,
            "language": info.language
        }

    except Exception as e:
        return {"error": str(e)}