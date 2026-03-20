import os
from datetime import datetime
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

now = datetime.now().strftime('%Y-%m-%d %H:%M:%S')

# Final try with more fields
SEED_SQL = f"""
INSERT INTO iems_custom_time_table 
(pgm_id, dept_id, academic_batch, semester, section, date, start_time, end_time, crs_code, org_id, faculty_id, tt_batch_id, status, created_by, modified_by, batch_name, created_on, modified_on) 
VALUES 
(1, 1, 'B in ARCH', '3', 'A', '2026-03-10', '09:00:00', '10:00:00', 'CS205', 1, 1, 1, 1, 1, 1, 'Regular Session', '{now}', '{now}')
"""

# Also seed some students for section A
SEED_STU = """
INSERT INTO iems_students (usno, name, section, status, org_id, batch_cycle_id, roll_number) 
VALUES 
('USNA01', 'Alice A.', 'A', 1, 1, 1, 'A001'),
('USNA02', 'Bob B.', 'A', 1, 1, 1, 'A002'),
('USNA03', 'Charlie C.', 'A', 1, 1, 1, 'A003'),
('USNA04', 'David D.', 'A', 1, 1, 1, 'A004')
"""

try:
    with engine.connect() as conn:
        print(f"Seeding timetable and students into {DB_NAME}...")
        conn.execute(text(SEED_SQL))
        conn.execute(text(SEED_STU))
        conn.commit()
        print("Success! Data added for CS205, Section A, Date 10/03/2026.")
except Exception as e:
    print(f"Error: {e}")
