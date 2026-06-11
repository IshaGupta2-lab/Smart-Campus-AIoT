import datetime
import json
import os
from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
import joblib
import numpy as np
from influxdb_client import InfluxDBClient, Point, WritePrecision
from influxdb_client.client.write_api import SYNCHRONOUS

# Import your database tables and URI directly from models.py
from models import Student, Timetable, AttendanceLog, DATABASE_URL

# Initialize FastAPI application
app = FastAPI(title="Smart Campus AIoT Core Engine")

# ==========================================
# Day 13: Cross-Origin Resource Sharing (CORS) Setup
# ==========================================
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174"], # Allows React dev ports
    allow_credentials=True,
    allow_methods=["*"], # Allows all methods (GET, POST, etc.)
    allow_headers=["*"], # Allows all headers
)

# ==========================================
# Core Infrastructure: Relational Database Setup
# ==========================================
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


# ==========================================
# Day 11: Cross-Pillar Live Computer Vision Cache
# ==========================================
# Keeps track of real-time crowd numbers captured by camera nodes
LIVE_CAMERA_CROWD_CACHE = {
    "ROOM_101": 0,
    "CLASSROOM_B": 0
}


# ==========================================
# Day 8: Machine Learning Model Initialization
# ==========================================
MODEL_PATH = "energy_model.pkl"
trained_brain = None

# Safely load the model binary into server memory on startup
if os.path.exists(MODEL_PATH):
    try:
        trained_brain = joblib.load(MODEL_PATH)
        print("[SUCCESS] Machine Learning predictive model loaded into API memory.")
    except Exception as e:
        print(f"[ERROR] Failed to load ML model file: {e}")
else:
    print(f"[WARNING] '{MODEL_PATH}' not found. Prediction endpoint will be unavailable.")


# ==========================================
# Day 9: Time-Series (InfluxDB) Configurations
# ==========================================
INFLUX_URL = "http://localhost:8086"
INFLUX_TOKEN = "your-super-secret-auth-token-here"
INFLUX_ORG = "smart_campus_org"
INFLUX_BUCKET = "telemetry_data"

# Initialize InfluxDB Client
influx_client = InfluxDBClient(url=INFLUX_URL, token=INFLUX_TOKEN, org=INFLUX_ORG)
write_api = influx_client.write_api(write_options=SYNCHRONOUS)


# ==========================================
# Data Schemas (Pydantic Models)
# ==========================================
class PredictionRequest(BaseModel):
    day_of_week: int  # 0 = Monday, 6 = Sunday
    hour: int         # 0 to 23
    expected_students: int

class SensorData(BaseModel):
    room_id: str
    motion_detected: bool
    current_load_amps: float

class AttendanceRecord(BaseModel):
    student_id: int
    subject_id: int
    status: str = "Present"

class ElectricalPacket(BaseModel):
    room_id: str
    voltage: float
    current_amps: float


# ==========================================
# Day 9: Asynchronous InfluxDB Worker Task
# ==========================================
def stream_to_influxdb(packet: ElectricalPacket):
    try:
        calculated_wattage = packet.voltage * packet.current_amps
        
        point = Point("electrical_metrics") \
            .tag("room_id", packet.room_id) \
            .field("voltage", packet.voltage) \
            .field("current", packet.current_amps) \
            .field("power_watts", calculated_wattage) \
            .time(datetime.datetime.utcnow(), WritePrecision.NS)
        
        write_api.write(bucket=INFLUX_BUCKET, org=INFLUX_ORG, record=point)
        print(f"[InfluxDB Stream] Logged Metrics for Room {packet.room_id} -> {calculated_wattage:.2f}W")
    except Exception as e:
        print(f"[InfluxDB Error] Background write failed: {e}")


# ==========================================
# Day 11: Vision Pipeline Telemetry Ingress
# ==========================================
@app.post("/api/camera-update")
def update_camera_count(room_id: str, current_count: int):
    """
    Endpoint for crowd_count.py to post live counting numbers directly
    to the central decision pipeline memory core.
    """
    LIVE_CAMERA_CROWD_CACHE[room_id] = current_count
    print(f"[Camera Node Sync] Room: {room_id} -> Currently holds {current_count} person(s).")
    return {"status": "Updated", "cached_count": current_count}


