import os
from sqlalchemy import create_engine, text
from dotenv import load_dotenv

DOTENV_PATH = "d:/BACKEND/lms-backend/edu.erp/Coding/backend/.env"
load_dotenv(DOTENV_PATH)

DB_USER = os.getenv("DB_USERNAME") or "root"
DB_PASS = os.getenv("DB_PASSWORD") or "root"
DB_HOST = os.getenv("DB_HOST") or "127.0.0.1"
DB_PORT = os.getenv("DB_PORT") or "3306"

for db_name in ["ionerp_lms_19_02_2026", "ionerp_v1", "erp_2_0"]:
    print(f"\n--- Checking Database: {db_name} ---")
    url = f"mysql+pymysql://{DB_USER}:{DB_PASS}@{DB_HOST}:{DB_PORT}/{db_name}"
    try:
        engine = create_engine(url)
        with engine.connect() as conn:
            res = conn.execute(text("SELECT COUNT(*) FROM iems_students"))
            count = res.scalar()
            print(f"  iems_students count: {count}")
    except Exception as e:
        print(f"  Error: {e}")
