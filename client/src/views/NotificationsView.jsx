import React from 'react';
import { Bell, Flame, Clock, Sparkles } from 'lucide-react';

export default function NotificationsView({ notifications }) {
  return (
    <div className="p-6 space-y-6 max-w-5xl mx-auto">
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
        <h1 className="text-xl font-bold text-slate-900">Notification Center</h1>
        <p className="text-xs text-slate-500">Real-time alerts & system events</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs divide-y divide-slate-100 overflow-hidden">
        {notifications.map(n => (
          <div key={n.id} className="p-4 flex items-start gap-3 hover:bg-slate-50">
            <div className="p-2 rounded-xl bg-blue-600 text-white"><Bell className="w-4 h-4" /></div>
            <div>
              <h4 className="text-xs font-bold text-slate-900">{n.title}</h4>
              <p className="text-xs text-slate-600">{n.text}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
