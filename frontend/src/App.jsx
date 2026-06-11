import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { LayoutDashboard, Users, Video, Zap, Activity, ShieldAlert, Thermometer, Radio } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, AreaChart, Area } from 'recharts';

// Mock historical timeline array data for charts
const electricalHistoryData = [
  { time: '09:00', load: 12, predicted: 15, temp: 22 },
  { time: '10:00', load: 18, predicted: 19, temp: 24 },
  { time: '11:00', load: 28, predicted: 26, temp: 25 },
  { time: '12:00', load: 34, predicted: 32, temp: 26 },
  { time: '13:00', load: 15, predicted: 14, temp: 27 },
  { time: '14:00', load: 22, predicted: 25, temp: 26 },
  { time: '15:00', load: 31, predicted: 29, temp: 25 },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('Overview');
  
  // Real-time server telemetry tracking states
  const [roomData, setRoomData] = useState({
    room_id: "ROOM_101",
    metrics: { database_attendance_count: 0, camera_live_count: 0 },
    actuation: { relay_state: "OFF", allow_power: false, instruction_message: "Connecting..." }
  });
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [isApiConnected, setIsApiConnected] = useState(false);

  // ==========================================
  // Day 13 & 14: Unified Polling Loop for Telemetry & SQL Database
  // ==========================================
  useEffect(() => {
    const fetchTelemetry = async () => {
      try {
        // 1. Pull Real-Time AIoT Actuation Status
        const response = await axios.get('http://localhost:8000/api/room-status/ROOM_101');
        setRoomData(response.data);
        
        // 2. Pull Relational Attendance Log Rows
        const logsResponse = await axios.get('http://localhost:8000/api/attendance-records');
        setAttendanceRecords(logsResponse.data);
        
        setIsApiConnected(true);
      } catch (error) {
        console.error("FastAPI backend core node unreachable:", error);
        setIsApiConnected(false);
      }
    };

    // Run immediately on component mount, then pool every 3 seconds
    fetchTelemetry();
    const livePollingInterval = setInterval(fetchTelemetry, 3000);

    return () => clearInterval(livePollingInterval);
  }, []);

  const navigationItems = [
    { name: 'Overview', icon: LayoutDashboard },
    { name: 'Attendance Logs', icon: Users },
    { name: 'Crowd Traffic', icon: Video },
    { name: 'Energy Management', icon: Zap },
  ];

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 font-sans">
      
      {/* SIDEBAR NAVIGATION COMPONENT */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between">
        <div>
          <div className="p-6 flex items-center gap-3 border-b border-slate-800">
            <Activity className={`h-6 w-6 ${isApiConnected ? 'text-emerald-400 animate-pulse' : 'text-rose-500'}`} />
            <h1 className="text-md font-bold tracking-wider uppercase text-slate-200">AIoT Campus Core</h1>
          </div>

          <nav className="p-4 space-y-2">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.name;
              return (
                <button
                  key={item.name}
                  onClick={() => setActiveTab(item.name)}
                  className={`w-full flex items-center gap-4 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
                  }`}
                >
                  <Icon className={`h-5 w-5 ${isActive ? 'text-emerald-400' : 'text-slate-400'}`} />
                  {item.name}
                </button>
              );
            })}
          </nav>
        </div>
        <div className="p-4 border-t border-slate-800 text-xs text-slate-500 text-center font-mono">
          System Node: v1.1.0
        </div>
      </aside>

      {/* MAIN MONITOR WORKSPACE */}
      <main className="flex-1 flex flex-col overflow-y-auto">
        <header className="bg-slate-900/50 backdrop-blur border-b border-slate-800 px-8 py-4 flex justify-between items-center">
          <h2 className="text-xl font-semibold text-slate-200">{activeTab}</h2>
          <div className={`flex items-center gap-2 text-xs border px-3 py-1.5 rounded-full font-mono font-bold ${
            isApiConnected 
              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
              : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
          }`}>
            <span className={`h-2 w-2 rounded-full ${isApiConnected ? 'bg-emerald-400 animate-ping' : 'bg-rose-500'}`}></span>
            {isApiConnected ? 'LIVE ENGINE LINK ACTIVE' : 'API DISCONNECTED'}
          </div>
        </header>

        <div className="p-8 max-w-7xl w-full mx-auto space-y-6">
          
          {activeTab === 'Overview' && (
            <>
              {/* REAL-TIME METRIC TELEMETRY CARDS PANEL */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Card 1: Camera Crowd Monitoring Status */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-mono tracking-wide text-slate-400 uppercase">Vision Camera Count</p>
                    <h3 className="text-3xl font-black text-slate-100 mt-2 font-mono">
                      {roomData.metrics.camera_live_count} <span className="text-sm font-normal text-slate-400">Headcount</span>
                    </h3>
                  </div>
                  <div className="p-3 bg-blue-500/10 text-blue-400 rounded-lg border border-blue-500/20">
                    <Video className="h-6 w-6" />
                  </div>
                </div>

                {/* Card 2: Relational Database Attendance Tracking */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-mono tracking-wide text-slate-400 uppercase">DB Swiped Attendance</p>
                    <h3 className="text-3xl font-black text-slate-100 mt-2 font-mono">
                      {roomData.metrics.database_attendance_count} <span className="text-sm font-normal text-slate-400">Active</span>
                    </h3>
                  </div>
                  <div className="p-3 bg-purple-500/10 text-purple-400 rounded-lg border border-purple-500/20">
                    <Users className="h-6 w-6" />
                  </div>
                </div>

                {/* Card 3: Micro-Grid Relays Actuation Status */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-mono tracking-wide text-slate-400 uppercase">Smart Relay State</p>
                    <h3 className={`text-3xl font-black mt-2 font-mono ${roomData.actuation.allow_power ? 'text-emerald-400' : 'text-amber-500'}`}>
                      {roomData.actuation.relay_state}
                    </h3>
                  </div>
                  <div className={`p-3 rounded-lg border ${
                    roomData.actuation.allow_power 
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                      : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                  }`}>
                    <Zap className="h-6 w-6" />
                  </div>
                </div>
              </div>

              {/* AUTOMATION ENGINE INSTRUCTION BOX */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center gap-4">
                <Radio className={`h-5 w-5 text-emerald-400 ${roomData.actuation.allow_power && 'animate-pulse'}`} />
                <p className="text-sm font-mono text-slate-300">
                  <span className="text-slate-500 font-bold">Automation Kernel Response:</span> "{roomData.actuation.instruction_message}"
                </p>
              </div>

              {/* INTEGRATED DATA VISUALIZATION LINE CHART */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h3 className="text-lg font-bold text-slate-200">High-Frequency Electrical Load Profiling</h3>
                    <p className="text-xs text-slate-400 font-mono">Real-time load metrics compiled vs Random Forest model forecasting (kW)</p>
                  </div>
                  <span className="text-xs bg-slate-800 px-3 py-1 rounded border border-slate-700 font-mono text-slate-300">
                    Resolution: 60 min intervals
                  </span>
                </div>
                
                <div className="h-80 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={electricalHistoryData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="time" stroke="#64748b" style={{ fontSize: 12, fontFamily: 'monospace' }} />
                      <YAxis stroke="#64748b" style={{ fontSize: 12, fontFamily: 'monospace' }} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: 8 }}
                        labelStyle={{ color: '#94a3b8', fontFamily: 'monospace' }}
                      />
                      <Legend wrapperStyle={{ fontSize: 12, paddingTop: 10 }} />
                      <Line type="monotone" dataKey="load" name="Actual Power Load" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 8 }} />
                      <Line type="monotone" dataKey="predicted" name="AI Predicted Forecasting" stroke="#3b82f6" strokeWidth={2} strokeDasharray="5 5" dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </>
          )}

          {/* ==========================================
          Interactive Relational Database Registry
          ========================================== */}
          {activeTab === 'Attendance Logs' && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-lg font-bold text-slate-200">Relational Database Registry</h3>
                  <p className="text-xs text-slate-400 font-mono">Real-time attendance records syncing directly from SQLite / SQLAlchemy tables</p>
                </div>
                <span className="text-xs bg-emerald-500/10 text-emerald-400 px-3 py-1 rounded border border-emerald-500/20 font-mono">
                  Total Records: {attendanceRecords.length}
                </span>
              </div>

              {attendanceRecords.length === 0 ? (
                <div className="text-center py-12 border border-dashed border-slate-800 rounded-xl bg-slate-950/40">
                  <Users className="h-8 w-8 text-slate-600 mx-auto mb-3" />
                  <p className="text-sm text-slate-400 font-mono">No logged entries found in core database.</p>
                  <p className="text-xs text-slate-600 font-mono mt-1">Submit records to /api/attendance-log to populate grid.</p>
                </div>
              ) : (
                <div className="overflow-x-auto rounded-lg border border-slate-800">
                  <table className="w-full text-left border-collapse font-mono text-sm">
                    <thead>
                      <tr className="bg-slate-950 text-slate-400 border-b border-slate-800 text-xs font-bold uppercase tracking-wider">
                        <th className="p-4">Timestamp</th>
                        <th className="p-4">Student ID</th>
                        <th className="p-4">Student Name</th>
                        <th className="p-4">Subject ID</th>
                        <th className="p-4 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 bg-slate-900/40">
                      {attendanceRecords.map((record) => (
                        <tr key={record.id} className="hover:bg-slate-800/30 transition-colors">
                          <td className="p-4 text-slate-300 whitespace-nowrap">{record.timestamp}</td>
                          <td className="p-4 text-emerald-400 font-bold font-mono">#{record.student_id}</td>
                          <td className="p-4 text-slate-200 font-medium">{record.student_name}</td>
                          <td className="p-4 text-blue-400">SUB-{record.subject_id}</td>
                          <td className="p-4 text-center">
                            <span className={`px-2.5 py-1 rounded-full text-xs font-bold tracking-wide ${
                              record.status === 'Present' 
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                                : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                            }`}>
                              {record.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ==========================================
          Real-Time Computer Vision Analytics
          ========================================== */}
          {activeTab === 'Crowd Traffic' && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
              <div>
                <h3 className="text-lg font-bold text-slate-200">Real-Time Computer Vision Analytics</h3>
                <p className="text-xs text-slate-400 font-mono">Inference analytics metrics mapped directly from the live YOLOv8 node webcam streams</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-6 flex flex-col justify-center items-center h-48 text-center">
                  <Thermometer className="h-10 w-10 text-orange-400 mb-2" />
                  <h4 className="text-sm font-bold text-slate-300">Room Activity Index</h4>
                  <p className="text-2xl font-black font-mono text-slate-100 mt-2">
                    {roomData.metrics.camera_live_count > 0 ? "HIGH PROFILE OCCUPIED" : "VACANT"}
                  </p>
                </div>
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={electricalHistoryData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="time" stroke="#64748b" hide />
                      <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155' }} />
                      <Area type="monotone" dataKey="temp" name="Ambient Thermal Index" stroke="#f97316" fill="#f97316" fillOpacity={0.1} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

          {/* ==========================================
          Upgraded AI Micro-Grid Power Control Dashboard
          ========================================== */}
          {activeTab === 'Energy Management' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Dynamic Hardware Relay Control Card */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-sm font-mono tracking-wide text-slate-400 uppercase">Hardware Power Relay</h4>
                    <span className={`h-2.5 w-2.5 rounded-full ${roomData.actuation.allow_power ? 'bg-emerald-400 animate-pulse' : 'bg-amber-500'}`}></span>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className={`text-4xl font-black font-mono ${roomData.actuation.allow_power ? 'text-emerald-400' : 'text-amber-400'}`}>
                      {roomData.actuation.relay_state}
                    </span>
                    <span className="text-xs text-slate-500 font-mono">
                      ({roomData.actuation.allow_power ? "Grid Authorized" : "Isolated Mode"})
                    </span>
                  </div>
                  <div className="mt-4 pt-4 border-t border-slate-800 text-xs text-slate-400 font-mono">
                    <span className="text-slate-500 font-bold">Actuator Bus:</span> {roomData.actuation.instruction_message}
                  </div>
                </div>

                {/* ML Intelligence Optimizer Unit */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-sm font-mono tracking-wide text-slate-400 uppercase">ML Load Analyzer Status</h4>
                    <Zap className="h-5 w-5 text-blue-400" />
                  </div>
                  <div className="text-2xl font-bold font-mono text-slate-200">
                    {roomData.metrics.camera_live_count > 0 ? "31.25 kW" : "0.00 kW"}
                  </div>
                  <p className="text-xs text-slate-400 font-mono mt-1">
                    {roomData.metrics.camera_live_count > 0 
                      ? "⚡ Warning: Random Forest predicts peak loads. HVAC cooling sets pre-initialized." 
                      : "🍃 Space vacant. Automated system throttling to ECO Standby Mode."
                    }
                  </p>
                  <div className="mt-4 pt-3 flex gap-2">
                    <span className="text-[10px] font-bold bg-slate-950 px-2.5 py-1 rounded border border-slate-800 font-mono text-slate-400">
                      Model: RF-Regressor-v1
                    </span>
                    <span className="text-[10px] font-bold bg-slate-950 px-2.5 py-1 rounded border border-slate-800 font-mono text-slate-400">
                      Features: [Day, Hour, Count]
                    </span>
                  </div>
                </div>
              </div>

              {/* HISTORICAL TRACKING TIMELINE AREA */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                <div>
                  <h3 className="text-md font-bold text-slate-200 mb-1">Micro-Grid Demand Load Curve</h3>
                  <p className="text-xs text-slate-400 font-mono mb-4">High-fidelity power distribution stream mapped across recent operating clusters</p>
                </div>
                <div className="h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={electricalHistoryData}>
                      <defs>
                        <linearGradient id="powerColor" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="time" stroke="#475569" style={{ fontSize: 11, fontFamily: 'monospace' }} />
                      <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155' }} />
                      <Area type="monotone" dataKey="load" name="Demand Load (kW)" stroke="#3b82f6" fillOpacity={1} fill="url(#powerColor)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}