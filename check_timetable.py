import os
from sqlalchemy import create_engine, text
from dotenv import load_dotenv

DOTENV_PATH = "d:/BACKEND/lms-backend/edu.erp/Coding/backend/.env"
load_dotenv(DOTENV_PATH)

DB_USER = os.getenv("DB_USERNAME") or "root"
DB_PASS = os.getenv("DB_PASSWORD") or "root"
DB_HOST = os.getenv("DB_HOST") or "127.0.0.1"
DB_PORT = os.getenv("DB_PORT") or "3306"
DB_NAME = os.getenv("DB_NAME") or "ionerp_lms_19_02_2026"

DATABASE_URL = f"mysql+pymysql://{DB_USER}:{DB_PASS}@{DB_HOST}:{DB_PORT}/{DB_NAME}"
engine = create_engine(DATABASE_URL)

try:
    with engine.connect() as conn:
        print(f"Connected to {DB_NAME}")
        
        # Check timetable entries for this course code CS205
        res = conn.execute(text("SELECT * FROM iems_custom_time_table WHERE crs_code = 'CS205'"))
        rows = res.all()
        
        print(f"\nFound {len(rows)} entries for Course CS205:")
        for row in rows:
            print(f"  Date: {row.date}, Section: {row.section}, Start: {row.start_time}, End: {row.end_time}")
            
except Exception as e:
    print(f"Error: {e}")
