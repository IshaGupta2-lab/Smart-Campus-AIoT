# Smart AIoT Campus Core Infrastructure 🏫⚡

An intelligent edge-to-cloud campus engineering project combining local Computer Vision tracking pipelines, relational database synchronization engines, and live micro-grid electrical relay automation control.

## 🚀 Architectural Pillars
* **Edge Processing Unit:** YOLOv8 real-time computer vision inference engine optimized with automated request pacing intervals to minimize local database locking.
* **Backend Pipeline Node:** FastAPI web engine utilizing SQLAlchemy schemas for data persistence and concurrent multi-pillar status validation.
* **Analytical Dashboard:** A high-fidelity dark-mode user interface engineered with React, Tailwind CSS, and Recharts visualization curves.

---

## 🛠️ Step-by-Step Launch Blueprint

To spin up the entire smart campus infrastructure for a live demonstration, execute the following commands in order across separate terminal tabs:

### 1. Initialize and Start the Backend API Engine
Navigate to your backend service module, ensure your virtual environment is engaged, and boot your API gateway:
```bash
cd backend
.\venv\Scripts\activate
uvicorn main:app --reload