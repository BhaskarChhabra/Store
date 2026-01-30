import React, { useState, useEffect, useRef } from 'react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import api from '../services/api';
import { 
  Search, Trash2, Zap, Banknote, CreditCard, 
  Printer, Home, UserCheck, AlertCircle, ShoppingBag, Plus, Minus
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

const CounterBilling = () => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [billItems, setBillItems] = useState([]);
  const [paymentMode, setPaymentMode] = useState("CASH");
  const [customerSearch, setCustomerSearch] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [manualUdhaar, setManualUdhaar] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  
  const location = useLocation();
  const navigate = useNavigate();
  const [activeResId, setActiveResId] = useState(null);
  const inputRef = useRef(null);
  const invoiceRef = useRef(null);

  const total = billItems.reduce((sum, item) => sum + item.price * item.billQty, 0);

  /* ================= 🚀 FINAL AUTO-FILL FIX (FORCE SYNC) ================= */
  useEffect(() => {
    // 1. Alert for immediate visual confirmation (remove after test)
    console.log("🔥 [SYSTEM BOOT] CounterBilling Loaded");
    console.log("🔗 https://www.merriam-webster.com/dictionary/string:", location.search);

    const params = new URLSearchParams(location.search);
    const resId = params.get('resId');
    const pId = params.get('pId');
    const qty = params.get('qty');
    const phone = params.get('phone');

    if (resId && pId) {
      alert(`Reservation Detected: ${resId}. Filling Bill...`); // Clear sign that logic started
      setActiveResId(resId);
      
      const fetchAndInject = async () => {
        try {
          console.log(`📡 Fetching product ID: ${pId}`);
          const { data } = await api.get(`/products/${pId}`);
          
          // Use a very specific object structure to ensure it matches your list mapping
          const autoFilledItem = { 
            ...data, 
            billQty: Number(qty) || 1,
            isFromReservation: true 
          };

          setBillItems([autoFilledItem]);
          
          if (phone && phone !== "WALKIN") {
             setCustomerSearch(phone);
          }
          console.log("✅ [SYNC COMPLETE]:", data.name);
        } catch (err) {
          console.error("❌ [SYNC FAILED]:", err);
          alert("Auto-fill failed. Check console.");
        }
      };

      fetchAndInject();
    }
  }, [location.search]); // Trigger when the URL suffix changes

  /* ================= BILL SETTLE LOGIC ================= */
  const handleSettleAndPrint = async () => {
    if (billItems.length === 0 || isGenerating) return;
    setIsGenerating(true);
    try {
      await api.post('/billing/settle', {
        items: billItems,
        paymentMethod: paymentMode,
        totalAmount: total,
        customerId: selectedCustomer?._id,
        reservationId: activeResId 
      });

      await downloadInvoicePDF();
      setBillItems([]);
      setActiveResId(null);
      navigate('/billing', { replace: true }); 
      alert("Transaction Settled!");
    } catch (err) {
      alert("Settle failed!");
    } finally { setIsGenerating(false); }
  };

  /* ================= PDF DOWNLOAD ================= */
  const downloadInvoicePDF = async () => {
    const element = invoiceRef.current;
    if (!element) return;
    const canvas = await html2canvas(element, { scale: 3, useCORS: true, backgroundColor: "#ffffff" });
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("p", "mm", "a4");
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
    pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
    pdf.save(`Invoice_${Date.now()}.pdf`);
  };

  /* ================= ITEM LIST LOGIC ================= */
  useEffect(() => {
    const t = setTimeout(() => {
      if (query.length > 1) {
        api.get(`/products?search=${query}`).then(res => setResults(res.data)).catch(() => setResults([]));
      } else setResults([]);
    }, 300);
    return () => clearTimeout(t);
  }, [query]);

  const addItem = (product) => {
    const found = billItems.find(i => i._id === product._id);
    if (found) {
      setBillItems(billItems.map(i => i._id === product._id ? { ...i, billQty: i.billQty + 1 } : i));
    } else {
      setBillItems([...billItems, { ...product, billQty: 1 }]);
    }
    setQuery("");
    setResults([]);
  };

  const updateQty = (id, delta) => {
    setBillItems(prev => prev.map(item => 
      item._id === id ? { ...item, billQty: Math.max(1, item.billQty + delta) } : item
    ));
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white p-6 overflow-hidden flex flex-col">
      <div style={{ position: "absolute", top: "-10000px", left: "-10000px" }}>
        <div ref={invoiceRef}>
          <InvoiceDesign items={billItems} total={total} customer={selectedCustomer} mode={paymentMode} />
        </div>
      </div>

      <header className="flex justify-between items-center bg-[#151515] p-5 rounded-[2rem] mb-6 border border-white/5 shadow-2xl">
        <div className="flex items-center gap-4">
           <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center">
              <Zap size={24} fill="currentColor" />
           </div>
           <div>
              <h1 className="text-xl font-black italic tracking-tighter uppercase">Terminal Pro</h1>
              <p className="text-[9px] font-black text-indigo-400 uppercase tracking-widest">
                {activeResId ? `SYNCING RESERVATION #${activeResId.slice(-4)}` : 'POS ACTIVE'}
              </p>
           </div>
        </div>
        <div className="flex gap-4">
          <button onClick={() => navigate('/')} className="p-4 bg-white/5 rounded-2xl hover:bg-white hover:text-black">
            <Home size={22} />
          </button>
          <button onClick={handleSettleAndPrint} disabled={isGenerating} className="bg-indigo-600 text-white px-10 py-4 rounded-2xl font-black text-xs uppercase shadow-xl transition-all">
            {isGenerating ? 'SYNCING...' : 'SETTLE & PRINT'}
          </button>
        </div>
      </header>

      <div className="flex-1 grid grid-cols-12 gap-6 overflow-hidden">
        {/* BILL LISTING */}
        <div className="col-span-8 flex flex-col space-y-6 overflow-hidden">
           <div className="relative">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-500" size={24} />
              <input 
                type="text" 
                placeholder="Scan Barcode or Search Catalog..." 
                className="w-full pl-16 pr-6 py-6 bg-[#151515] border border-white/5 rounded-[2rem] text-xl font-bold outline-none focus:ring-4 focus:ring-indigo-500/10"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              {results.length > 0 && (
                <div className="absolute top-full left-0 w-full bg-[#1A1A1A] mt-4 rounded-[2rem] border border-white/10 shadow-2xl z-[100] p-4">
                   {results.map(p => (
                     <div key={p._id} onClick={() => addItem(p)} className="flex items-center justify-between p-4 hover:bg-white/5 rounded-2xl cursor-pointer">
                        <div className="flex items-center gap-4">
                           <div className="w-10 h-10 bg-[#222] rounded-lg flex items-center justify-center overflow-hidden">
                              {p.image ? <img src={p.image} className="w-full h-full object-cover" alt="" /> : <ShoppingBag size={18}/>}
                           </div>
                           <p className="font-black uppercase italic">{p.name}</p>
                        </div>
                        <p className="font-black text-indigo-400 font-mono">₹{p.price}</p>
                     </div>
                   ))}
                </div>
              )}
           </div>

           <div className="flex-1 bg-[#121212] rounded-[2.5rem] border border-white/5 flex flex-col p-6 overflow-hidden">
              <div className="flex justify-between items-center mb-6 px-4">
                 <h2 className="font-black uppercase tracking-widest text-[10px] text-gray-500 italic">Order Manifest</h2>
                 {activeResId && <div className="flex items-center gap-2 text-emerald-400 bg-emerald-500/5 px-4 py-1.5 rounded-full border border-emerald-500/20"><Zap size={12} fill="currentColor"/><span className="text-[9px] font-black uppercase">RESERVATION MODE</span></div>}
              </div>
              <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
                 {billItems.map(item => (
                   <div key={item._id} className="flex items-center justify-between bg-white/5 p-5 rounded-3xl border border-white/5 animate-in slide-in-from-left duration-500">
                      <div className="flex items-center gap-5">
                         <div className="w-16 h-16 bg-[#1A1A1A] rounded-2xl flex items-center justify-center p-2 border border-white/5">
                            {item.image ? <img src={item.image} className="w-full h-full object-contain" alt="" /> : <ShoppingBag />}
                         </div>
                         <div>
                            <p className="font-black text-lg tracking-tighter uppercase italic leading-none">{item.name}</p>
                            <p className="text-[10px] font-bold text-indigo-400 mt-2 font-mono">₹{item.price} UNIT COST</p>
                         </div>
                      </div>
                      <div className="flex items-center gap-8">
                         <div className="flex items-center bg-black/40 rounded-2xl p-1.5 border border-white/5">
                            <button onClick={() => updateQty(item._id, -1)} className="p-2 text-red-400"><Minus size={18}/></button>
                            <span className="w-10 text-center font-black text-xl italic font-mono">{item.billQty}</span>
                            <button onClick={() => updateQty(item._id, 1)} className="p-2 text-green-400"><Plus size={18}/></button>
                         </div>
                         <p className="font-black text-2xl italic w-28 text-right font-mono">₹{item.price * item.billQty}</p>
                         <button onClick={() => setBillItems(billItems.filter(i => i._id !== item._id))} className="p-3 text-gray-700 hover:text-red-500"><Trash2 size={20}/></button>
                      </div>
                   </div>
                 ))}
                 {billItems.length === 0 && <div className="h-full flex items-center justify-center text-gray-800 font-black uppercase tracking-widest italic opacity-10">Manifest Empty</div>}
              </div>
           </div>
        </div>

        {/* SETTLEMENT PANEL */}
        <div className="col-span-4 space-y-6">
           <div className="bg-[#151515] p-8 rounded-[2.5rem] border border-white/5 h-full flex flex-col shadow-2xl">
              <div className="space-y-6 flex-1">
                 <div className="space-y-3">
                    <p className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">Customer Context</p>
                    <div className="relative">
                       <UserCheck className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                       <input 
                         type="text" 
                         placeholder="Customer Phone No..." 
                         className="w-full pl-12 pr-4 py-4 bg-black/40 border border-white/5 rounded-2xl text-sm font-bold outline-none"
                         value={customerSearch}
                         onChange={(e) => setCustomerSearch(e.target.value)}
                       />
                    </div>
                 </div>

                 <div className="space-y-3">
                    <p className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">Payment Protocol</p>
                    <div className="grid grid-cols-2 gap-3">
                       <button onClick={() => setPaymentMode("CASH")} className={`p-4 rounded-2xl border transition-all ${paymentMode === 'CASH' ? 'bg-indigo-600 border-indigo-600' : 'bg-white/5 border-white/10 text-gray-400'}`}>
                          <Banknote size={24} className="mx-auto mb-2"/> <p className="font-black text-[10px] uppercase text-center">Hard Cash</p>
                       </button>
                       <button onClick={() => setPaymentMode("UPI")} className={`p-4 rounded-2xl border transition-all ${paymentMode === 'UPI' ? 'bg-indigo-600 border-indigo-600' : 'bg-white/5 border-white/10 text-gray-400'}`}>
                          <CreditCard size={24} className="mx-auto mb-2"/> <p className="font-black text-[10px] uppercase text-center">UPI Sync</p>
                       </button>
                    </div>
                 </div>
              </div>

              <div className="bg-black/40 p-8 rounded-[2rem] border border-white/5 space-y-4">
                 <div className="flex justify-between items-center text-gray-500 font-bold uppercase text-[9px] tracking-widest font-mono">
                    <span>Registry Value</span>
                    <span className="text-white">₹{total}</span>
                 </div>
                 <div className="flex justify-between items-center text-gray-500 font-bold uppercase text-[9px] tracking-widest font-mono">
                    <span>System Tax (13%)</span>
                    <span className="text-indigo-400">₹{(total * 0.13).toFixed(0)}</span>
                 </div>
                 <div className="h-[1px] bg-white/5 my-2"></div>
                 <div className="flex justify-between items-end">
                    <span className="text-xs font-black uppercase text-gray-300">Total Payable</span>
                    <span className="text-6xl font-black text-indigo-500 italic leading-none font-mono">₹{(total * 1.13).toFixed(0)}</span>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

/* ================= INVOICE DESIGN ================= */
const InvoiceDesign = ({ items, total, customer, mode }) => {
  const date = new Date().toLocaleString("en-IN");
  const grandTotal = (total * 1.13).toFixed(2);

  return (
    <div className="p-12 bg-white text-black w-[800px] font-sans">
      <h1 className="text-4xl font-black mb-1 italic tracking-tighter uppercase">STOREBRAIN</h1>
      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.3em] mb-10 border-b pb-10 border-gray-100">Intelligent Inventory Receipt</p>
      <div className="flex justify-between mb-12">
         <div>
            <p className="text-[9px] font-black text-gray-400 uppercase mb-1 tracking-widest">Billed To</p>
            <p className="font-black uppercase italic text-lg">{customer?.name || "RETAIL GUEST"}</p>
         </div>
         <div className="text-right">
            <p className="text-[9px] font-black text-gray-400 uppercase mb-1 tracking-widest">Timestamp</p>
            <p className="font-black text-xs uppercase">{date}</p>
         </div>
      </div>
      <table className="w-full text-sm mb-12">
        <thead className="border-b-2 border-black text-[10px] font-black uppercase tracking-widest">
          <tr>
            <th className="py-4 text-left">Line Item Catalog</th>
            <th className="py-4 text-center">Unit</th>
            <th className="py-4 text-right">Price</th>
            <th className="py-4 text-right">Aggregate</th>
          </tr>
        </thead>
        <tbody>
          {items.map((i, idx) => (
            <tr key={idx} className="border-b border-gray-100 font-bold uppercase text-[11px]">
              <td className="py-4 italic">{i.name}</td>
              <td className="py-4 text-center">{i.billQty}</td>
              <td className="py-4 text-right font-mono">₹{i.price}</td>
              <td className="py-4 text-right font-mono">₹{i.price * i.billQty}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="text-right space-y-3 pt-6 border-t-2 border-black">
         <p className="text-gray-400 font-black uppercase text-[10px] tracking-widest">Net Value: ₹{total}</p>
         <h2 className="text-5xl font-black italic tracking-tighter uppercase leading-none">TOTAL: ₹{Math.round(grandTotal)}</h2>
         <p className="text-[9px] font-black text-indigo-600 uppercase tracking-widest pt-10">Powered by StoreBrain Intelligent Inventory v2.5</p>
      </div>
    </div>
  );
};

export default CounterBilling;