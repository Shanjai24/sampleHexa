import React, { useState } from 'react';
import { ShieldCheck, Lock, Mail, ArrowRight, CheckCircle2, UserCheck, Building2 } from 'lucide-react';
import { api } from '../services/api.js';

export default function LoginView({ onLogin }) {
  const [email, setEmail] = useState('superadmin@civicsense.gov.in');
  const [password, setPassword] = useState('admin123');

  const demoRoles = [
    { name: 'Super Admin', role: 'Overall Control', email: 'superadmin@civicsense.gov.in', password: 'admin123', view: 'super-admin' },
    { name: 'Water Board Admin', role: 'Water Supply Dept', email: 'water.admin@civicsense.gov.in', password: 'admin123', view: 'dept-dashboard', departmentId: 'Water Board' },
    { name: 'Electricity Admin', role: 'Electricity Dept', email: 'elec.admin@civicsense.gov.in', password: 'admin123', view: 'dept-dashboard', departmentId: 'Electricity Board' },
    { name: 'Sanitation Admin', role: 'Sanitation Dept', email: 'sanitation.admin@civicsense.gov.in', password: 'admin123', view: 'dept-dashboard', departmentId: 'Sanitation' },
    { name: 'Municipal Corp Admin', role: 'Municipal Corp Dept', email: 'corp.admin@civicsense.gov.in', password: 'admin123', view: 'dept-dashboard', departmentId: 'Municipal Corporation' },
    { name: 'Fire & Rescue Admin', role: 'Fire Emergency Dept', email: 'fire.admin@civicsense.gov.in', password: 'admin123', view: 'dept-dashboard', departmentId: 'Fire & Rescue' },
    { name: 'Police Dept Admin', role: 'Police Dept', email: 'police.admin@civicsense.gov.in', password: 'admin123', view: 'dept-dashboard', departmentId: 'Police' },
    { name: 'Healthcare Admin', role: 'Healthcare Dept', email: 'health.admin@civicsense.gov.in', password: 'admin123', view: 'dept-dashboard', departmentId: 'Healthcare' },
    { name: 'Transport Admin', role: 'Transport Dept', email: 'trans.admin@civicsense.gov.in', password: 'admin123', view: 'dept-dashboard', departmentId: 'Transport' },
    { name: 'Public Works Admin', role: 'Public Works Dept', email: 'pwd.admin@civicsense.gov.in', password: 'admin123', view: 'dept-dashboard', departmentId: 'Public Works' },
    { name: 'Field Worker', role: 'Zone 4 Worker', email: 'arun.kumar@civicsense.gov.in', password: 'officer123', view: 'officer' },
    { name: 'Citizen User', role: 'Public Portal', email: 'rahul.k@gmail.com', password: 'admin123', view: 'citizen-portal' }
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await api.login(email, password);
    if (res.success && res.data?.user) {
      const u = res.data.user;
      localStorage.setItem('civicsense_token', res.data.token);
      let view = 'super-admin';
      if (u.role === 'SUPER_ADMIN' || u.role === 'ADMIN' || u.role === 'EXECUTIVE') view = 'super-admin';
      else if (u.role === 'DEPT_ADMIN') view = 'dept-dashboard';
      else if (u.role === 'WORKER' || u.role === 'OFFICER') view = 'officer';
      else if (u.role === 'CITIZEN') view = 'citizen-portal';

      onLogin({
        name: u.name,
        role: u.role,
        email: u.email,
        department: u.department,
        departmentId: u.department,
        view
      });
    } else {
      const matched = demoRoles.find(r => r.email === email) || demoRoles[0];
      onLogin(matched);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 sm:p-6 lg:p-8 font-sans">
      <div className="w-full max-w-5xl bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row border border-slate-800">
        
        {/* Left Side: Brand & Hero */}
        <div className="md:w-5/12 bg-gradient-to-br from-blue-950 via-slate-900 to-indigo-950 p-8 lg:p-10 text-white flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 -translate-y-12 translate-x-12 w-64 h-64 bg-blue-600/10 rounded-full blur-3xl pointer-events-none"></div>
          
          <div>
            <div className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/30">
                <ShieldCheck className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white tracking-wide">CivicSense AI</h1>
                <p className="text-xs text-blue-400 font-semibold tracking-wider uppercase">Multi-Department Operations Hub</p>
              </div>
            </div>

            <div className="space-y-4 my-6">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/20 text-blue-300 border border-blue-500/30">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Department Admin & Worker Architecture
              </span>
              <h2 className="text-2xl font-extrabold text-white leading-tight">
                Super Admin control & dedicated Department Admin dashboards for every department.
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                Empowering Water Board, Electricity, Sanitation, Municipal Corp, Fire & Rescue, Police, Healthcare, Transport, and Public Works with real-time action tracking.
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
            <span>Official Portal • Govt of Tamil Nadu</span>
            <span className="font-mono">v5.0 ALL-DEPTS</span>
          </div>
        </div>

        {/* Right Side: Login Form & All Dept Personas */}
        <div className="md:w-7/12 p-8 lg:p-10 bg-white flex flex-col justify-between">
          <div>
            <div className="mb-6">
              <h3 className="text-xl font-bold text-slate-900">Sign in to Platform</h3>
              <p className="text-xs text-slate-500 mt-1">Select a department admin persona below or enter your login credentials.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Email / Employee ID</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      placeholder="superadmin@civicsense.gov.in"
                      className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      placeholder="••••••••"
                      className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs py-2.5 px-4 rounded-lg shadow-md shadow-blue-500/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <span>Login to Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>

          {/* Quick Persona Buttons for ALL Departments */}
          <div className="mt-6 pt-4 border-t border-slate-100">
            <div className="flex items-center justify-between mb-2">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Instant Persona Switcher (All Departments)</p>
              <span className="text-[10px] font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">1-Click Access</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-48 overflow-y-auto pr-1">
              {demoRoles.map((role, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setEmail(role.email);
                    setPassword(role.password);
                    onLogin(role);
                  }}
                  className="p-2 rounded-lg bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-300 text-left transition-all group cursor-pointer"
                >
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-800 group-hover:text-blue-700">
                    {role.departmentId ? (
                      <Building2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    ) : (
                      <UserCheck className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    )}
                    <span className="truncate">{role.name}</span>
                  </div>
                  <span className="text-[9px] text-slate-500 block truncate">{role.role}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
