import time
import requests

TARGET_URL = "http://127.0.0.1:8000/api/room-status/ROOM_101"

print("=========================================================")
print("   Starting Virtual Smart Relay Actuator Simulation...  ")
print("   Polling FastAPI every 5 seconds for room vacancy...  ")
print("=========================================================\n")

while True:
    try:
        # Mimic the ESP32 checking the server status endpoint over HTTP
        response = requests.get(TARGET_URL, timeout=2)
        if response.status_code == 200:
            data = response.json()
            allow_power = data["actuation"]["allow_power"]
            relay_state = data["actuation"]["relay_state"]
            msg = data["actuation"]["instruction_message"]
            
            # --- DAY 11 UPDATED KEYS ---
            db_attendance = data["metrics"]["database_attendance_count"]
            camera_count = data["metrics"]["camera_live_count"]
            
            print(f"[Virtual ESP32] DB Logs: {db_attendance} | Cam Count: {camera_count} | Command: {relay_state}")
            print(f"               Message: '{msg}'")
            
            if allow_power:
                print(" 👉 [VIRTUAL HARDWARE] GPIO Pin 23: HIGH (Relay Closed - Power Active)\n")
            else:
                print(" ❌ [VIRTUAL HARDWARE] GPIO Pin 23: LOW  (Relay Open - Power CUT!)\n")
        else:
            print(f"[Error] Server responded with code: {response.status_code}")
    except KeyError as ke:
        print(f"[JSON Structure Error] Missing key name in actuator script: {ke}")
    except Exception as e:
        print(f"[Connection Error] Could not reach backend server: {e}")
        
    # Poll every 5 seconds
    time.sleep(5)