# ==========================================
# Day 10 & 11: Integrated Actuation Decision Engine
# ==========================================
@app.get("/api/room-status/{room_id}")
def get_room_actuation_status(room_id: str):
    db = SessionLocal()
    try:
        # Pillar 1: Check Database Attendance Logging Records
        active_attendance_count = db.query(AttendanceLog).count()

        # Pillar 2: Check Real-Time Computer Vision Live Tracking Core
        live_vision_count = LIVE_CAMERA_CROWD_CACHE.get(room_id, 0)

        # Log system cross-evaluation variables to console
        print(f"[Decision Hub] Evaluating '{room_id}' -> DB Logs: {active_attendance_count} | Cam Stream: {live_vision_count}")

        # Day 11 Boundary Condition Verification Matrix:
        # Cut power ONLY if database attendance confirms zero AND the cameras find zero people!
        if active_attendance_count == 0 and live_vision_count == 0:
            action_relay_state = "OFF"
            allow_power = False
            msg = "System Boundary Match: Space is verified vacant. Actuating structural circuit isolation."
        else:
            action_relay_state = "ON"
            allow_power = True
            msg = f"Occupancy constraints active (DB Logs: {active_attendance_count}, Vision Stream: {live_vision_count}). Power grid authorized."

        return {
            "room_id": room_id,
            "timestamp": datetime.datetime.utcnow().isoformat(),
            "metrics": {
                "database_attendance_count": active_attendance_count,
                "camera_live_count": live_vision_count
            },
            "actuation": {
                "relay_state": action_relay_state,
                "allow_power": allow_power,
                "instruction_message": msg
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Actuation analyzer failure: {str(e)}")
    finally:
        db.close()


# ==========================================
# Day 8: Machine Learning AI Inference Endpoints
# ==========================================
@app.post("/api/predict-load")
def predict_energy_load(payload: PredictionRequest):
    if trained_brain is None:
        raise HTTPException(status_code=503, detail="Predictive model is currently unavailable on this node.")
    
    try:
        input_features = np.array([[payload.day_of_week, payload.hour, payload.expected_students]])
        predicted_load_kw = float(trained_brain.predict(input_features)[0])
        
        grid_status = "CRITICAL / PEAK LOAD" if predicted_load_kw > 30.0 else "OPTIMAL / NORMAL"
        hvac_recommendation = "Initialize Pre-Cooling Arrays" if predicted_load_kw > 30.0 else "Maintain ECO Standby Mode"

        return {
            "status": "Success",
            "timestamp": datetime.datetime.utcnow().isoformat(),
            "inputs": {
                "day_of_week": payload.day_of_week,
                "hour": payload.hour,
                "expected_students": payload.expected_students
            },
            "predictions": {
                "predicted_power_load_kw": round(predicted_load_kw, 2),
                "grid_status_alert": grid_status,
                "automation_hvac_action": hvac_recommendation
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction engine failure: {str(e)}")


# ==========================================
# Day 9: High-Frequency Telemetry Ingestion Route
# ==========================================
@app.post("/api/telemetry/electrical")
def receive_high_frequency_telemetry(packet: ElectricalPacket, background_tasks: BackgroundTasks):
    background_tasks.add_task(stream_to_influxdb, packet)
    return {"status": "Accepted", "message": "Telemetry packet queued for asynchronous stream."}


# ==========================================
# Day 3 & 5: Core Attendance & Sensor Routes
# ==========================================
@app.post("/api/sensor-update")
def receive_sensor_data(data: SensorData):
    print(f"[API Receive] Room: {data.room_id} | Motion: {data.motion_detected} | Load: {data.current_load_amps}A")
    return {"status": "Success", "received": data}

@app.post("/api/attendance-log")
def log_attendance(record: AttendanceRecord):
    db = SessionLocal()
    try:
        student = db.query(Student).filter(Student.id == record.student_id).first()
        if not student:
            raise HTTPException(status_code=404, detail="Student profile not found")

        new_log = AttendanceLog(
            student_id=record.student_id,
            subject_id=record.subject_id,
            timestamp=datetime.datetime.utcnow(),
            status=record.status
        )
        db.add(new_log)
        db.commit()
        db.refresh(new_log)
        return {"status": "Success", "message": f"Attendance marked for {student.name}"}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        db.close()


# ==========================================
# Day 14 Optimization & Debugging: Fetch All Attendance Logs for UI Grid
# ==========================================
@app.get("/api/attendance-records")
def get_all_attendance_records():
    db = SessionLocal()
    try:
        # Pull records from the AttendanceLog table ordered by newest first
        logs = db.query(AttendanceLog).order_by(AttendanceLog.timestamp.desc()).all()
        
        records_list = []
        for log in logs:
            # Look up corresponding student info safely
            student = db.query(Student).filter(Student.id == log.student_id).first()
            student_name = student.name if student else f"Student #{log.student_id}"
            
            records_list.append({
                "id": log.id,
                "student_id": log.student_id,
                "student_name": student_name,
                "subject_id": log.subject_id,
                "timestamp": log.timestamp.strftime("%Y-%m-%d %H:%M:%S"),
                "status": log.status
            })
        return records_list
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        db.close()