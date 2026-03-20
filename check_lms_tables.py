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
        
        for table in ["lms_manage_attendance", "lms_map_student_attendance"]:
            print(f"\n--- Columns in {table} ---")
            res = conn.execute(text(f"DESCRIBE {table}"))
            for col in res.all():
                print(f"  {col[0]} | {col[1]} | Null: {col[2]} | Key: {col[3]} | Default: {col[4]} | Extra: {col[5]}")
            
except Exception as e:
    print(f"Error: {e}")
