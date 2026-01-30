import React, { useEffect, useState, useRef } from 'react';
import api from '../services/api';
import { 
  Search, Phone, CheckCircle2, Hash, Package, Loader2, ArrowRight, 
  Trash2, ShoppingBag, ShoppingCart, CalendarCheck, Clock, Tag, Calendar, 
  X, FileText, User, CreditCard, Banknote, ShieldCheck, Zap, Globe, Store, TrendingUp
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const Reservations = () => {
  const [dataList, setDataList] = useState([]);
  const [viewMode, setViewMode] = useState("ORDERS"); 
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDate, setSelectedDate] = useState(""); 
  const [loading, setLoading] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => { fetchContent(); }, [viewMode]);

  const fetchContent = async () => {
    setLoading(true);
    const sourceParam = viewMode === "ORDERS" ? "POS" : "CUSTOMER_APP";
    try {
      const { data } = await api.get(`/reservations?source=${sourceParam}`);
      setDataList(data);
    } catch (err) {
      console.error(`[FE] API Error:`, err);
    } finally {
      setLoading(false);
    }
  };

  // ✅ CORRECTED ANALYTICS LOGIC
  // Logic: Agar Claim Code 'SB-' se start ho raha hai, toh source App hai.
  const stats = dataList.reduce((acc, curr) => {
    const yieldAmount = curr.quantity * (curr.priceAtSale || 0);
    const isAppOrder = curr.claimCode?.startsWith("SB-"); // ⚡ Proof check

    if (isAppOrder) {
      acc.appTotal += yieldAmount;
      acc.appOrders += 1;
    } else {
      acc.posTotal += yieldAmount;
      acc.posOrders += 1;
    }
    return acc;
  }, { posTotal: 0, appTotal: 0, posOrders: 0, appOrders: 0 });

  const handleRedownload = async (res) => {
    if (!res) return;
    setIsDownloading(true);
    const invoiceNo = res.claimCode || `TAX-${Date.now().toString().slice(-6)}`;
    const date = new Date(res.createdAt).toLocaleDateString('en-IN');
    const sandbox = document.createElement('div');
    sandbox.style.position = 'fixed'; sandbox.style.left = '-3000px'; sandbox.style.width = '900px';
    sandbox.innerHTML = `
      <div style="padding: 60px; font-family: 'Helvetica', Arial, sans-serif; color: #000; background: white;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 40px;">
          <div>
            <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 20px;">
              <div style="background: #2563eb; color: white; padding: 12px 18px; border-radius: 12px; font-weight: 900; font-style: italic; font-size: 28px;">Fes</div>
              <h1 style="color: #1e3a8a; margin: 0; font-size: 32px; font-weight: 900; text-transform: uppercase; letter-spacing: -1px;">Festrol Corpo Ltd.</h1>
            </div>
            <p>GSTIN: 24GBUPS8294D1ZT</p>
          </div>
          <div style="text-align: right;">
            <h2 style="color: #f3f4f6; font-size: 70px; margin: 0; font-weight: 100;">INVOICE</h2>
            <p>#${invoiceNo} | Date: ${date}</p>
          </div>
        </div>
        <div style="margin-bottom: 40px; border-left: 10px solid #f3f4f6; padding-left: 30px;">
          <h3 style="color: #9ca3af; font-size: 11px; text-transform: uppercase; letter-spacing: 2px;">Bill to</h3>
          <p style="font-size: 26px; font-weight: 900; color: #1e3a8a;">${res.customerPhone || 'CASH CUSTOMER'}</p>
        </div>
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 40px;">
          <thead>
            <tr style="background: #f9fafb; border-top: 2px solid #000; border-bottom: 2px solid #000;">
              <th style="padding: 15px; text-align: left;">DESCRIPTION</th>
              <th style="text-align: center;">QTY</th>
              <th style="text-align: right;">TOTAL</th>
            </tr>
          </thead>
          <tbody>
            <tr style="border-bottom: 1px solid #f3f4f6;">
              <td style="padding: 20px 15px;">${(res.product?.name || "Sold Item").toUpperCase()}</td>
              <td style="text-align: center;">${res.quantity}</td>
              <td style="text-align: right; font-weight: 900;">₹${(res.quantity * (res.priceAtSale || 0)).toFixed(2)}</td>
            </tr>
          </tbody>
        </table>
        <div style="display: flex; justify-content: flex-end;">
          <div style="width: 350px; background: #2563eb; color: #fff; padding: 25px; border-radius: 20px;">
            <div style="display: flex; justify-content: space-between; font-size: 28px; font-weight: 900;">
              <span>TOTAL</span><span>₹${(res.quantity * (res.priceAtSale || 0)).toFixed(0)}</span>
            </div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(sandbox);
    try {
      const canvas = await html2canvas(sandbox, { scale: 3, useCORS: true });
      const pdf = new jsPDF('p', 'mm', 'a4');
      pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, 210, (canvas.height * 210) / canvas.width);
      pdf.save(`TaxInvoice_${invoiceNo}.pdf`);
    } finally {
      document.body.removeChild(sandbox);
      setIsDownloading(false);
    }
  };

  const handleComplete = async (res) => {
    if (res.status === 'ready-to-bill') {
      navigate(`/billing?resId=${res._id}&pId=${res.product?._id}&qty=${res.quantity}&phone=${res.customerPhone}`);
      return;
    }
    try {
      const { data } = await api.patch(`/reservations/${res._id}/complete`);
      if (data.redirectData) {
        navigate(`/billing?resId=${data.redirectData.reservationId}&pId=${data.redirectData.productId}&qty=${data.redirectData.quantity}&phone=${data.redirectData.customerPhone}`);
      } else { fetchContent(); }
    } catch (err) { alert("Error updating status"); }
  };

  const filtered = dataList.filter(res => {
    const matchesSearch = res.claimCode?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         res.customerPhone?.includes(searchTerm);
    if (!selectedDate) return matchesSearch;
    const resDate = new Date(res.createdAt).toISOString().split('T')[0];
    return matchesSearch && resDate === selectedDate;
  });

  return (
    <div className="max-w-[1400px] mx-auto p-4 pb-20 text-slate-900 bg-slate-50/30 min-h-screen">
      
      {/* --- 📊 REAL-TIME SNAPSHOT STATS (FIXED SOURCES) --- */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10 animate-in fade-in slide-in-from-top-4 duration-700">
        <div className="bg-white p-6 rounded-[2.5rem] border border-slate-200 shadow-sm flex items-center gap-6">
          <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-200"><TrendingUp size={28}/></div>
          <div><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Yield</p><h2 className="text-3xl font-black tracking-tighter">₹{(stats.posTotal + stats.appTotal).toLocaleString()}</h2></div>
        </div>
        <div className="bg-white p-6 rounded-[2.5rem] border border-slate-200 shadow-sm flex items-center gap-6">
          <div className="w-14 h-14 bg-slate-900 rounded-2xl flex items-center justify-center text-white shadow-lg"><Store size={28}/></div>
          <div><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Store Revenue (Pure POS)</p><h2 className="text-3xl font-black tracking-tighter">₹{stats.posTotal.toLocaleString()} <span className="text-xs text-slate-300 font-bold">({stats.posOrders})</span></h2></div>
        </div>
        <div className="bg-white p-6 rounded-[2.5rem] border border-slate-200 shadow-sm flex items-center gap-6 border-l-4 border-l-indigo-500">
          <div className="w-14 h-14 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center shadow-sm"><Globe size={28}/></div>
          <div><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">App Earnings (SB Code)</p><h2 className="text-3xl font-black tracking-tighter">₹{stats.appTotal.toLocaleString()} <span className="text-xs text-slate-300 font-bold">({stats.appOrders})</span></h2></div>
        </div>
      </div>

      <header className="flex flex-col lg:flex-row justify-between items-center mb-10 gap-6 bg-white/80 backdrop-blur-md p-6 rounded-[2.5rem] border border-slate-200 shadow-xl sticky top-4 z-40">
        <div className="bg-slate-100 p-1.5 rounded-2xl flex gap-1 border">
           <button onClick={() => setViewMode("ORDERS")} className={`px-8 py-3 rounded-xl font-black text-[10px] uppercase tracking-[0.15em] transition-all flex items-center gap-2 ${viewMode === "ORDERS" ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'}`}>
            <ShoppingCart size={14} /> Orders
           </button>
           <button onClick={() => setViewMode("RESERVATIONS")} className={`px-8 py-3 rounded-xl font-black text-[10px] uppercase tracking-[0.15em] transition-all flex items-center gap-2 ${viewMode === "RESERVATIONS" ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'}`}>
            <CalendarCheck size={14} /> Reservations
           </button>
        </div>

        <div className="flex flex-wrap items-center gap-4 w-full lg:w-auto">
          <div className="relative flex-1 lg:w-48 group">
            <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={16} />
            <input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-bold text-xs" />
          </div>
          <div className="relative flex-[2] lg:w-80 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input type="text" placeholder={`Search Code or Phone...`} className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-bold text-sm" onChange={(e) => setSearchTerm(e.target.value)} />
          </div>
        </div>
      </header>

      <div className="w-full space-y-6">
        {loading ? (
          <div className="flex flex-col items-center justify-center p-40 gap-4"><Loader2 className="animate-spin text-blue-600" size={48} /><p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Syncing Intelligence...</p></div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {filtered.length > 0 ? filtered.map((res) => (
              <div key={res._id} className="group relative bg-white rounded-[2.5rem] border border-slate-200 flex flex-col md:flex-row overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-500 hover:-translate-y-1">
                
                {/* 1. PRODUCT PREVIEW */}
                <div className="w-full md:w-56 h-64 md:h-auto bg-slate-50 flex-shrink-0 relative border-b md:border-b-0 md:border-r border-slate-100 p-4">
                  <div className="w-full h-full rounded-[1.5rem] overflow-hidden bg-white border border-slate-100 relative group-hover:scale-[1.02] transition-transform duration-500">
                    {res.product?.image ? <img src={res.product.image} className="w-full h-full object-cover" alt="item" /> : <div className="w-full h-full flex items-center justify-center text-slate-200"><ShoppingBag size={64} strokeWidth={1} /></div>}
                    <div className="absolute top-3 left-3 bg-slate-900/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10 shadow-lg z-10"><p className="text-[10px] font-black text-white italic tracking-tighter">#{res.claimCode || 'N/A'}</p></div>
                  </div>
                </div>

                {/* 2. ORDER CORE INFO */}
                <div className="flex-1 p-8 flex flex-col justify-between">
                   <div className="flex flex-col lg:flex-row justify-between items-start gap-4">
                     <div>
                        <div className="flex items-center gap-2 mb-2">
                          {/* ✅ CORRECTED SOURCE BADGES BASED ON CODE PREFIX */}
                          <span className={`text-[8px] font-black px-2 py-1 rounded-md uppercase tracking-widest shadow-sm flex items-center gap-1 ${res.claimCode?.startsWith("SB-") ? 'bg-blue-600 text-white' : 'bg-slate-900 text-white'}`}>
                            {res.claimCode?.startsWith("SB-") ? <Globe size={10}/> : <Store size={10}/>} 
                            {res.claimCode?.startsWith("SB-") ? 'APP SOURCE' : 'STORE SOURCE'}
                          </span>
                          {res.status === 'picked-up' && <span className="text-[8px] font-black bg-emerald-100 text-emerald-600 px-2 py-1 rounded-md uppercase tracking-widest border border-emerald-200 flex items-center gap-1"><ShieldCheck size={10}/> VERIFIED SALE</span>}
                        </div>
                        <h3 className="font-black text-3xl tracking-tighter uppercase italic leading-none text-slate-800 mb-2 group-hover:text-blue-600 transition-colors">{res.product?.name || "Inventory Item"}</h3>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">{res.product?.category || "General Catalog"}</p>
                     </div>
                     <div className="flex flex-col items-end">
                        <p className="text-4xl font-black text-blue-600 italic tracking-tighter leading-none">x{res.quantity}</p>
                        <p className="text-[10px] font-black text-slate-400 uppercase mt-2">Sale Volume</p>
                     </div>
                   </div>

                   <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 border-t border-slate-100 pt-6 mt-6 bg-slate-50/50 -mx-8 px-8 pb-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-slate-400"><Clock size={14}/><span className="text-[9px] font-black uppercase tracking-widest">Sale Timestamp</span></div>
                        <p className="text-xs font-bold text-slate-700">{new Date(res.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-slate-400"><Phone size={14}/><span className="text-[9px] font-black uppercase tracking-widest">Customer ID</span></div>
                        <div className="flex items-center gap-2">
                          <p className="text-xs font-black text-slate-900 tracking-tighter">{res.customerPhone}</p>
                          <div className="h-4 w-4 rounded-full bg-emerald-500 flex items-center justify-center border-2 border-white shadow-sm" title="Verified Customer Link">
                            <Zap size={8} className="text-white" fill="currentColor"/>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-slate-400"><Banknote size={14}/><span className="text-[9px] font-black uppercase tracking-widest">Financial Yield</span></div>
                        <p className="text-xs font-black text-emerald-600 italic">₹{(res.quantity * (res.priceAtSale || 0)).toLocaleString()} <span className="text-[8px] opacity-60">AGGREGATE</span></p>
                      </div>
                   </div>
                </div>

                {/* 3. ACTION ENGINE */}
                <div className="p-8 md:border-l border-slate-100 flex flex-row md:flex-col justify-center items-center gap-4 bg-slate-50/30 w-full md:w-32">
                   {res.status === 'picked-up' ? (
                     <button onClick={() => handleRedownload(res)} className="w-16 h-16 bg-white text-blue-600 border border-slate-200 rounded-[1.5rem] flex items-center justify-center hover:bg-blue-600 hover:text-white transition-all shadow-lg active:scale-90" title="Get Snapshot Invoice">
                        <FileText size={28} strokeWidth={2.5} />
                     </button>
                   ) : (
                     <button onClick={() => handleComplete(res)} className="w-16 h-16 bg-slate-900 text-white rounded-[1.5rem] flex items-center justify-center hover:bg-blue-600 shadow-xl active:scale-95 group/btn">
                        <ArrowRight size={32} strokeWidth={3} className="group-hover/btn:translate-x-1 transition-transform" />
                     </button>
                   )}
                </div>
              </div>
            )) : <div className="text-center p-32 bg-white rounded-[3rem] border border-dashed border-slate-300"><div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-200"><Package size={40} /></div><h3 className="text-xl font-black text-slate-800 uppercase italic mb-2 tracking-tighter">Manifest Empty</h3><p className="text-slate-400 font-bold text-xs uppercase tracking-widest">No matching records found</p></div>}
          </div>
        )}
      </div>
    </div>
  );
};

export default Reservations;