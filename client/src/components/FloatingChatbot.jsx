import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Bot, Sparkles, User, RefreshCw, CheckCircle2, ArrowRight, ShieldCheck } from 'lucide-react';
import { api } from '../services/api.js';

export default function FloatingChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 'welcome-1',
      sender: 'bot',
      text: 'Hello! I am your CivicSense AI Assistant. ðŸ¤–\n\nYou can track ticket status (e.g. `CMP-10452`), inquire about department routing, or report civic issues directly.'
    }
  ]);

  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleSend = async (textToSend) => {
    const queryText = (textToSend || input).trim();
    if (!queryText || loading) return;

    const userMsg = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: queryText
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setLoading(true);

    try {
      let botResponseText = '';

      // Check if ticket query
      const cmpMatch = queryText.match(/CMP-\d+/i);
      if (cmpMatch) {
        const ticketNum = cmpMatch[0].toUpperCase();
        const trackRes = await api.trackComplaintByNumber(ticketNum);
        if (trackRes.success && trackRes.data) {
          const d = trackRes.data;
          botResponseText = `ðŸŽ« **Ticket Details for ${d.complaintNumber}**\n\n- **Department**: ${d.department}\n- **Category**: ${d.category} (${d.subcategory})\n- **Status**: ${d.status}\n- **Assigned Officer**: ${d.assignedOfficer} (${d.officerPhone})\n- **SLA Remaining**: ${d.slaRemaining}\n- **Location**: ${d.location} (${d.zone})\n\nNeed anything else regarding this ticket?`;
        } else {
          botResponseText = `âš ï¸ Could not find ticket **${ticketNum}**. Please verify the number or submit a new grievance.`;
        }
      } else {
        const chatRes = await api.sendChatbotMessage(queryText);
        if (chatRes.success && chatRes.data?.message) {
          botResponseText = chatRes.data.message;
        } else {
          botResponseText = "I'm having trouble connecting to the AI service. Please try again shortly.";
        }
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          sender: 'bot',
          text: botResponseText
        }
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-err-${Date.now()}`,
          sender: 'bot',
          text: 'An error occurred while connecting to the CivicSense assistant.'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 font-sans">
      {/* Floating Toggle Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="group relative flex items-center space-x-3 bg-slate-900 text-white p-3.5 pr-5 rounded-full shadow-2xl hover:bg-indigo-600 transition-all duration-300 transform hover:scale-105 border border-slate-700/60"
        >
          <div className="relative flex items-center justify-center w-10 h-10 bg-indigo-500 rounded-full text-white shadow-inner group-hover:bg-white group-hover:text-indigo-600 transition-colors">
            <Bot className="w-5 h-5" />
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
            </span>
          </div>
          <div className="text-left">
            <p className="text-xs font-bold leading-tight">CivicSense AI</p>
            <p className="text-[10px] text-slate-300 font-medium">Assistant & Tracker</p>
          </div>
        </button>
      )}

      {/* Floating Chat Modal */}
      {isOpen && (
        <div className="w-[380px] sm:w-[420px] h-[540px] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-200">
          {/* Modal Header */}
          <div className="bg-slate-900 text-white p-4 flex items-center justify-between border-b border-slate-800">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center shadow-md">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-sm leading-tight flex items-center space-x-1.5">
                  <span>CivicSense AI Assistant</span>
                  <span className="bg-emerald-500/20 text-emerald-400 text-[10px] px-1.5 py-0.5 rounded font-mono font-medium">100% Local</span>
                </h3>
                <p className="text-[11px] text-slate-400">Speech STT â€¢ Department Routing â€¢ Tracker</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Quick Action Chips */}
          <div className="bg-slate-50 px-3 py-2 border-b border-slate-200 flex items-center space-x-2 overflow-x-auto text-[11px] no-scrollbar">
            <button
              onClick={() => handleSend('CMP-10452')}
              className="bg-white border border-slate-300 hover:border-indigo-500 hover:text-indigo-600 text-slate-700 px-2.5 py-1 rounded-full whitespace-nowrap shadow-sm transition-all"
            >
              ðŸ” Track CMP-10452
            </button>
            <button
              onClick={() => handleSend('Water pipe leakage near Anna Nagar')}
              className="bg-white border border-slate-300 hover:border-indigo-500 hover:text-indigo-600 text-slate-700 px-2.5 py-1 rounded-full whitespace-nowrap shadow-sm transition-all"
            >
              ðŸ’§ Water Breakage
            </button>
            <button
              onClick={() => handleSend('Department contact list')}
              className="bg-white border border-slate-300 hover:border-indigo-500 hover:text-indigo-600 text-slate-700 px-2.5 py-1 rounded-full whitespace-nowrap shadow-sm transition-all"
            >
              ðŸ“ž Dept Info
            </button>
          </div>

          {/* Messages Body */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50/50">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex space-x-2 text-xs ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {m.sender === 'bot' && (
                  <div className="w-7 h-7 bg-indigo-100 text-indigo-700 rounded-lg flex items-center justify-center shrink-0 mt-0.5">
                    <Bot className="w-4 h-4" />
                  </div>
                )}
                <div
                  className={`max-w-[82%] p-3 rounded-2xl shadow-sm whitespace-pre-line ${
                    m.sender === 'user'
                      ? 'bg-indigo-600 text-white rounded-tr-none font-medium'
                      : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none'
                  }`}
                >
                  {m.text}
                </div>
                {m.sender === 'user' && (
                  <div className="w-7 h-7 bg-slate-200 text-slate-700 rounded-lg flex items-center justify-center shrink-0 mt-0.5">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex items-center space-x-2 text-xs text-slate-500 bg-white p-2.5 rounded-xl border border-slate-200 w-fit">
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-indigo-600" />
                <span>AI analyzing query...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Chat Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-3 bg-white border-t border-slate-200 flex items-center space-x-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask AI or type ticket CMP-XXXXX..."
              className="flex-1 bg-slate-100 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white p-2.5 rounded-xl transition-colors shadow-sm"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

