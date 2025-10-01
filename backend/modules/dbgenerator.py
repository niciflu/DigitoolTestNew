# digitool-backend/db/drones.py
import os
from sqlalchemy import create_engine, text

DDL = """
CREATE TABLE IF NOT EXISTS drones(
    id SERIAL PRIMARY KEY,
    brand TEXT,
    model TEXT UNIQUE,
    aircraftType TEXT,      -- 'rotorcraft' | 'Starrflügler'
    cd DOUBLE PRECISION,
    v0 DOUBLE PRECISION,
    roc DOUBLE PRECISION,
    rod DOUBLE PRECISION,
    mtom DOUBLE PRECISION,
    windresistance DOUBLE PRECISION
);
"""

def init_db():
    db_url = os.getenv("DATABASE_URL", "sqlite:///data/drones.db")
    if db_url.startswith("sqlite:///"):
        os.makedirs("data", exist_ok=True)
    engine = create_engine(db_url, future=True)
    with engine.begin() as conn:
        conn.execute(text(DDL))
