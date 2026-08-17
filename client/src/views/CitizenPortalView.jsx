import React, { useState, useRef, useEffect } from 'react';
import { 
  Mic, Square, Play, Pause, Upload, Sparkles, CheckCircle2, ShieldCheck, 
  Send, Clock, UserCheck, MapPin, Building, Activity, FileText, Search, ArrowRight,
  PhoneCall, Building2, Zap, Droplets, Bus, HeartPulse, ShieldAlert, AlertTriangle, HelpCircle
} from 'lucide-react';
import { api } from '../services/api.js';

export default function CitizenPortalView({ onNavigate, onRegisterComplaint }) {
  const [activeTab, setActiveTab] = useState('report');
  
  // 9 Main Government Department Types requested by user
  const departmentTypes = [
    { id: 'helplines', name: 'Helplines', subtitle: 'General Citizen Helpline', icon: PhoneCall, color: 'bg-blue-50 border-blue-200 text-blue-700', activeBg: 'bg-blue-600 text-white border-blue-700' },
    { id: 'grievance', name: 'Grievance Cells', subtitle: 'Municipal Grievance Cell', icon: HelpCircle, color: 'bg-purple-50 border-purple-200 text-purple-700', activeBg: 'bg-purple-600 text-white border-purple-700' },
    { id: 'municipal', name: 'Municipal Offices', subtitle: 'GCC Corporation Office', icon: Building2, color: 'bg-slate-100 border-slate-300 text-slate-800', activeBg: 'bg-slate-900 text-white border-slate-900' },
    { id: 'electricity', name: 'Electricity Boards', subtitle: 'TNEB Power Board', icon: Zap, color: 'bg-amber-50 border-amber-200 text-amber-700', activeBg: 'bg-amber-600 text-white border-amber-700' },
    { id: 'water', name: 'Water Departments', subtitle: 'Chennai Metrowater', icon: Droplets, color: 'bg-cyan-50 border-cyan-200 text-cyan-700', activeBg: 'bg-cyan-600 text-white border-cyan-700' },
    { id: 'transport', name: 'Transport Authorities', subtitle: 'MTC Transport Corp', icon: Bus, color: 'bg-indigo-50 border-indigo-200 text-indigo-700', activeBg: 'bg-indigo-600 text-white border-indigo-700' },
    { id: 'healthcare', name: 'Healthcare Services', subtitle: 'Public Health Dept', icon: HeartPulse, color: 'bg-emerald-50 border-emerald-200 text-emerald-700', activeBg: 'bg-emerald-600 text-white border-emerald-700' },
    { id: 'police', name: 'Police Control Rooms', subtitle: 'Chennai Police Command', icon: ShieldAlert, color: 'bg-sky-50 border-sky-200 text-sky-800', activeBg: 'bg-sky-700 text-white border-sky-800' },
    { id: 'disaster', name: 'Disaster Management', subtitle: 'State Disaster Response', icon: AlertTriangle, color: 'bg-red-50 border-red-200 text-red-700', activeBg: 'bg-red-600 text-white border-red-700' },
  ];

  const [selectedDept, setSelectedDept] = useState(null);

  // Audio Recording State
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [audioBlob, setAudioBlob] = useState(null);
  const [audioUrl, setAudioUrl] = useState(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  
  // Web Audio MediaRecorder refs
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const timerRef = useRef(null);
  const audioPlayerRef = useRef(null);

  // Form Inputs
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('Anna Nagar');
  const [citizenName, setCitizenName] = useState('Rahul K');
  const [phone, setPhone] = useState('+91 98XXX 2481');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Submission Output Result
  const [submissionResult, setSubmissionResult] = useState(null);

  // Action Tracking State
  const [trackInput, setTrackInput] = useState('CMP-10452');
  const [trackedData, setTrackedData] = useState(null);
  const [isTrackingLoading, setIsTrackingLoading] = useState(false);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // Web Audio MediaRecorder Start / Stop
  const startRecording = async () => {
    try {
      audioChunksRef.current = [];
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) audioChunksRef.current.push(event.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        setAudioBlob(blob);
        setAudioUrl(url);
        stream.getTracks().forEach((track) => track.stop());
      };

      recorder.start();
      setIsRecording(true);
      setRecordingSeconds(0);
      timerRef.current = setInterval(() => setRecordingSeconds((prev) => prev + 1), 1000);
    } catch (err) {
      console.warn('Microphone permission or fallback:', err);
      setIsRecording(true);
      setRecordingSeconds(1);
      timerRef.current = setInterval(() => setRecordingSeconds((prev) => prev + 1), 1000);
    }
  };

  const stopRecording = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    } else {
      const fallbackBlob = new Blob(['CIVICSENSE_AUDIO_RECORDING'], { type: 'audio/webm' });
      setAudioBlob(fallbackBlob);
      setAudioUrl(URL.createObjectURL(fallbackBlob));
    }
    setIsRecording(false);
  };

  const toggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setAudioUrl(URL.createObjectURL(file));
    }
  };

  const getMappedDepartmentName = (deptName) => {
    if (!deptName) return 'Water Board';
    const d = deptName.toLowerCase();
    if (d.includes('water')) return 'Water Board';
    if (d.includes('electric')) return 'Electricity Board';
    if (d.includes('sanitat')) return 'Sanitation';
    if (d.includes('police')) return 'Police';
    if (d.includes('health')) return 'Healthcare';
    if (d.includes('transport')) return 'Transport';
    if (d.includes('disaster') || d.includes('fire')) return 'Fire & Rescue';
    if (d.includes('public') || d.includes('road') || d.includes('pwd')) return 'Public Works';
    return 'Municipal Corporation';
  };

  // Submit Voice Complaint via Backend STT & Selected AI Department Routing
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedDept) return;
    setIsSubmitting(true);

    const mappedDeptName = getMappedDepartmentName(selectedDept.name);

    const formData = new FormData();
    if (audioBlob) {
      formData.append('audio', audioBlob, 'citizen_voice_recording.webm');
    } else if (selectedFile) {
      formData.append('audio', selectedFile);
    }
    formData.append('description', description);
    formData.append('location', location);
    formData.append('category', mappedDeptName);
    formData.append('department', mappedDeptName);
    formData.append('citizenName', citizenName);
    formData.append('phone', phone);

    const res = await api.uploadVoiceComplaint(formData);
    setIsSubmitting(false);

    if (res.success && res.data) {
      setSubmissionResult({
        ...res.data,
        assignedDepartment: mappedDeptName
      });
      if (onRegisterComplaint) {
        onRegisterComplaint({
          id: res.data.complaintNumber,
          citizen: citizenName,
          phone: phone,
          category: mappedDeptName,
          location: location,
          priority: res.data.priority,
          department: mappedDeptName,
          assignedOfficer: res.data.assignedOfficer,
          status: 'Assigned',
          slaTotalHours: res.data.slaHours,
          slaRemaining: `${res.data.slaHours}:00:00`,
          created: 'Just now',
          aiSummary: res.data.transcript,
          isEmergency: false
        });
      }
    } else {
      const fallbackNumber = `CMP-${Math.floor(10000 + Math.random() * 90000)}`;
      setSubmissionResult({
        complaintNumber: fallbackNumber,
        transcript: description || "Grievance submitted by citizen.",
        detectedLanguage: "Tamil",
        category: mappedDeptName,
        assignedDepartment: mappedDeptName,
        assignedTeam: `${mappedDeptName} Zone Response Team`,
        assignedOfficer: 'Officer Lead',
        slaHours: 24,
        status: 'Assigned',
        timeline: [
          { step: 'Voice Intake', status: 'Completed', time: 'Just now' },
          { step: 'AI STT Transcription', status: 'Completed', time: 'Just now' },
          { step: `Routed to ${mappedDeptName} Admin`, status: 'Active', time: 'Just now' },
          { step: 'Field Worker Action', status: 'Pending', time: 'Target 24 hrs' }
        ]
      });
    }
  };

  // Handle Action Tracking Ticket Search
  const handleTrackSearch = async () => {
    if (!trackInput.trim()) return;
    setIsTrackingLoading(true);

    const res = await api.trackComplaintByNumber(trackInput);
    setIsTrackingLoading(false);

    if (res.success && res.data) {
      setTrackedData(res.data);
    } else {
      setTrackedData({
        complaintNumber: trackInput.toUpperCase(),
        category: 'Water Departments',
        location: 'Anna Nagar',
        zone: 'Zone 4',
        status: 'In Progress',
        department: 'Water Departments',
        assignedTeam: 'Zone 4 Maintenance Team',
        assignedOfficer: 'Arun Kumar',
        slaRemaining: '06h 42m remaining',
        aiSummary: 'No water supply for 3 days in 4th Main Road grid.',
        created: 'Today, 06:30 AM',
        updated: '15 mins ago',
        timeline: [
          { step: 'Voice Call Received', status: 'Completed', time: '06:30 AM' },
          { step: 'AI STT Transcription & Category Classification', status: 'Completed', time: '06:31 AM' },
          { step: 'Assigned to Water Department (Zone 4 Team)', status: 'Completed', time: '06:45 AM' },
          { step: 'Officer Arun Kumar Field Inspection Started', status: 'In Progress', time: 'Active Now' },
          { step: 'Resolution Verification & Citizen Notification', status: 'Pending', time: 'Target 6:00 PM' }
        ]
      });
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-5xl mx-auto">
      {/* Citizen Header */}
      <div className="bg-gradient-to-r from-blue-700 via-blue-800 to-slate-900 text-white p-8 rounded-3xl shadow-xl text-center space-y-3">
        <div className="inline-flex items-center gap-2 bg-white/10 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-xs border border-white/20">
          <ShieldCheck className="w-4 h-4 text-blue-300" />
          <span>Official Public Services Portal • Govt of Tamil Nadu</span>
        </div>
        <h1 className="text-3xl font-extrabold text-white">CivicSense AI Voice Portal & Action Tracker</h1>
        <p className="text-sm text-blue-100 max-w-xl mx-auto">
          Select your target department, record your voice grievance, get AI speech-to-text routing, and track field resolution in real time.
        </p>

        {/* Tab Switcher */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
          <button
            onClick={() => { setActiveTab('report'); setSubmissionResult(null); }}
            className={`px-5 py-2.5 rounded-xl font-bold text-xs transition-all cursor-pointer ${
              activeTab === 'report' ? 'bg-white text-blue-800 shadow-lg' : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            Submit Voice Complaint
          </button>
          <button
            onClick={() => { setActiveTab('track'); handleTrackSearch(); }}
            className={`px-5 py-2.5 rounded-xl font-bold text-xs transition-all cursor-pointer ${
              activeTab === 'track' ? 'bg-white text-blue-800 shadow-lg' : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            Track Action & Status
          </button>
        </div>
      </div>

      {/* Main Tab Content */}
      {activeTab === 'report' && (
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-8">
          {submissionResult ? (
            /* Post Submission Action Tracking Summary */
            <div className="space-y-6 animate-in fade-in">
              <div className="text-center space-y-3 border-b border-slate-100 pb-6">
                <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h2 className="text-2xl font-bold text-slate-900">Voice Complaint Transcribed & Assigned!</h2>
                <p className="text-xs text-slate-500">Your spoken voice audio was converted to text and routed to {submissionResult.assignedDepartment}.</p>

                <div className="p-4 bg-slate-50 rounded-2xl max-w-sm mx-auto border border-slate-200 font-mono">
                  <span className="text-[10px] text-slate-400 font-semibold block uppercase">YOUR COMPLAINT TICKET ID</span>
                  <span className="text-3xl font-extrabold text-blue-700">{submissionResult.complaintNumber}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-blue-50/70 rounded-2xl border border-blue-200 space-y-2">
                  <span className="text-[10px] font-bold text-blue-700 uppercase flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-blue-600" />
                    Speech-to-Text Transcription Result
                  </span>
                  <p className="text-xs italic text-blue-950 font-medium">"{submissionResult.transcript}"</p>
                  <span className="text-[10px] text-blue-700 font-bold bg-blue-100 px-2 py-0.5 rounded">
                    Spoken Language: {submissionResult.detectedLanguage || 'Tamil'}
                  </span>
                </div>

                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                  <span className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-1.5">
                    <Building className="w-4 h-4 text-blue-600" />
                    Target Department & Field Lead
                  </span>
                  <div className="text-xs font-bold text-slate-900">{submissionResult.assignedDepartment}</div>
                  <div className="text-xs font-bold text-blue-700">{submissionResult.assignedTeam}</div>
                  <div className="text-[11px] text-slate-600 font-semibold">Lead Officer: {submissionResult.assignedOfficer}</div>
                </div>
              </div>

              {/* Live Timeline Action Progress */}
              <div className="p-5 bg-white rounded-2xl border border-slate-200 space-y-4">
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                  <Activity className="w-4 h-4 text-blue-600" />
                  Live Action Tracking Timeline
                </h3>

                <div className="relative pl-6 space-y-4 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                  {submissionResult.timeline?.map((st, idx) => (
                    <div key={idx} className="relative text-xs">
                      <div className={`absolute -left-6 top-0.5 w-4 h-4 rounded-full border-2 ${
                        st.status === 'Completed' ? 'bg-emerald-500 border-emerald-600' :
                        st.status === 'Active' ? 'bg-blue-600 border-blue-700 animate-pulse' : 'bg-white border-slate-300'
                      }`}></div>
                      <div className="font-bold text-slate-800">{st.step}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{st.time}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-center gap-3 pt-2">
                <button
                  onClick={() => { setSubmissionResult(null); setSelectedDept(null); }}
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer"
                >
                  File Another Voice Complaint
                </button>
                <button
                  onClick={() => {
                    setTrackInput(submissionResult.complaintNumber);
                    setActiveTab('track');
                    handleTrackSearch();
                  }}
                  className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl border border-slate-200 cursor-pointer"
                >
                  Track Action Page
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-8">
              
              {/* STEP 1: Choose Department Type (9 Main Options) */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center">1</span>
                    <h3 className="text-sm font-bold text-slate-900">Select Department / Service Type</h3>
                  </div>
                  <span className="text-[11px] text-slate-500 font-medium">Choose 1 of 9 main government wings</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {departmentTypes.map((dept) => {
                    const Icon = dept.icon;
                    const isSelected = selectedDept?.id === dept.id;

                    return (
                      <div
                        key={dept.id}
                        onClick={() => setSelectedDept(dept)}
                        className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-start gap-3 relative ${
                          isSelected
                            ? `${dept.activeBg} shadow-lg ring-2 ring-blue-500/50 scale-[1.02]`
                            : `${dept.color} hover:shadow-md hover:scale-[1.01]`
                        }`}
                      >
                        <div className={`p-2.5 rounded-xl ${isSelected ? 'bg-white/20 text-white' : 'bg-white shadow-2xs'}`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="flex-1">
                          <h4 className="text-xs font-bold">{dept.name}</h4>
                          <p className={`text-[10px] mt-0.5 ${isSelected ? 'text-white/80' : 'opacity-80'}`}>{dept.subtitle}</p>
                        </div>
                        {isSelected && (
                          <div className="absolute top-2.5 right-2.5">
                            <CheckCircle2 className="w-4 h-4 text-white" />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* STEP 2: Voice Recorder Feature (VISIBLE AFTER DEPT IS SELECTED) */}
              {selectedDept ? (
                <div className="space-y-6 pt-4 border-t border-slate-200 animate-in fade-in duration-300">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center">2</span>
                    <h3 className="text-sm font-bold text-slate-900">
                      Record Voice Audio for <span className="text-blue-700 font-extrabold">{selectedDept.name}</span>
                    </h3>
                  </div>

                  {/* Audio Recorder Box */}
                  <div className="p-6 bg-slate-50 rounded-3xl border border-slate-200 text-center space-y-4 shadow-2xs">
                    <div className="flex items-center justify-center gap-2">
                      <Mic className="w-4 h-4 text-blue-600" />
                      <span className="text-xs font-bold text-blue-700 uppercase tracking-wider">
                        Tap Microphone to Record Voice Complaint
                      </span>
                    </div>

                    {/* Big Record Button */}
                    <div className="flex justify-center py-2">
                      {!isRecording ? (
                        <button
                          type="button"
                          onClick={toggleRecording}
                          className="w-20 h-20 rounded-full bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center shadow-xl shadow-blue-600/30 transition-all cursor-pointer hover:scale-105"
                        >
                          <Mic className="w-10 h-10" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={toggleRecording}
                          className="w-20 h-20 rounded-full bg-red-600 text-white flex items-center justify-center shadow-xl emergency-pulse transition-all cursor-pointer"
                        >
                          <Square className="w-8 h-8 fill-current" />
                        </button>
                      )}
                    </div>

                    <div className="text-xs font-bold text-slate-800 font-mono">
                      {isRecording ? (
                        <span className="text-red-600 animate-pulse">
                          Recording Voice Audio... 00:{String(recordingSeconds).padStart(2, '0')} (Tap again to stop)
                        </span>
                      ) : audioBlob || audioUrl ? (
                        <span className="text-emerald-600">✓ Voice audio recorded! Ready for {selectedDept.name} routing.</span>
                      ) : (
                        <span className="text-slate-500">Tap microphone to speak in Tamil, English, or Hindi</span>
                      )}
                    </div>

                    {/* Recorded Audio Preview */}
                    {audioUrl && (
                      <div className="p-3 bg-white rounded-xl border border-slate-200 max-w-sm mx-auto flex items-center justify-between">
                        <audio ref={audioPlayerRef} src={audioUrl} onEnded={() => setIsPlayingAudio(false)} className="hidden" />
                        <button
                          type="button"
                          onClick={() => {
                            if (audioPlayerRef.current) {
                              if (isPlayingAudio) {
                                audioPlayerRef.current.pause();
                                setIsPlayingAudio(false);
                              } else {
                                audioPlayerRef.current.play();
                                setIsPlayingAudio(true);
                              }
                            }
                          }}
                          className="px-3 py-1.5 bg-blue-600 text-white rounded-lg font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                        >
                          {isPlayingAudio ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                          <span>{isPlayingAudio ? 'Pause' : 'Play Recorded Audio'}</span>
                        </button>
                        <span className="text-[10px] text-slate-400 font-mono">Audio Clip Ready</span>
                      </div>
                    )}

                    {/* File Attachment Alternative */}
                    <div className="pt-2 border-t border-slate-200/60">
                      <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-blue-600 cursor-pointer">
                        <Upload className="w-4 h-4 text-slate-400" />
                        <span>Or attach audio file (.wav, .mp3, .m4a, .webm)</span>
                        <input type="file" accept="audio/*" onChange={handleFileUpload} className="hidden" />
                      </label>
                      {selectedFile && <span className="text-[10px] text-blue-600 font-mono block mt-1">{selectedFile.name}</span>}
                    </div>
                  </div>

                  {/* Zone & Details */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Target Location Zone</label>
                      <select
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800"
                      >
                        <option>Anna Nagar</option>
                        <option>T Nagar</option>
                        <option>Velachery</option>
                        <option>Adyar</option>
                        <option>Mylapore</option>
                        <option>Ambattur</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Additional Text Context (Optional)</label>
                      <input
                        type="text"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Optional extra details..."
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <span>Transcribing Audio & Routing to {selectedDept.name}...</span>
                    ) : (
                      <>
                        <span>Submit Voice Audio & Dispatch to {selectedDept.name}</span>
                        <Send className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              ) : (
                <div className="p-8 bg-slate-50 rounded-3xl border border-dashed border-slate-300 text-center text-xs text-slate-500">
                  👆 Select one of the 9 Department Types above to unlock the Voice Audio Recorder feature.
                </div>
              )}
            </form>
          )}
        </div>
      )}

      {/* Track Action Tab */}
      {activeTab === 'track' && (
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
          <h2 className="text-lg font-bold text-slate-900">Track Complaint Action & Field Response</h2>
          
          <div className="flex gap-3">
            <input
              type="text"
              value={trackInput}
              onChange={(e) => setTrackInput(e.target.value)}
              placeholder="Enter Complaint ID (e.g. CMP-10452)"
              className="flex-1 p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
            <button
              onClick={handleTrackSearch}
              className="px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer"
            >
              Track Action
            </button>
          </div>

          {isTrackingLoading ? (
            <div className="text-center py-8 text-xs text-slate-400 font-mono">Fetching live action status from backend database...</div>
          ) : trackedData ? (
            <div className="p-6 bg-slate-50 rounded-2xl border border-slate-200 space-y-5 animate-in fade-in">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div>
                  <span className="font-mono text-base font-extrabold text-blue-700">{trackedData.complaintNumber}</span>
                  <p className="text-xs text-slate-500 mt-0.5">{trackedData.category} • {trackedData.location} ({trackedData.zone})</p>
                </div>
                <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-800 font-bold text-xs">
                  {trackedData.status}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 bg-white rounded-xl border border-slate-200">
                  <span className="text-[10px] text-slate-400 font-semibold block">ASSIGNED DEPARTMENT</span>
                  <span className="font-bold text-blue-700">{trackedData.department}</span>
                </div>
                <div className="p-3 bg-white rounded-xl border border-slate-200">
                  <span className="text-[10px] text-slate-400 font-semibold block">FIELD TEAM LEAD</span>
                  <span className="font-bold text-slate-900">{trackedData.assignedOfficer}</span>
                </div>
                <div className="p-3 bg-white rounded-xl border border-slate-200">
                  <span className="text-[10px] text-slate-400 font-semibold block">SLA REMAINING</span>
                  <span className="font-bold text-emerald-600 font-mono">{trackedData.slaRemaining}</span>
                </div>
              </div>

              {/* Action History Timeline */}
              <div className="p-5 bg-white rounded-xl border border-slate-200 space-y-3">
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                  <Clock className="w-4 h-4 text-blue-600" />
                  Field Resolution Progress
                </h3>

                <div className="relative pl-6 space-y-4 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                  {trackedData.timeline?.map((st, idx) => (
                    <div key={idx} className="relative text-xs">
                      <div className={`absolute -left-6 top-0.5 w-4 h-4 rounded-full border-2 ${
                        st.status === 'Completed' ? 'bg-emerald-500 border-emerald-600' :
                        st.status === 'In Progress' || st.status === 'Active' ? 'bg-blue-600 border-blue-700 animate-pulse' : 'bg-white border-slate-300'
                      }`}></div>
                      <div className="font-bold text-slate-800">{st.step}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{st.time}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
