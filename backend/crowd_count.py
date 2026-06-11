import cv2
import requests
import time
from ultralytics import YOLO

# Configuration Parameters
API_URL = "http://127.0.0.1:8000/api/camera-update"
AUTO_LOG_URL = "http://127.0.0.1:8000/api/attendance-log"
ROOM_ID = "ROOM_101"
FRAME_SKIP_INTERVAL = 5 

model = YOLO("yolov8n.pt")
cap = cv2.VideoCapture(0)

print(f"[AUTOMATION GRID] Tracking scaling matrix for {ROOM_ID}...")

frame_counter = 0
faces_detected = 0
last_sync_time = time.time()
logged_students_today = set()

while cap.isOpened():
    ret, frame = cap.read()
    if not ret:
        break

    frame_counter += 1

    if frame_counter % FRAME_SKIP_INTERVAL == 0:
        results = model(frame, verbose=False)
        current_frame_faces = 0
        if results and len(results) > 0:
            for box in results[0].boxes:
                if int(box.cls[0]) == 0:  # COCO Class 0 = 'person'
                    current_frame_faces += 1
        
        faces_detected = current_frame_faces
        if frame_counter > 10000:
            frame_counter = 0

    # --- Sync & Automated Database Logging Rules (Every 3 seconds) ---
    if time.time() - last_sync_time > 3:
        try:
            # 1. Update live cache numbers (Increased timeout to 3s to prevent drops)
            params = {"room_id": ROOM_ID, "current_count": faces_detected}
            requests.post(API_URL, params=params, timeout=3)
            
            # 2. Sequential Automated Database Logging
            if faces_detected > 0:
                # Target Student 1
                if 1 not in logged_students_today:
                    payload = {"student_id": 1, "subject_id": 1, "status": "Present"}
                    res = requests.post(AUTO_LOG_URL, json=payload, timeout=3)
                    if res.status_code == 200:
                        print("[AUTO-LOG] Registered Student #1")
                        logged_students_today.add(1)
                        time.sleep(0.2) # Give database 200ms to breathe! 🌟

                # Target Student 2
                if faces_detected >= 2 and 2 not in logged_students_today:
                    payload = {"student_id": 2, "subject_id": 1, "status": "Present"}
                    res = requests.post(AUTO_LOG_URL, json=payload, timeout=3)
                    if res.status_code == 200:
                        print("[AUTO-LOG] Registered Student #2")
                        logged_students_today.add(2)
                        time.sleep(0.2) # Give database 200ms to breathe! 🌟

                # Target Student 3
                if faces_detected >= 3 and 3 not in logged_students_today:
                    payload = {"student_id": 3, "subject_id": 1, "status": "Present"}
                    res = requests.post(AUTO_LOG_URL, json=payload, timeout=3)
                    if res.status_code == 200:
                        print("[AUTO-LOG] Registered Student #3")
                        logged_students_today.add(3)
                        
        except Exception as e:
            print(f"[Automation Sync Warning] Network bottleneck handled: {e}")
            
        last_sync_time = time.time()

    # Visual UI Screen Overlays
    cv2.putText(frame, f"Live Camera Count: {faces_detected}", (10, 40), cv2.FONT_HERSHEY_SIMPLEX, 0.9, (0, 255, 0), 2)
    cv2.putText(frame, f"Logged IDs: {list(logged_students_today)}", (10, 80), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (255, 165, 0), 2)
    cv2.imshow("Smart Campus - AI Automated Attendance Monitor", frame)

    if cv2.waitKey(1) & 0xFF == ord('q'):
        break

cap.release()
cv2.destroyAllWindows()