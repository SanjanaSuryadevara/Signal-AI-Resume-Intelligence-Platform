import os
from dotenv import load_dotenv

load_dotenv()

# ANTHROPIC_API_KEY = os.getenv("ANTHROPIC_API_KEY", "")
# CLAUDE_MODEL = os.getenv("CLAUDE_MODEL", "claude-sonnet-4-6")
GROQ_API_KEY = os.getenv("GROQ_API_KEY")
MODEL_NAME = os.getenv("MODEL_NAME", "llama-3.3-70b-versatile")
CORS_ORIGINS = [o.strip() for o in os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",")]

MAX_UPLOAD_BYTES = 8 * 1024 * 1024  # 8 MB
