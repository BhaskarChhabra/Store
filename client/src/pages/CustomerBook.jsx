import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { 
  User, Phone, Star, Search, IndianRupee, 
  CheckCircle2, MessageSquareShare, AlertTriangle, Send, ShieldCheck, Zap 
} from 'lucide-react';
import { 
  generateStatementAndShare, 
  isDueForAutoReminder 
} from '../services/recoveryService';

const CustomerBook = () => {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchCustomers();
  }, [search]);

  const fetchCustomers = async () => {
    try {
      const { data } = await api.get(`/customers?search=${search}`);
      setCustomers(data);
      console.log("✅ Customers loaded from DB:", data.length);
    } catch (err) { 
      console.error("❌ Error fetching customers:", err);
    }
  };

  const toggleCustomerSmartMode = async (customer) => {
    try {
      const newStatus = !customer.autoRemindersEnabled;
      await api.put(`/customers/${customer._id}`, { autoRemindersEnabled: newStatus });
      console.log(`🔄 Smart Mode toggled for ${customer.name}: ${newStatus}`);
      fetchCustomers(); 
    } catch (err) { 
      console.error("❌ Failed to update preference:", err);
      alert("Failed to update preference"); 
    }
  };

  const handleSettle = async (customerId) => {
    if (!paymentAmount || paymentAmount <= 0) return alert("Enter valid amount");
    try {
      await api.post('/customers/settle', { customerId, amountPaid: paymentAmount });
      alert("Payment Recorded!");
      setPaymentAmount("");
      setSelectedCustomer(null);
      fetchCustomers();
    } catch (err) { alert("Settle failed"); }
  };

  // Automated WhatsApp Silent Blast Logic with Debugging
  const runSilentAutomation = async () => {
    const overdueOnes = customers.filter(c => c.autoRemindersEnabled && isDueForAutoReminder(c));
    
    console.log("--- Frontend Debug: Silent Blast Triggered ---");
    console.log("Total Customers in state:", customers.length);
    console.log("Filtered Overdue Customers:", overdueOnes);

    if (overdueOnes.length === 0) {
      console.warn("⚠️ Blast Aborted: No customers found matching (Smart Mode ON + 7 Days Overdue)");
      return alert("No overdue customers ready for WhatsApp!");
    }

    if (window.confirm(`Send ${overdueOnes.length} automated WhatsApp reminders?`)) {
      setLoading(true);
      try {
        console.log("📡 Sending POST request to: /api/automation/whatsapp-blast");
        const response = await api.post('/automation/whatsapp-blast');
        console.log("📩 Backend Response Received:", response.data);
        alert(`Success! Silent Agent has dispatched ${response.data.count || overdueOnes.length} messages.`);
      } catch (err) {
        console.error("❌ Automation API Call Failed:", err.response?.data || err.message);
        alert("Automation failed. Check Developer Console (F12) for details.");
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8 pb-20 animate-in fade-in duration-500">
      
      {/* WHATSAPP AGENT HEADER */}
      <header className="flex flex-col md:flex-row justify-between items-center bg-emerald-950 p-10 rounded-[3rem] text-white shadow-2xl border-b-8 border-emerald-900">
        <div>
          <h1 className="text-5xl font-black tracking-tighter italic uppercase leading-none text-emerald-50">Silent Agent</h1>
          <p className="text-emerald-400 font-bold uppercase tracking-[0.3em] text-[10px] mt-3">WhatsApp Direct Recovery (Free Tier)</p>
        </div>

        <button 
          onClick={runSilentAutomation}
          disabled={loading}
          className="bg-white text-emerald-900 px-10 py-6 rounded-[2.5rem] font-black text-xs uppercase tracking-widest flex items-center gap-4 hover:scale-105 transition-all shadow-xl disabled:opacity-50 group"
        >
          {loading ? <Zap className="animate-spin" size={20} /> : <ShieldCheck className="group-hover:rotate-12 transition-transform" size={20} />}
          {loading ? 'AGENT ACTIVE...' : 'ACTIVATE SILENT BLAST'}
        </button>
      </header>

      {/* Search Bar */}
      <div className="relative group">
        <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-300" />
        <input 
          className="w-full pl-16 pr-6 py-6 bg-white border border-gray-100 rounded-[2.5rem] shadow-sm outline-none focus:ring-4 ring-emerald-50 text-xl font-medium"
          placeholder="Search phone or name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {customers.map(customer => {
          const isOverdue = isDueForAutoReminder(customer);

          return (
            <div key={customer._id} className={`bg-white p-8 rounded-[3.5rem] border transition-all relative overflow-hidden flex flex-col justify-between ${isOverdue && customer.autoRemindersEnabled ? 'border-emerald-500 ring-4 ring-emerald-50 shadow-2xl' : 'border-gray-100 shadow-sm'}`}>
              
              {/* STATUS INDICATORS */}
              {isOverdue && customer.autoRemindersEnabled && (
                <div className="absolute top-0 left-0 right-0 bg-emerald-600 text-white text-[10px] font-black uppercase tracking-[0.2em] py-2.5 flex items-center justify-center gap-2 animate-pulse z-10">
                  <Zap size={14} /> Agent: Overdue 7+ Days
                </div>
              )}

              <div className={isOverdue && customer.autoRemindersEnabled ? 'mt-6' : ''}>
                <div className="flex justify-between items-start mb-6">
                  <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-400 group-hover:bg-emerald-900 group-hover:text-white transition-all">
                    <User size={32} />
                  </div>
                  
                  {/* INDIVIDUAL SMART TOGGLE */}
                  <div className="flex flex-col items-end gap-1">
                    <button 
                      onClick={() => toggleCustomerSmartMode(customer)}
                      className={`w-10 h-5 rounded-full transition-all relative ${customer.autoRemindersEnabled ? 'bg-emerald-600' : 'bg-gray-200'}`}
                    >
                      <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-all ${customer.autoRemindersEnabled ? 'left-5.5' : 'left-0.5'}`} />
                    </button>
                    <span className="text-[8px] font-black text-gray-400 uppercase tracking-tighter">Auto-Pilot</span>
                  </div>
                </div>

                <h3 className="text-3xl font-black text-gray-900 tracking-tighter leading-none">{customer.name}</h3>
                <p className="text-gray-400 font-bold mt-2 flex items-center gap-2 tracking-tight">
                  <Phone size={14}/> {customer.phone}
                </p>

                <span className="text-[9px] text-emerald-500 font-black uppercase mt-3 flex items-center gap-1">
                  <ShieldCheck size={10} fill="currentColor"/> WhatsApp Ready (Direct)
                </span>

                <div className="mt-8 pt-6 border-t border-gray-50 flex justify-between items-end">
                  <div>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1 opacity-60">Udhaar Balance</p>
                    <p className={`text-4xl font-black tracking-tighter ${customer.creditBalance > 0 ? 'text-red-500' : 'text-emerald-600'}`}>
                      ₹{customer.creditBalance}
                    </p>
                  </div>
                  <button onClick={() => setSelectedCustomer(customer)} className="p-4 bg-indigo-50 text-indigo-600 rounded-2xl hover:bg-indigo-600 hover:text-white transition-all shadow-sm">
                    <IndianRupee size={24} />
                  </button>
                </div>
              </div>

              {/* ACTION BUTTON */}
              {customer.creditBalance > 0 && (
                <button 
                  onClick={() => generateStatementAndShare(customer, customer.autoRemindersEnabled)}
                  className={`mt-6 w-full py-5 rounded-[2rem] font-black text-[11px] uppercase tracking-widest flex items-center justify-center gap-3 transition-all ${
                    isOverdue && customer.autoRemindersEnabled 
                    ? 'bg-emerald-600 text-white shadow-xl hover:bg-emerald-700' 
                    : 'bg-green-50 text-green-600 border border-green-200 hover:bg-green-600 hover:text-white shadow-sm'
                  }`}
                >
                  <MessageSquareShare size={18} />
                  {isOverdue && customer.autoRemindersEnabled ? 'EXECUTE SILENT RECOVERY' : 'SEND MANUAL REMINDER'}
                </button>
              )}

              {/* SETTLE MODAL */}
              {selectedCustomer?._id === customer._id && (
                <div className="absolute inset-0 bg-white/95 p-8 flex flex-col justify-center animate-in slide-in-from-bottom duration-300 z-20">
                  <h4 className="font-black text-gray-900 mb-4 uppercase text-xs tracking-widest text-center">Receive Payment</h4>
                  <input autoFocus type="number" className="w-full p-6 bg-gray-100 rounded-[2rem] mb-6 font-black text-4xl outline-none text-center" placeholder="₹0.00" value={paymentAmount} onChange={(e) => setPaymentAmount(e.target.value)} />
                  <div className="flex gap-3">
                    <button onClick={() => handleSettle(customer._id)} className="flex-1 bg-green-500 text-white py-5 rounded-2xl font-black uppercase text-xs flex items-center justify-center gap-2 shadow-lg shadow-green-100">
                      <CheckCircle2 size={16}/> Record
                    </button>
                    <button onClick={() => setSelectedCustomer(null)} className="flex-1 bg-gray-200 text-gray-600 py-5 rounded-2xl font-black uppercase text-xs">Cancel</button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CustomerBook;