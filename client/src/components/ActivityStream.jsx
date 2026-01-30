import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { RefreshCcw, Tag, Package, UserPlus, Clock, AlertCircle } from 'lucide-react';
import { formatDistanceToNow, isValid } from 'date-fns';

const ActivityStream = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchLogs = async () => {
    try {
      const { data } = await api.get('/logs');
      // Sync timestamps and sort
      const sortedLogs = data.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
      setLogs(sortedLogs);
    } catch (err) {
      console.error("Failed to fetch logs:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
    const interval = setInterval(fetchLogs, 5000); // 5s refresh for real-time
    return () => clearInterval(interval);
  }, []);

  // UI Helper functions
  const getIcon = (type) => {
    switch (type) {
      case 'SALE': return <Tag size={14} className="text-emerald-600" />;
      case 'RESERVE': return <Clock size={14} className="text-blue-600" />;
      case 'STOCK': return <Package size={14} className="text-amber-600" />;
      case 'ALERT': return <AlertCircle size={14} className="text-red-600" />;
      default: return <RefreshCcw size={14} className="text-slate-400" />;
    }
  };

  if (loading) return <div className="p-8 text-center font-black animate-pulse text-slate-300 uppercase tracking-widest text-[10px]">Syncing Intelligence...</div>;

  return (
    <div className="bg-white rounded-[3rem] border border-slate-100 shadow-xl flex flex-col h-full overflow-hidden">
      <div className="p-8 pb-6 flex justify-between items-center bg-white border-b border-slate-50 z-10">
        <div>
          <h2 className="text-xl font-black italic tracking-tighter uppercase leading-none">Live Stream</h2>
          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-1">Operational Audit</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1 bg-red-50 rounded-full border border-red-100">
          <div className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse"></div>
          <span className="text-[8px] font-black text-red-500 uppercase tracking-tighter">Live</span>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
        {logs.map((log, idx) => {
          // Parse numeric timestamp from backend
          const logDate = new Date(log.timestamp || log.createdAt);
          
          return (
            <div key={log._id || idx} className="flex gap-4 items-start p-4 rounded-[2rem] hover:bg-slate-50/80 transition-all border border-transparent hover:border-slate-100 group animate-in slide-in-from-bottom-2">
              <div className="p-3 rounded-2xl flex-shrink-0 border bg-slate-50 shadow-sm group-hover:scale-110 transition-transform">
                {getIcon(log.type)}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-bold text-slate-700 leading-snug break-words uppercase tracking-tight">{log.msg}</p>
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest italic">
                    {isValid(logDate) ? formatDistanceToNow(logDate, { addSuffix: true }) : 'Processing...'}
                  </span>
                  <span className="text-[8px] font-black uppercase px-1.5 py-0.5 bg-slate-100 rounded text-slate-400">
                     {log.type}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ActivityStream;