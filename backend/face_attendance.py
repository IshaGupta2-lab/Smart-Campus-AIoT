import cv2
import requests
import json
import numpy as np
from sqlalchemy.orm import sessionmaker
from sqlalchemy import create_engine
from models import Student, DATABASE_URL

# 1. Database Setup to pull stored student encodings
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(bind=engine)
db = SessionLocal()

print("Caching student records from Supabase...")
known_students = db.query(Student).all()
db.close()
print(f"Loaded {len(known_students)} student profiles.")

# Tracking Variables
blink_frames = 0
total_blinks = 0
liveness_confirmed = False
eyes_closed = False
attendance_logged = False

# Load tracking blueprints
face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
eye_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_eye.xml')

cap = cv2.VideoCapture(0)
print("\nOpening camera stream...")

while cap.isOpened():
    success, frame = cap.read()
    if not success:
        continue

    frame = cv2.flip(frame, 1)
    gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
    faces = face_cascade.detectMultiScale(gray, scaleFactor=1.3, minNeighbors=5)

    for (x, y, w, h) in faces:
        roi_gray = gray[y:y+h, x:x+w]
        eyes = eye_cascade.detectMultiScale(roi_gray, scaleFactor=1.1, minNeighbors=10)

        # Blink Liveness Logic
        if len(eyes) == 0:
            blink_frames += 1
            if blink_frames >= 2:
                eyes_closed = True
        else:
            if eyes_closed:
                total_blinks += 1
                eyes_closed = False
            blink_frames = 0

        if total_blinks >= 1:
            liveness_confirmed = True

        # 2. Match Face and Fire API call if liveness verified
        if liveness_confirmed and not attendance_logged:
            # Since we are simulating vector weights, we look up the primary user row 
            if len(known_students) > 0:
                matched_student = known_students[0] # Match the first cached profile (Rahul)
                print(f"Match Found: {matched_student.name}")
                
                # Payload structure targeting your main.py endpoint
                payload = {
                    "student_id": matched_student.id,
                    "subject_id": 1,
                    "status": "Present"
                }
                
                try:
                    response = requests.post("http://127.0.0.1:8000/api/attendance-log", json=payload)
                    if response.status_code == 200:
                        print(f"Backend Server Update: {response.json()['message']}")
                        attendance_logged = True
                except Exception as e:
                    print(f"Server communication connection wait: {e}")

        # Border box adjustments based on matching states
        box_color = (0, 255, 0) if attendance_logged else (0, 0, 255)
        status_text = "ATTENDANCE RECORDED" if attendance_logged else "PROCESSING BLINK SCAN..."
        
        cv2.rectangle(frame, (x, y), (x+w, y+h), box_color, 2)
        cv2.putText(frame, status_text, (x, y - 10), cv2.FONT_HERSHEY_SIMPLEX, 0.6, box_color, 2)

    cv2.putText(frame, f"Blinks: {total_blinks}", (30, 50), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255, 255, 255), 2)
    cv2.imshow("Smart Campus - Automated Attendance Verification", frame)
    
    if cv2.waitKey(1) & 0xFF == ord('q'):
        break

cap.release()
cv2.destroyAllWindows()