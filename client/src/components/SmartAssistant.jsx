import React, { useState, useEffect, useRef } from 'react';
import api from '../services/api';
import { Link } from 'react-router-dom';
import { 
  MessageCircle, X, ShoppingBag, Receipt, ArrowLeft, 
  History, Clock, Zap, ShoppingCart, Send, CheckCircle2, 
  RefreshCcw, ChevronRight, ExternalLink
} from 'lucide-react';

const SmartAssistant = ({ isOpen, setIsOpen }) => {
  const [loading, setLoading] = useState(false);
  const user = JSON.parse(localStorage.getItem('user')) || {};
  
  // Interactive Flows State
  const [resFlow, setResFlow] = useState({ active: false, step: 0, data: {} });
  const [expandedOrder, setExpandedOrder] = useState(null); // For nested depth
  
  const [messages, setMessages] = useState([
    { role: 'bot', text: `Namaste! Main aapka AI Assistant hoon. Aaj kya help karun?`, options: true }
  ]);
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // --- SUB-DEPTH ACTION HANDLER ---
  const handleOrderAction = (order, actionType) => {
    if (actionType === 'status') {
      const statusMsg = order.status === 'pending' 
        ? `Order #${order.claimCode} abhi PENDING hai. Aap ise store se pickup kar sakte hain.`
        : `Order #${order.claimCode} SUCCESSFUL handover ho chuka hai.`;
      
      setMessages(prev => [...prev, 
        { role: 'user', text: `Status of ${order.product?.name || 'Item'}` },
        { role: 'bot', text: statusMsg, showBack: true }
      ]);
    } else if (actionType === 'reorder') {
      startReservation(order.product?.name);
    }
    setExpandedOrder(null); // Reset sub-menu after selection
  };

  // --- MULTI-STAGE RESERVATION FLOW ---
  const startReservation = (productName) => {
    setResFlow({ active: true, step: 1, data: { productName } });
    setMessages(prev => [...prev, 
      { role: 'user', text: `Reserve ${productName}` },
      { role: 'bot', text: `Great choice! ${productName} ki kitni quantity chahiye?`, resOptions: ['1', '2', '5', '10'] }
    ]);
  };

  const handleResInput = async (val) => {
    if (resFlow.step === 1) {
      setResFlow(prev => ({ ...prev, step: 2, data: { ...prev.data, quantity: val } }));
      setMessages(prev => [...prev, 
        { role: 'user', text: `${val} units` },
        { role: 'bot', text: `Aap store par pickup ke liye kab tak aayenge?`, resOptions: ['15 Mins', '1 Hour', 'Evening', 'Tomorrow'] }
      ]);
    } else if (resFlow.step === 2) {
      const finalData = { ...resFlow.data, pickupTime: val };
      setLoading(true);
      try {
        const { data } = await api.post('/reservations', {
          productName: finalData.productName,
          quantity: parseInt(finalData.quantity),
          pickupTime: finalData.pickupTime,
          customerPhone: user.phone
        });

        setMessages(prev => [...prev, 
          { role: 'user', text: val },
          { role: 'bot', text: `✅ ORDER CONFIRMED!\n\nItem: ${finalData.quantity}x ${finalData.productName}\nClaim Code: ${data.reservation.claimCode}\nPickup: ${val}`, showBack: true }
        ]);
        setResFlow({ active: false, step: 0, data: {} });
      } catch (err) {
        setMessages(prev => [...prev, { role: 'bot', text: "Maaf kijiye, reservation fail ho gayi. Stock check karein.", showBack: true }]);
      } finally {
        setLoading(false);
      }
    }
  };

  // --- MAIN OPTION HANDLER ---
  const handleOptionClick = async (type, label) => {
    setMessages(prev => [...prev, { role: 'user', text: label }]);
    setLoading(true);
    try {
      const { data } = await api.get(`/customers/profile`);
      let botResponse = "";
      let extraData = null;

      switch (type) {
        case 'balance':
          botResponse = `Aapka total udhaar ₹${data.creditBalance} hai.`;
          extraData = { type: 'action', label: 'Pay Now (WhatsApp)', link: `https://wa.me/917206008485` };
          break;
        case 'active_orders':
          botResponse = data.activeOrders > 0 ? `Aapke ${data.activeOrders} orders ready hain pickup ke liye.` : "Abhi koi naya order pending nahi hai.";
          extraData = { type: 'link', label: 'View All Orders', path: '/my-orders' };
          break;
        case 'ledger_history':
          // RECURSIVE DEPTH: Fetching real reservations
          const res = await api.get('/reservations');
          const myOrders = res.data.filter(o => o.customerPhone === user.phone).slice(0, 5);
          
          botResponse = `Aapne total ${res.data.length} baar shopping ki hai. Niche aapke pichle orders hain. Kisi par click karke details jaanein:`;
          extraData = { type: 'recursive_history', orders: myOrders, totalCount: res.data.length };
          break;
        case 'shopping_habits':
          botResponse = data.topProduct !== "None" 
            ? `Aap sabse zyada "${data.topProduct}" lete hain.` 
            : "Aapne kaafi diverse shopping ki hai!";
          if(data.topProduct !== "None") extraData = { type: 'suggest', product: data.topProduct };
          break;
        default: botResponse = "Main isme help kar sakta hoon:";
      }
      setMessages(prev => [...prev, { role: 'bot', text: botResponse, extraData, showBack: true }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'bot', text: 'Data sync error. Please check login.', showBack: true }]);
    } finally { setLoading(false); }
  };

  const goBack = () => {
    setResFlow({ active: false, step: 0, data: {} });
    setExpandedOrder(null);
    setMessages(prev => [...prev, { role: 'bot', text: 'Aur kya help karun?', options: true }]);
  };

  if (!isOpen) return (
    <button onClick={() => setIsOpen(true)} className="fixed bottom-6 right-6 bg-blue-600 text-white p-5 rounded-full shadow-2xl z-[2000] animate-bounce hover:scale-110 transition-all border-4 border-white">
      <MessageCircle size={32} />
    </button>
  );

  return (
    <div className="fixed bottom-6 right-6 z-[2000] bg-white w-96 h-[650px] rounded-[2.5rem] shadow-2xl border border-gray-100 flex flex-col overflow-hidden animate-in slide-in-from-bottom-5">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-700 to-indigo-900 p-6 text-white flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="bg-white/20 p-2 rounded-xl backdrop-blur-md"><Zap size={20} className="text-yellow-400 fill-yellow-400" /></div>
          <div className="text-left">
            <h4 className="font-black text-xs uppercase tracking-widest leading-none">Enterprise Bot v10</h4>
            <p className="text-[8px] font-bold text-blue-200 uppercase tracking-tighter">{user.name}</p>
          </div>
        </div>
        <X size={24} className="cursor-pointer opacity-70" onClick={() => setIsOpen(false)} />
      </div>

      {/* Chat Messages */}
      <div className="flex-1 p-6 overflow-y-auto space-y-6 bg-[#F8F9FB] scrollbar-hide">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`p-4 rounded-[1.8rem] max-w-[92%] text-sm font-bold shadow-sm ${m.role === 'user' ? 'bg-blue-600 text-white rounded-tr-none shadow-blue-200' : 'bg-white text-gray-800 rounded-tl-none border border-gray-100'}`}>
              <div className="whitespace-pre-line">{m.text}</div>

              {/* RECURSIVE HISTORY: Detailed Order Cards with Sub-Questions */}
              {m.extraData?.type === 'recursive_history' && (
                <div className="mt-4 space-y-2">
                  {m.extraData.orders.map((order, idx) => (
                    <div key={idx} className="bg-gray-50 border border-gray-100 rounded-2xl overflow-hidden transition-all">
                       <button 
                        onClick={() => setExpandedOrder(expandedOrder === order._id ? null : order._id)}
                        className="w-full flex items-center justify-between p-3 hover:bg-white transition-colors"
                       >
                         <div className="flex items-center gap-3">
                            <div className="bg-white p-2 rounded-xl shadow-sm"><ShoppingBag size={14} className="text-blue-600"/></div>
                            <div className="text-left">
                               <p className="text-[11px] font-black uppercase tracking-tighter">{order.product?.name || 'Unknown'}</p>
                               <p className="text-[8px] text-gray-400 uppercase">Qty: {order.quantity} • {new Date(order.createdAt).toLocaleDateString()}</p>
                            </div>
                         </div>
                         <ChevronRight size={14} className={`text-gray-300 transition-transform ${expandedOrder === order._id ? 'rotate-90' : ''}`} />
                       </button>
                       
                       {/* Sub-Questions for this specific order */}
                       {expandedOrder === order._id && (
                         <div className="bg-white p-3 border-t border-gray-100 grid grid-cols-2 gap-2 animate-in slide-in-from-top-2">
                            <button onClick={() => handleOrderAction(order, 'status')} className="text-[9px] font-black uppercase p-2 bg-blue-50 text-blue-600 rounded-lg border border-blue-100 flex items-center justify-center gap-1">
                               <Clock size={12}/> Track Status
                            </button>
                            <button onClick={() => handleOrderAction(order, 'reorder')} className="text-[9px] font-black uppercase p-2 bg-green-50 text-green-600 rounded-lg border border-green-100 flex items-center justify-center gap-1">
                               <RefreshCcw size={12}/> Re-order
                            </button>
                         </div>
                       )}
                    </div>
                  ))}
                  <div className="p-3 bg-black text-white rounded-2xl text-center text-[10px] uppercase font-black tracking-widest mt-4">
                     Total Lifetime Purchases: {m.extraData.totalCount}
                  </div>
                </div>
              )}

              {/* Options Menu Buttons */}
              {m.resOptions && (
                <div className="mt-4 grid grid-cols-2 gap-2 animate-in fade-in slide-in-from-bottom-2">
                  {m.resOptions.map(opt => (
                    <button key={opt} onClick={() => handleResInput(opt)} className="bg-gray-50 border border-gray-100 p-3 rounded-2xl text-[10px] font-black uppercase hover:border-blue-600 hover:bg-blue-50 transition-all">
                      {opt}
                    </button>
                  ))}
                </div>
              )}

              {/* Smart Suggestion */}
              {m.extraData?.type === 'suggest' && (
                <div className="mt-4">
                  <button onClick={() => startReservation(m.extraData.product)} className="w-full bg-yellow-400 text-yellow-900 py-4 rounded-2xl text-[10px] font-black uppercase flex items-center justify-center gap-2 shadow-lg shadow-yellow-100 hover:scale-[1.02] transition-all">
                    <ShoppingCart size={14}/> One-Click Reserve {m.extraData.product} Again
                  </button>
                </div>
              )}

              {/* Main Hub Options */}
              {m.options && (
                <div className="mt-6 space-y-2">
                  <button onClick={() => handleOptionClick('balance', 'Check Balance')} className="w-full text-left bg-gray-50 p-4 rounded-2xl text-[11px] border border-transparent hover:border-blue-600 transition-all flex items-center gap-4">
                    <div className="p-2 bg-white rounded-xl shadow-sm text-red-500"><Receipt size={18} /></div>
                    <span className="font-black uppercase tracking-tighter">Udhaar & Payments</span>
                  </button>
                  <button onClick={() => handleOptionClick('ledger_history', 'Transaction History')} className="w-full text-left bg-gray-50 p-4 rounded-2xl text-[11px] border border-transparent hover:border-blue-600 transition-all flex items-center gap-4">
                    <div className="p-2 bg-white rounded-xl shadow-sm text-green-500"><History size={18} /></div>
                    <span className="font-black uppercase tracking-tighter">Buying History</span>
                  </button>
                  <button onClick={() => handleOptionClick('shopping_habits', 'Shopping Insights')} className="w-full text-left bg-gray-50 p-4 rounded-2xl text-[11px] border border-transparent hover:border-blue-600 transition-all flex items-center gap-4">
                    <div className="p-2 bg-white rounded-xl shadow-sm text-yellow-500"><Zap size={18} /></div>
                    <span className="font-black uppercase tracking-tighter">What I buy most?</span>
                  </button>
                </div>
              )}

              {m.showBack && (
                <button onClick={goBack} className="mt-6 pt-4 border-t border-gray-100 w-full text-[10px] font-black uppercase text-blue-600 flex items-center justify-center gap-2 hover:opacity-70 transition-all">
                  <ArrowLeft size={16} /> Back to Hub
                </button>
              )}
            </div>
          </div>
        ))}
        {loading && <div className="text-[10px] font-black text-blue-400 animate-pulse px-4 py-2 bg-blue-50 rounded-full w-max flex items-center gap-2"><RefreshCcw size={12} className="animate-spin" /> Analyzing Database...</div>}
        <div ref={chatEndRef} />
      </div>

      <div className="p-4 bg-white border-t border-gray-100 text-center">
        <p className="text-[8px] font-black text-gray-300 uppercase tracking-[0.4em]">Neural Core Engine v20.0</p>
      </div>
    </div>
  );
};

export default SmartAssistant;