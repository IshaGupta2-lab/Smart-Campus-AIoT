import React, { useState } from 'react';
import { LayoutDashboard, Users, Video, Zap, Activity } from 'lucide-react';

export default function App() {
  // Navigation State Control Hook
  const [activeTab, setActiveTab] = useState('Overview');

  // Sidebar Items Configurations Matrix
  const navigationItems = [
    { name: 'Overview', icon: LayoutDashboard },
    { name: 'Attendance Logs', icon: Users },
    { name: 'Crowd Traffic', icon: Video },
    { name: 'Energy Management', icon: Zap },
  ];

  return (
    <div className="flex h-screen bg-slate-900 text-slate-100 font-sans">
      
      {/* ==========================================
          VERTICAL NAVIGATION SIDEBAR COMPONENT
          ========================================== */}
      <aside className="w-64 bg-slate-950 border-r border-slate-800 flex flex-col justify-between">
        <div>
          {/* Dashboard Header Brand */}
          <div className="p-6 flex items-center gap-3 border-b border-slate-800">
            <Activity className="h-6 w-6 text-emerald-400 animate-pulse" />
            <h1 className="text-lg font-bold tracking-wider uppercase text-slate-200">
              AIoT Campus Core
            </h1>
          </div>

          {/* Nav Item Menu Triggers Loop */}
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
                      : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                  }`}
                >
                  <Icon className={`h-5 w-5 ${isActive ? 'text-emerald-400' : 'text-slate-400'}`} />
                  {item.name}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer Node Metadata */}
        <div className="p-4 border-t border-slate-800 text-xs text-slate-500 text-center font-mono">
          System Node: v1.0.0
        </div>
      </aside>

      {/* ==========================================
          MAIN MONITOR WORKSPACE CONTAINER
          ========================================== */}
      <main className="flex-1 flex flex-col overflow-y-auto">
        {/* Workspace Top Bar */}
        <header className="bg-slate-950/50 backdrop-blur border-b border-slate-800 px-8 py-4 flex justify-between items-center">
          <h2 className="text-xl font-semibold text-slate-200">{activeTab}</h2>
          <div className="flex items-center gap-2 text-xs bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-3 py-1.5 rounded-full font-mono">
            <span className="h-2 w-2 bg-emerald-400 rounded-full animate-ping"></span>
            CONNECTED TO API
          </div>
        </header>

        {/* Dynamic Inner Panel Body Layout */}
        <div className="p-8 max-w-7xl w-full mx-auto">
          {activeTab === 'Overview' && (
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-6">
              <h3 className="text-lg font-medium text-slate-300 mb-2">Campus Dashboard Center</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Welcome to your command hub. Toggle tabs on the sidebar layout menu panel to inspect 
                live attendance streams, real-time bounding box crowd counters, and high-frequency 
                time-series energy usage optimizations.
              </p>
            </div>
          )}

          {activeTab === 'Attendance Logs' && (
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-6">
              <h3 className="text-lg font-medium text-slate-300 mb-2">Relational Attendance Logs</h3>
              <p className="text-sm text-slate-400">Query status pipelines pulling directly from Supabase tables.</p>
            </div>
          )}

          {activeTab === 'Crowd Traffic' && (
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-6">
              <h3 className="text-lg font-medium text-slate-300 mb-2">Real-Time Computer Vision Analytics</h3>
              <p className="text-sm text-slate-400">Monitoring tracking matrices sent from YOLOv8 inference streaming.</p>
            </div>
          )}

          {activeTab === 'Energy Management' && (
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-6">
              <h3 className="text-lg font-medium text-slate-300 mb-2">AI Micro-Grid Power Control</h3>
              <p className="text-sm text-slate-400">Tracking hardware actuation relays and random forest ML loads.</p>
            </div>
          )}
        </div>
      </main>

    </div>
  );
}