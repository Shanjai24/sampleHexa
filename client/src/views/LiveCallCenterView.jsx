import React, { useState } from 'react';
import { 
  PhoneCall, Play, Pause, Volume2, VolumeX, Flame, Sparkles, CheckCircle2, 
  AlertTriangle, Radio, ShieldCheck, ArrowRight, Layers, FilePlus, UserCheck
} from 'lucide-react';
import PriorityBadge from '../components/PriorityBadge';
import StatusBadge from '../components/StatusBadge';

export default function LiveCallCenterView({ 
  queue, 
  onSelectCall, 
  onCreateComplaint, 
  onNavigate 
}) {
  const [selectedCall, setSelectedCall] = useState(queue[0]);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [showCreatedToast, setShowCreatedToast] = useState(false);

  const handleCreate = () => {
    onCreateComplaint(selectedCall);
    setShowCreatedToast(true);
    setTimeout(() => setShowCreatedToast(false), 3000);
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Top Banner & Stats */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
            <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider">Live Agent Operational Stream</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900">Live Citizen Calls</h1>
          <p className="text-xs text-slate-500">Real-time AI voice transcription, sentiment analysis & automated complaint generation</p>
        </div>

        {/* Counter Pills */}
        <div className="flex items-center gap-3">
          <div className="px-3.5 py-2 bg-blue-50 border border-blue-200 rounded-xl text-center">
            <span className="text-[10px] font-bold text-blue-600 uppercase block">Active Calls</span>
            <span className="text-lg font-extrabold text-blue-900">08</span>
          </div>
          <div className="px-3.5 py-2 bg-amber-50 border border-amber-200 rounded-xl text-center">
            <span className="text-[10px] font-bold text-amber-600 uppercase block">Waiting Queue</span>
            <span className="text-lg font-extrabold text-amber-900">14</span>
          </div>
          <div className="px-3.5 py-2 bg-red-50 border border-red-200 rounded-xl text-center emergency-pulse">
            <span className="text-[10px] font-bold text-red-600 uppercase block">Emergency</span>
            <span className="text-lg font-extrabold text-red-700">02</span>
          </div>
          <div className="px-3.5 py-2 bg-slate-100 border border-slate-200 rounded-xl text-center">
            <span className="text-[10px] font-bold text-slate-600 uppercase block">AI Analyzed</span>
            <span className="text-lg font-extrabold text-slate-800">126</span>
          </div>
        </div>
      </div>

      {/* Main Split Interface */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: Call Queue */}
        <div className="lg:col-span-5 space-y-3">
          <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider px-1">Incoming Call Queue</h3>

          <div className="space-y-2.5">
            {queue.map((call) => {
              const isSelected = selectedCall?.id === call.id;
              return (
                <div
                  key={call.id}
                  onClick={() => setSelectedCall(call)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-blue-50/80 border-blue-500 shadow-md ring-1 ring-blue-500/20'
                      : call.emergency
                      ? 'bg-red-50/50 border-red-300 hover:bg-red-50'
                      : 'bg-white border-slate-200 hover:border-slate-300 shadow-2xs'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-slate-900">{call.id}</span>
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-mono text-[10px] font-bold">
                        {call.language}
                      </span>
                    </div>
                    <PriorityBadge priority={call.priority} />
                  </div>

                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="font-semibold text-slate-700">{call.phone}</span>
                    <span className="font-mono text-slate-500">{call.duration}</span>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px]">
                    <div className="flex items-center gap-1.5 text-slate-600">
                      <Radio className="w-3.5 h-3.5 text-blue-600 animate-pulse" />
                      <span>{call.status}</span>
                    </div>
                    <div className="flex items-center gap-1 text-blue-700 font-semibold font-mono">
                      <Sparkles className="w-3 h-3" />
                      <span>{call.aiConfidence}% AI</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Side: Selected Call Inspector */}
        <div className="lg:col-span-7 space-y-5">
          {selectedCall && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-md overflow-hidden">
              <div className="p-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center">
                    <PhoneCall className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">LIVE CALL MONITOR ({selectedCall.id})</h3>
                    <p className="text-[11px] text-slate-400">Caller: {selectedCall.phone} • Language: {selectedCall.language}</p>
                  </div>
                </div>
              </div>

              {/* Audio Waveform */}
              <div className="p-4 bg-slate-950 text-white border-b border-slate-800">
                <div className="h-12 bg-slate-900 rounded-xl p-2 flex items-center justify-center gap-1">
                  {[40, 75, 30, 90, 50, 100, 60, 85, 45, 95, 35, 70, 55, 90, 40, 80, 60, 30, 85, 50, 95, 40, 70].map((h, i) => (
                    <div
                      key={i}
                      className={`w-1 rounded-full ${isPlaying ? 'bg-blue-500 animate-pulse' : 'bg-slate-700'}`}
                      style={{ height: isPlaying ? `${h}%` : '20%' }}
                    ></div>
                  ))}
                </div>
              </div>

              {/* Live AI Analysis */}
              <div className="p-5 space-y-4 bg-white">
                <div className="p-3 bg-white rounded-xl border border-slate-200 text-xs">
                  <p className="font-semibold text-slate-900 mb-1">Transcript:</p>
                  <p className="italic text-slate-700">{selectedCall.rawTranscript}</p>
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    onClick={handleCreate}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs py-2.5 px-4 rounded-xl shadow-md flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <FilePlus className="w-4 h-4" />
                    <span>Create Complaint</span>
                  </button>
                  <button
                    onClick={() => onNavigate('incidents')}
                    className="px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl border border-slate-200 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Layers className="w-4 h-4 text-slate-500" />
                    <span>View Similar</span>
                  </button>
                </div>

                {showCreatedToast && (
                  <div className="p-3 bg-emerald-600 text-white text-xs font-bold rounded-xl flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Complaint registered successfully!</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
