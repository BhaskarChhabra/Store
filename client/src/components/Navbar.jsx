import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, Package, CalendarCheck, LogOut, Zap, 
  Receipt, Users, ShoppingCart, Bell, Store, Clock, ShoppingBag, Tag, UserPlus, RefreshCcw 
} from 'lucide-react';
import api from '../services/api';
import { formatDistanceToNow, isValid } from 'date-fns';

const Navbar = ({ onChatToggle }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const dropdownRef = useRef(null);
  
  const user = JSON.parse(localStorage.getItem('user')) || {};
  const role = user.role || 'USER';

  const [logs, setLogs] = useState([]);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  // ✅ LOG FETCHING WITH CONSOLES & ERROR FIX
  const fetchLogs = async () => {
    if (role !== 'OWNER') return;
    try {
      const { data } = await api.get('/logs');
      console.log(`[Navbar Stream] Syncing Activity: ${data.length} entries found`);
      
      if (data.length > logs.length && logs.length !== 0) {
        setUnreadCount(prev => prev + (data.length - logs.length));
      }
      setLogs(data);
    } catch (err) {
      console.error("[Navbar Stream Error]", err);
    }
  };

  useEffect(() => {
    fetchLogs();
    const interval = setInterval(fetchLogs, 15000);
    return () => clearInterval(interval);
  }, [logs.length]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getIcon = (type) => {
    switch (type) {
      case 'SALE': return <Tag size={14} className="text-green-600" />;
      case 'STOCK': return <Package size={14} className="text-orange-600" />;
      case 'CUSTOMER': return <UserPlus size={14} className="text-purple-600" />;
      default: return <RefreshCcw size={14} className="text-blue-600" />;
    }
  };

  const navItems = role === 'OWNER' ? [
    { name: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={18} /> },
    { name: 'Inventory', path: '/inventory', icon: <Package size={18} /> },
    { name: 'Reservations', path: '/reservations', icon: <CalendarCheck size={18} /> },
    { name: 'Ledger', path: '/ledger', icon: <Receipt size={18} /> },
    { name: 'Customers', path: '/customers', icon: <Users size={18} /> },
  ] : [
    { name: 'Home', path: '/', icon: <LayoutDashboard size={18} /> },
    { name: 'Shop Store', path: '/shop', icon: <Store size={18} /> },
    { name: 'My Purchases', path: '/my-orders', icon: <ShoppingBag size={18} /> },
    { name: 'Profile', path: '/profile', icon: <Users size={18} /> },
  ];

  return (
    <nav className="bg-white border-b border-gray-100 px-6 py-3 sticky top-0 z-[1000] shadow-sm">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        
        <div className="flex items-center gap-3">
          <div className="bg-black text-white p-2 rounded-xl shadow-lg rotate-3">
            <Zap size={20} fill="currentColor" className="text-yellow-400" />
          </div>
          <div className="hidden sm:block text-black">
            <h1 className="font-black text-lg tracking-tighter leading-none uppercase text-left">Store Brain</h1>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">{role} PANEL</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {navItems.map((item) => (
            <Link key={item.path} to={item.path} className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl font-bold text-sm transition-all ${location.pathname === item.path ? 'bg-black text-white shadow-xl' : 'text-gray-500 hover:bg-gray-50 hover:text-black'}`}>
              {item.icon} <span className="hidden md:block">{item.name}</span>
            </Link>
          ))}

         

          {role === 'OWNER' && (
            <Link to="/billing" className="flex items-center gap-2 px-6 py-2.5 bg-green-600 text-white rounded-2xl font-black text-sm hover:bg-green-700 ml-4 shadow-lg shadow-green-100">
              <ShoppingCart size={18} /> <span className="hidden lg:block uppercase tracking-tighter text-white">Billing</span>
            </Link>
          )}
 {/* ✅ LIVE STREAM MODAL BUTTON */}
          {role === 'OWNER' && (
            <div className="relative ml-2" ref={dropdownRef}>
              <button 
                onClick={() => { setIsNotifOpen(!isNotifOpen); setUnreadCount(0); }}
                className={`p-2.5 rounded-2xl transition-all relative ${isNotifOpen ? 'bg-black text-white shadow-lg' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'}`}
              >
                <Bell size={20} />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center border-2 border-white animate-bounce">
                    {unreadCount}
                  </span>
                )}
              </button>

              {isNotifOpen && (
                <div className="absolute right-0 mt-4 w-96 bg-white border border-gray-100 rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.15)] overflow-hidden animate-in slide-in-from-top-2 duration-300">
                  <div className="p-6 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
                    <h4 className="font-black uppercase tracking-widest text-[11px] text-gray-900 flex items-center gap-2">
                       <Zap size={14} className="text-yellow-500" fill="currentColor"/> Live Stream
                    </h4>
                    <span className="text-[9px] bg-green-100 text-green-600 px-2 py-1 rounded-full font-black uppercase animate-pulse">Sync Active</span>
                  </div>
                  
                  <div className="max-h-[400px] overflow-y-auto custom-scrollbar p-2">
                    {logs.length > 0 ? logs.map((log, idx) => (
                      <div key={idx} className="p-4 rounded-[1.5rem] hover:bg-gray-50 transition-colors flex gap-4 items-start border-b border-gray-50 last:border-0">
                        <div className={`p-2 rounded-xl flex-shrink-0 bg-gray-50 border border-gray-100`}>
                          {getIcon(log.type)}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-gray-800 leading-tight mb-1">{log.msg}</p>
                          <p className="text-[9px] font-black text-gray-400 uppercase tracking-tighter">
                             {log.createdAt ? formatDistanceToNow(new Date(log.createdAt), { addSuffix: true }) : 'Just now'}
                          </p>
                        </div>
                      </div>
                    )) : (
                      <div className="p-20 text-center text-gray-300 font-black uppercase text-[10px] tracking-widest">No activity log found</div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
          <div className="h-6 w-[1px] bg-gray-200 mx-4 hidden sm:block"></div>

          <button onClick={() => navigate('/auth')} className="flex items-center gap-2 px-4 py-2.5 rounded-2xl font-bold text-sm text-red-500 hover:bg-red-50 transition-all">
            <LogOut size={18} /> <span className="hidden lg:block text-black">Sign Out</span>
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;