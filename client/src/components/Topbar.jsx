import React, { useState, useEffect } from 'react';
import { Search, Bell, AlertTriangle, Calendar, UserCheck, Shield, ChevronDown, Building2 } from 'lucide-react';

export default function Topbar({ 
  searchQuery, 
  setSearchQuery, 
  setCurrentView, 
  emergencyCount, 
  currentUser, 
  setCurrentUser,
  onTriggerEmergencyModal 
}) {
  const [time, setTime] = useState(new Date());
  const [showRoleMenu, setShowRoleMenu] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const roles = [
    { name: 'Super Admin', role: 'Overall Organization Control', email: 'superadmin@civicsense.gov.in', view: 'super-admin' },
    { name: 'Water Board Admin', role: 'Water Supply Department', email: 'water.admin@civicsense.gov.in', departmentId: 'Water Board', view: 'dept-dashboard' },
    { name: 'Electricity Board Admin', role: 'Electricity Department', email: 'elec.admin@civicsense.gov.in', departmentId: 'Electricity Board', view: 'dept-dashboard' },
    { name: 'Sanitation Dept Admin', role: 'Sanitation Department', email: 'sanitation.admin@civicsense.gov.in', departmentId: 'Sanitation', view: 'dept-dashboard' },
    { name: 'Municipal Corp Admin', role: 'Municipal Corporation', email: 'corp.admin@civicsense.gov.in', departmentId: 'Municipal Corporation', view: 'dept-dashboard' },
    { name: 'Fire & Rescue Admin', role: 'Fire Emergency Dept', email: 'fire.admin@civicsense.gov.in', departmentId: 'Fire & Rescue', view: 'dept-dashboard' },
    { name: 'Police Dept Admin', role: 'Police Department', email: 'police.admin@civicsense.gov.in', departmentId: 'Police', view: 'dept-dashboard' },
    { name: 'Healthcare Admin', role: 'Healthcare Department', email: 'health.admin@civicsense.gov.in', departmentId: 'Healthcare', view: 'dept-dashboard' },
    { name: 'Transport Admin', role: 'Transport Department', email: 'trans.admin@civicsense.gov.in', departmentId: 'Transport', view: 'dept-dashboard' },
    { name: 'Public Works Admin', role: 'Public Works (PWD)', email: 'pwd.admin@civicsense.gov.in', departmentId: 'Public Works', view: 'dept-dashboard' },
    { name: 'Arun Kumar', role: 'Water Board Field Officer (Zone 4)', email: 'arun.kumar@civicsense.gov.in', view: 'officer' },
    { name: 'Call Center Agent', role: 'Helpline Agent #42', email: 'agent@civicsense.gov.in', view: 'live-calls' },
    { name: 'Citizen User', role: 'Citizen Portal', email: 'rahul.k@gmail.com', view: 'citizen-portal' }
  ];

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between sticky top-0 z-20 shadow-xs font-sans">
      {/* Search Input */}
      <div className="flex items-center gap-3 w-96">
        <div className="relative w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search complaint ID, citizen, location..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
          />
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-4">
        {/* Emergency Alert Indicator */}
        <button
          onClick={onTriggerEmergencyModal}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-semibold hover:bg-red-100 transition-colors shadow-2xs group cursor-pointer"
        >
          <span className="w-2 h-2 rounded-full bg-red-600 animate-ping"></span>
          <AlertTriangle className="w-4 h-4 text-red-600 group-hover:scale-110 transition-transform" />
          <span>Emergency Alert ({emergencyCount})</span>
        </button>

        {/* Date / Time */}
        <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100/70 border border-slate-200 text-slate-600 text-xs font-medium">
          <Calendar className="w-3.5 h-3.5 text-slate-500" />
          <span>{time.toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' })}</span>
          <span className="text-slate-300">|</span>
          <span className="font-mono text-slate-800">{time.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
        </div>

        {/* Notifications Icon */}
        <button
          onClick={() => setCurrentView('notifications')}
          className="relative p-2 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          title="Notifications"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-blue-600"></span>
        </button>

        {/* Role Switcher Menu */}
        <div className="relative">
          <button
            onClick={() => setShowRoleMenu(!showRoleMenu)}
            className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 border border-blue-200 font-bold text-xs flex items-center justify-center">
              <Shield className="w-3.5 h-3.5 text-blue-600" />
            </div>
            <div className="text-left hidden sm:block">
              <div className="text-xs font-bold text-slate-800 leading-tight truncate max-w-[140px]">
                {currentUser ? currentUser.name : 'Super Administrator'}
              </div>
              <div className="text-[10px] text-blue-600 font-semibold truncate max-w-[140px]">
                {currentUser?.department || currentUser?.role || 'Org Admin'}
              </div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {showRoleMenu && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-2xl border border-slate-200 py-2 z-50 max-h-[85vh] overflow-y-auto">
              <div className="px-3 py-2 border-b border-slate-100 flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Switch Role / Persona</span>
                <span className="text-[10px] font-semibold bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded">All Depts</span>
              </div>

              {roles.map((r, idx) => {
                const isSelected = currentUser?.email === r.email || currentUser?.name === r.name;
                const isDept = r.view === 'dept-dashboard';

                return (
                  <button
                    key={idx}
                    onClick={() => {
                      setCurrentUser(r);
                      setCurrentView(r.view);
                      setShowRoleMenu(false);
                    }}
                    className={`w-full px-3 py-2 text-left hover:bg-slate-50 flex items-start gap-2.5 transition-colors cursor-pointer ${
                      isSelected ? 'bg-blue-50/80 border-l-4 border-blue-600' : ''
                    }`}
                  >
                    {isDept ? (
                      <Building2 className={`w-4 h-4 mt-0.5 shrink-0 ${isSelected ? 'text-blue-600' : 'text-slate-400'}`} />
                    ) : (
                      <UserCheck className={`w-4 h-4 mt-0.5 shrink-0 ${isSelected ? 'text-blue-600' : 'text-slate-400'}`} />
                    )}
                    <div className="truncate">
                      <p className="text-xs font-bold text-slate-800 truncate">{r.name}</p>
                      <p className="text-[10px] text-slate-500 truncate">{r.role}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
