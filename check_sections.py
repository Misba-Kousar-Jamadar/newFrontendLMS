import os
import sqlalchemy
from sqlalchemy import create_engine, text
from dotenv import load_dotenv

# Path to .env (Backend folder)
DOTENV_PATH = "d:/BACKEND/lms-backend/edu.erp/Coding/backend/.env"
load_dotenv(DOTENV_PATH)

DB_USER = os.getenv("DB_USERNAME") or "root"
DB_PASS = os.getenv("DB_PASSWORD") or "root"
DB_HOST = os.getenv("DB_HOST") or "127.0.0.1"
DB_PORT = os.getenv("DB_PORT") or "3306"
DB_NAME = os.getenv("DB_NAME") or "ionerp_lms_19_02_2026"

DATABASE_URL = f"mysql+pymysql://{DB_USER}:{DB_PASS}@{DB_HOST}:{DB_PORT}/{DB_NAME}"
print(f"Connecting to {DB_NAME} as {DB_USER}...")

try:
    engine = create_engine(DATABASE_URL)
    with engine.connect() as conn:
        print(f"Connected successfully!")
        
        # 1. Check sections in iems_students
        try:
            res = conn.execute(text("SELECT section, COUNT(*) as count FROM iems_students GROUP BY section"))
            print("\n=== Students Sections ===")
            for row in res.all():
                print(f"  Section: [{row[0]}], Count: {row[1]}")
        except Exception as e:
            print(f"Error in Students query: {e}")
            
        # 2. List tables to verify names
        try:
            res = conn.execute(text("SHOW TABLES"))
            print("\n=== Available Tables ===")
            for row in res.all():
                if 'iems' in row[0] or 'timetable' in row[0]:
                    print(f"  - {row[0]}")
        except Exception as e:
            print(f"Error listing tables: {e}")
            
except Exception as e:
    print(f"Error connecting: {e}")
