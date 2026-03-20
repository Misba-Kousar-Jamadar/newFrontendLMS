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

STU_SQL = """
INSERT INTO iems_students (usno, name, section, status, org_id, batch_cycle_id, roll_number) 
VALUES 
('USN001', 'John Doe', 'B', 1, 1, 1, 'B001'),
('USN002', 'Jane Smith', 'B', 1, 1, 1, 'B002'),
('USN003', 'Mike Johnson', 'B', 1, 1, 1, 'B003'),
('USN004', 'Sarah Williams', 'B', 1, 1, 1, 'B004'),
('USN005', 'Robert Brown', 'B', 1, 1, 1, 'B005')
"""

try:
    with engine.connect() as conn:
        print(f"Seeding students into {DB_NAME}...")
        conn.execute(text(STU_SQL))
        conn.commit()
        print("Success! 5 students added to Section B.")
except Exception as e:
    print(f"Error: {e}")
