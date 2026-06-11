import time
import requests
import random

TARGET_URL = "http://127.0.0.1:8000/api/telemetry/electrical"
rooms = ["ROOM_101", "ROOM_102", "LAB_301"]

print("=========================================================")
print("  Starting High-Frequency Smart Meter Node Emulation...  ")
print("  Streaming continuous electrical packets at 1-sec intervals.")
print("=========================================================\n")

while True:
    for room in rooms:
        # Generate realistic oscillating AC voltage grid fluctuations around 230V
        mock_voltage = round(random.uniform(228.5, 232.5), 2)
        
        # Current load changes dynamically based on simulated appliances running
        mock_current = round(random.uniform(0.5, 12.8), 2)
        
        payload = {
            "room_id": room,
            "voltage": mock_voltage,
            "current_amps": mock_current
        }
        
        try:
            # Fire data packet
            response = requests.post(TARGET_URL, json=payload, timeout=0.5)
            print(f"[ESP32 -> Server] {room} Sent: {mock_voltage}V | {mock_current}A -> Response Code: {response.status_code}")
        except Exception as e:
            print(f"[Hardware Conn Error] Failed to stream to core backend: {e}")
            
    # Sleep exactly 1 second before firing the next time-series telemetry wave
    time.sleep(1)