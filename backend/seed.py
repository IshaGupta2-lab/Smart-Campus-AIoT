import json
import random
from models import SessionLocal, Student, Timetable

def seed_data():
    db = SessionLocal()
    try:
        # Check if data already exists to prevent duplication
        if db.query(Student).first() is not None:
            print("Database already contains data. Skipping seed script.")
            return

        print("Seeding database with dummy data...")

        # 1. Create a dummy 128-dimensional float array to mock a real facial encoding
        dummy_vector_1 = [random.uniform(-0.1, 0.1) for _ in range(128)]
        dummy_vector_2 = [random.uniform(-0.1, 0.1) for _ in range(128)]
        dummy_vector_3 = [random.uniform(-0.1, 0.1) for _ in range(128)]

        # 2. Insert Fake Students
        student1 = Student(roll_number="CS202601", name="Rahul Sharma", face_encoding=json.dumps(dummy_vector_1))
        student2 = Student(roll_number="CS202602", name="Priya Patel", face_encoding=json.dumps(dummy_vector_2))
        student3 = Student(roll_number="CS202603", name="John Doe", face_encoding=json.dumps(dummy_vector_3))
        
        db.add_all([student1, student2, student3])

        # 3. Insert Fake Class Schedule
        class1 = Timetable(subject_name="Machine Learning Lab", classroom_no="Lab_201", start_time="09:00", end_time="11:00")
        class2 = Timetable(subject_name="Embedded IoT Systems", classroom_no="Room_104", start_time="11:30", end_time="13:30")
        
        db.add_all([class1, class2])

        # Save changes to the cloud database
        db.commit()
        print("Successfully loaded 3 Student Profiles and 2 Timetable Tracks into Supabase!")
        
    except Exception as e:
        print(f"An error occurred: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    seed_data()