import React, { useState, useEffect } from 'react';
import { 
  Building2, Users, FileText, CheckCircle2, Clock, AlertTriangle, Flame, 
  UserPlus, ShieldAlert, ArrowUpRight, Search, Filter, RefreshCw, Activity,
  ChevronDown, History, Check, UserCheck, MessageSquare
} from 'lucide-react';
import PriorityBadge from '../components/PriorityBadge';
import StatusBadge from '../components/StatusBadge';
import { api } from '../services/api.js';

export default function DepartmentDashboardView({ 
  currentUser, 
  onSelectComplaint,
  onNavigate 
}) {
  const [departments, setDepartments] = useState([]);
  const [selectedDeptId, setSelectedDeptId] = useState(currentUser?.departmentId || 'Water Board');
  const [deptData, setDeptData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('complaints'); // 'complaints' | 'workers' | 'logs'
  const [searchQuery, setSearchQuery] = useState('');

  // Assign Worker Modal State
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [selectedComplaintForAssign, setSelectedComplaintForAssign] = useState(null);
  const [selectedWorkerId, setSelectedWorkerId] = useState('');

  // Add Worker Modal State
  const [addWorkerModalOpen, setAddWorkerModalOpen] = useState(false);
  const [newWorkerForm, setNewWorkerForm] = useState({
    name: '',
    email: '',
    phone: '',
    designation: 'Field Inspector',
    zone: 'Zone 4'
  });

  // Load list of departments for department admin switcher
  useEffect(() => {
    async function loadDepts() {
      const res = await api.getDepartments();
      if (res.success && res.data?.length) {
        setDepartments(res.data);
      }
    }
    loadDepts();
  }, []);

  // Sync selected department with currentUser logged in
  useEffect(() => {
    const dept = currentUser?.departmentId || currentUser?.department;
    if (dept) {
      setSelectedDeptId(dept);
    }
  }, [currentUser?.departmentId, currentUser?.department]);

  // Fetch department specific dashboard data
  useEffect(() => {
    async function fetchDashboard() {
      setLoading(true);
      const target = selectedDeptId || currentUser?.department || 'Water Board';
      const res = await api.getDepartmentDashboard(target);
      if (res.success && res.data) {
        setDeptData(res.data);
      }
      setLoading(false);
    }
    fetchDashboard();
  }, [selectedDeptId, currentUser]);

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    if (!selectedComplaintForAssign || !selectedWorkerId) return;

    const res = await api.assignWorker(
      selectedComplaintForAssign.id, 
      selectedWorkerId, 
      currentUser?.name || 'Department Admin'
    );

    if (res.success) {
      setAssignModalOpen(false);
      // Refresh
      const refreshRes = await api.getDepartmentDashboard(selectedDeptId || 'Water Board');
      if (refreshRes.success && refreshRes.data) setDeptData(refreshRes.data);
    }
  };

  const handleAddWorkerSubmit = async (e) => {
    e.preventDefault();
    if (!newWorkerForm.name) return;

    const res = await api.createWorker({
      ...newWorkerForm,
      departmentId: deptData?.department?.id || selectedDeptId
    });

    if (res.success) {
      setAddWorkerModalOpen(false);
      setNewWorkerForm({ name: '', email: '', phone: '', designation: 'Field Inspector', zone: 'Zone 4' });
      // Refresh
      const refreshRes = await api.getDepartmentDashboard(selectedDeptId || 'Water Board');
      if (refreshRes.success && refreshRes.data) setDeptData(refreshRes.data);
    }
  };

  const handleStatusUpdate = async (complaintId, newStatus) => {
    const res = await api.updateComplaintStatus(
      complaintId, 
      newStatus, 
      `Status changed by ${deptData?.department?.adminName || 'Department Admin'}`, 
      currentUser?.name || 'Department Admin'
    );

    if (res.success) {
      const refreshRes = await api.getDepartmentDashboard(selectedDeptId || 'Water Board');
      if (refreshRes.success && refreshRes.data) setDeptData(refreshRes.data);
    }
  };

  const filteredComplaints = (deptData?.complaints || []).filter(c => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      c.id.toLowerCase().includes(q) ||
      c.citizen.toLowerCase().includes(q) ||
      c.location.toLowerCase().includes(q) ||
      c.category.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q)
    );
  });

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto font-sans">
      {/* Top Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white p-6 rounded-2xl shadow-xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="bg-blue-500/20 text-blue-300 border border-blue-500/30 text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">
              DEPARTMENT COMMAND CENTER
            </span>
            {deptData?.department && (
              <span className="text-xs text-slate-300 font-mono">
                {deptData.department.code} • SLA Target: {deptData.department.slaHours}h
              </span>
            )}
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white flex items-center gap-3">
            <Building2 className="w-7 h-7 text-blue-400" />
            <span>{deptData?.department?.name || 'Department'} Admin Dashboard</span>
          </h1>
          <p className="text-xs text-slate-300 mt-1">
            Admin in charge: <strong className="text-white">{deptData?.department?.adminName || 'Department Admin'}</strong> ({deptData?.department?.adminEmail})
          </p>
        </div>

        {/* Department Switcher */}
        <div className="flex items-center gap-3 bg-slate-800/80 p-2 rounded-xl border border-slate-700">
          <label className="text-xs font-semibold text-slate-300 shrink-0">Switch Dept:</label>
          <select
            value={selectedDeptId}
            onChange={(e) => setSelectedDeptId(e.target.value)}
            className="bg-slate-900 text-white text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-600 focus:outline-none focus:border-blue-500 cursor-pointer"
          >
            {departments.length > 0 ? (
              departments.map(d => (
                <option key={d.id} value={d.id}>{d.name} ({d.code})</option>
              ))
            ) : (
              <>
                <option value="Water Board">Water Board</option>
                <option value="Electricity Board">Electricity Board</option>
                <option value="Sanitation">Sanitation</option>
                <option value="Municipal Corporation">Municipal Corporation</option>
                <option value="Fire & Rescue">Fire & Rescue</option>
              </>
            )}
          </select>
        </div>
      </div>

      {/* KPI Stats Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-[11px] font-semibold uppercase">Total Complaints</span>
            <FileText className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900">{deptData?.kpi?.totalComplaints || 0}</div>
          <div className="text-[10px] text-slate-500 font-medium mt-1">Assigned to this department</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-amber-200 bg-amber-50/20 shadow-2xs">
          <div className="flex items-center justify-between text-amber-700 mb-1">
            <span className="text-[11px] font-bold uppercase">Pending / In Progress</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-bold text-amber-900">{deptData?.kpi?.pending || 0}</div>
          <div className="text-[10px] text-amber-700 font-semibold mt-1">Requires worker action</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-emerald-200 bg-emerald-50/20 shadow-2xs">
          <div className="flex items-center justify-between text-emerald-700 mb-1">
            <span className="text-[11px] font-bold uppercase">Resolved</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold text-emerald-900">{deptData?.kpi?.resolved || 0}</div>
          <div className="text-[10px] text-emerald-700 font-semibold mt-1">Successfully completed</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-red-200 bg-red-50/30 shadow-2xs">
          <div className="flex items-center justify-between text-red-700 mb-1">
            <span className="text-[11px] font-bold uppercase">SLA Breached</span>
            <AlertTriangle className="w-4 h-4 text-red-600" />
          </div>
          <div className="text-2xl font-bold text-red-700">{deptData?.kpi?.slaBreached || 0}</div>
          <div className="text-[10px] text-red-600 font-semibold mt-1">SLA deadline exceeded</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-blue-200 shadow-2xs">
          <div className="flex items-center justify-between text-blue-700 mb-1">
            <span className="text-[11px] font-bold uppercase">Dept Workers Staff</span>
            <Users className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-bold text-blue-900">{deptData?.kpi?.workerCount || 0}</div>
          <div className="text-[10px] text-blue-600 font-semibold mt-1">Active field personnel</div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="bg-white p-2 rounded-xl border border-slate-200 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('complaints')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'complaints'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Department Complaints ({deptData?.complaints?.length || 0})</span>
          </button>

          <button
            onClick={() => setActiveTab('workers')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'workers'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Field Workers & Staff ({deptData?.workers?.length || 0})</span>
          </button>

          <button
            onClick={() => setActiveTab('logs')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'logs'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <History className="w-4 h-4" />
            <span>Action Tracking Log ({deptData?.actionLogs?.length || 0})</span>
          </button>
        </div>

        {activeTab === 'workers' && (
          <button
            onClick={() => setAddWorkerModalOpen(true)}
            className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-sm flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>Add Field Worker</span>
          </button>
        )}
      </div>

      {/* TAB 1: COMPLAINTS TABLE */}
      {activeTab === 'complaints' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
          {/* Search bar inside complaints tab */}
          <div className="p-4 border-b border-slate-100 flex items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search ticket number, citizen, location, or description..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-xs pl-9 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-500"
              />
            </div>
            <span className="text-xs text-slate-500 font-semibold">
              Showing {filteredComplaints.length} tickets
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider text-[10px] font-bold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Ticket ID</th>
                  <th className="py-3 px-4">Citizen</th>
                  <th className="py-3 px-4">Category & Issue</th>
                  <th className="py-3 px-4">Location</th>
                  <th className="py-3 px-4">Priority</th>
                  <th className="py-3 px-4">Assigned Field Worker</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">SLA Deadline</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {filteredComplaints.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-blue-600">{c.id}</td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900">{c.citizen}</div>
                      <div className="text-[10px] text-slate-400">{c.phone}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-800">{c.category}</div>
                      <div className="text-[10px] text-slate-500 truncate max-w-xs">{c.description}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-800">{c.location}</div>
                      <div className="text-[10px] text-slate-400">{c.zone}</div>
                    </td>
                    <td className="py-3 px-4">
                      <PriorityBadge priority={c.priority} />
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1.5">
                        <UserCheck className="w-3.5 h-3.5 text-blue-600" />
                        <span className="font-semibold text-slate-900">{c.assignedWorker}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge status={c.status} />
                    </td>
                    <td className="py-3 px-4">
                      <span className={`font-mono text-[11px] font-bold ${
                        c.slaRemaining.includes('Breached') ? 'text-red-600' : 'text-slate-700'
                      }`}>
                        {c.slaRemaining}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => {
                            setSelectedComplaintForAssign(c);
                            setAssignModalOpen(true);
                          }}
                          className="px-2.5 py-1 bg-blue-50 text-blue-600 hover:bg-blue-100 font-bold rounded text-[11px] transition-colors cursor-pointer"
                        >
                          Assign Worker
                        </button>
                        {c.status !== 'Resolved' && (
                          <button
                            onClick={() => handleStatusUpdate(c.id, 'Resolved')}
                            className="px-2 py-1 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-bold rounded text-[11px] transition-colors cursor-pointer"
                          >
                            Mark Resolved
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: FIELD WORKERS STAFF MANAGEMENT */}
      {activeTab === 'workers' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {(deptData?.workers || []).map((w) => (
              <div key={w.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 font-bold text-sm flex items-center justify-center">
                      {w.name.charAt(0)}
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">{w.name}</h4>
                      <p className="text-xs text-slate-500 font-medium">{w.designation}</p>
                    </div>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    w.status === 'AVAILABLE' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                  }`}>
                    {w.status}
                  </span>
                </div>

                <div className="pt-2 border-t border-slate-100 text-xs text-slate-600 space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Email:</span>
                    <span className="font-semibold">{w.email}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Phone:</span>
                    <span className="font-semibold">{w.phone}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Zone Assignment:</span>
                    <span className="font-semibold">{w.zone}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Active Complaints:</span>
                    <span className="font-bold text-blue-600">{w.activeComplaintsCount} assigned</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Performance Score:</span>
                    <span className="font-bold text-emerald-600">{w.performanceScore}%</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: ACTION TRACKING LOG */}
      {activeTab === 'logs' && (
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Department Action Tracking & Audit Trail</h3>
            <p className="text-xs text-slate-500">Real-time log of actions performed by {deptData?.department?.name || 'Department'} Admin and field workers.</p>
          </div>

          <div className="space-y-3">
            {(deptData?.actionLogs || []).map((log) => (
              <div key={log.id} className="p-3.5 rounded-lg border border-slate-100 bg-slate-50/50 flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center shrink-0 mt-0.5">
                  <Activity className="w-4 h-4" />
                </div>
                <div className="flex-1 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">{log.action}</span>
                    <span className="text-[10px] text-slate-400 font-mono">{log.timestamp}</span>
                  </div>
                  <p className="text-slate-700 font-medium">{log.details}</p>
                  <div className="text-[10px] text-slate-400">
                    Actor: <span className="font-semibold text-slate-600">{log.actorName}</span> ({log.actorRole})
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODAL: ASSIGN WORKER */}
      {assignModalOpen && selectedComplaintForAssign && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-slate-900">Assign Field Worker to {selectedComplaintForAssign.id}</h3>
            <p className="text-xs text-slate-500">
              Assign a worker from {deptData?.department?.name} to inspect and resolve this complaint.
            </p>

            <form onSubmit={handleAssignSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Select Worker:</label>
                <select
                  value={selectedWorkerId}
                  onChange={(e) => setSelectedWorkerId(e.target.value)}
                  required
                  className="w-full p-2 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-500 text-xs font-semibold"
                >
                  <option value="">-- Choose Field Worker --</option>
                  {(deptData?.workers || []).map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name} ({w.designation} - {w.zone})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAssignModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-sm cursor-pointer"
                >
                  Confirm Assignment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD FIELD WORKER */}
      {addWorkerModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-slate-900">Add New Field Worker under {deptData?.department?.name} Admin</h3>

            <form onSubmit={handleAddWorkerSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Worker Name:</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Vijay K"
                  value={newWorkerForm.name}
                  onChange={(e) => setNewWorkerForm({ ...newWorkerForm, name: e.target.value })}
                  className="w-full p-2 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Designation:</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Field Inspector"
                  value={newWorkerForm.designation}
                  onChange={(e) => setNewWorkerForm({ ...newWorkerForm, designation: e.target.value })}
                  className="w-full p-2 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Zone:</label>
                <select
                  value={newWorkerForm.zone}
                  onChange={(e) => setNewWorkerForm({ ...newWorkerForm, zone: e.target.value })}
                  className="w-full p-2 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-500"
                >
                  <option value="Zone 1">Zone 1</option>
                  <option value="Zone 2">Zone 2</option>
                  <option value="Zone 3">Zone 3</option>
                  <option value="Zone 4">Zone 4</option>
                  <option value="Zone 5">Zone 5</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Phone Number:</label>
                <input
                  type="text"
                  placeholder="+91 98400 12345"
                  value={newWorkerForm.phone}
                  onChange={(e) => setNewWorkerForm({ ...newWorkerForm, phone: e.target.value })}
                  className="w-full p-2 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setAddWorkerModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg shadow-sm cursor-pointer"
                >
                  Save Worker
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
