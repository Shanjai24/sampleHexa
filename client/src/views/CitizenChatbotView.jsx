import React, { useState } from 'react';
import { Bot, User, Send } from 'lucide-react';
import { api } from '../services/api.js';

export default function CitizenChatbotView() {
  const [messages, setMessages] = useState([
    { id: 1, sender: 'bot', text: 'Hello! I am your CivicSense AI Assistant. How can I help you regarding city grievances or helpline complaints today?' },
    { id: 2, sender: 'user', text: 'Where is my complaint CMP-10452?' },
    { id: 3, sender: 'bot', text: 'Your complaint CMP-10452 regarding Water Supply is currently being handled by the Water Board.\n\nStatus: In Progress\nAssigned Team: Zone 4 Maintenance Team\nExpected resolution: Today, 6:00 PM' }
  ]);
  const [input, setInput] = useState('');

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg = { id: Date.now(), sender: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    const text = input;
    setInput('');

    const res = await api.sendChatbotMessage(text);
    const botText = res.data?.message || "Checking database for ticket status...";
    setMessages(prev => [...prev, { id: Date.now() + 1, sender: 'bot', text: botText }]);
  };

  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto">
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs flex items-center gap-3">
        <Bot className="w-6 h-6 text-blue-600" />
        <h1 className="text-base font-bold text-slate-900">CivicSense Assistant</h1>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-md h-[480px] flex flex-col p-4 space-y-4">
        <div className="flex-1 overflow-y-auto space-y-3 p-2 bg-slate-50 rounded-xl">
          {messages.map(m => (
            <div key={m.id} className={`flex items-start gap-2 ${m.sender === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className="p-3 bg-white rounded-xl text-xs shadow-2xs max-w-md font-medium whitespace-pre-line">
                {m.text}
              </div>
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSend()}
            placeholder="Type your complaint query..."
            className="flex-1 p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
          />
          <button onClick={handleSend} className="p-2.5 bg-blue-600 text-white rounded-xl cursor-pointer">
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
