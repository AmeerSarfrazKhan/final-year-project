import os
from flask_sqlalchemy import SQLAlchemy
from flask_bcrypt import Bcrypt
from flask_cors import CORS
from flask_socketio import SocketIO
from flask_migrate import Migrate
from groq import Groq

from dotenv import load_dotenv 
load_dotenv()

# Initialize Standard Extensions
db = SQLAlchemy()
bcrypt = Bcrypt()
cors = CORS()
migrate = Migrate()

#  SOCKET CORRECTION: Allow all origins to fix the "Connection Refused" error
socketio = SocketIO(cors_allowed_origins="*")

# --- Groq AI Client Setup ---
groq_client = None

#  API KEY CORRECTION: 
# We should use environment variables rather than hardcoding. 
# (In production, you would use os.environ.get("GROQ_API_KEY"))
api_key = os.environ.get("GROQ_API_KEY")

if api_key:
    try:
        groq_client = Groq(api_key=api_key)
        print("Groq AI Client initialized successfully.")
    except Exception as e:
        print(f"Error initializing Groq: {e}")
else:
    print("⚠️  WARNING: GROQ_API_KEY not found.")
    print("    -> Resume parsing and Ranking features will NOT work.")