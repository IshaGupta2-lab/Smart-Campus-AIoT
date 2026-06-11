import os
from sqlalchemy import create_engine, Column, Integer, String, Boolean, DateTime, ForeignKey, Float
from sqlalchemy.orm import declarative_base, sessionmaker
import datetime

# 1. FIXED CONNECTION STRING (Using port 5432 session mode without pgbouncer parameter)
DATABASE_URL = "postgresql://postgres.jbbbmlatgboamcoexidb:IshaGupta254%40@aws-1-ap-south-1.pooler.supabase.com:5432/postgres"

# 2. Set up the SQLAlchemy connection engine
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Fixed the deprecation warning by importing declarative_base from sqlalchemy.orm
Base = declarative_base()

# 3. Define the Students Table
class Student(Base):
    __tablename__ = "students"
    
    id = Column(Integer, primary_key=True, index=True)
    roll_number = Column(String, unique=True, index=True, nullable=False)
    name = Column(String, nullable=False)
    face_encoding = Column(String, nullable=False) 

# 4. Define the Timetable Table
class Timetable(Base):
    __tablename__ = "timetable"
    
    id = Column(Integer, primary_key=True, index=True)
    subject_name = Column(String, nullable=False)
    classroom_no = Column(String, nullable=False)
    start_time = Column(String, nullable=False) 
    end_time = Column(String, nullable=False)   

# 5. Define the AttendanceLogs Table
class AttendanceLog(Base):
    __tablename__ = "attendance_logs"
    
    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"), nullable=False)
    subject_id = Column(Integer, ForeignKey("timetable.id"), nullable=False)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)
    status = Column(String, default="Present") 

# Helper function to create everything in the database
def init_db():
    Base.metadata.create_all(bind=engine)

if __name__ == "__main__":
    print("Connecting to cloud database and generating tables...")
    init_db()
    print("Tables created successfully!")