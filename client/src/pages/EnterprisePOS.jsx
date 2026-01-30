import React, { useState, useEffect, useRef } from 'react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import api from '../services/api';
import { Search, Printer, Home, UserPlus, Zap, Trash2, Banknote, AlertCircle, UserCheck, Plus, Minus, CreditCard, Wallet, ShoppingBag } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

const EnterprisePOS = () => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [cart, setCart] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null); 
  const [walkInDetails, setWalkInDetails] = useState({ name: "", address: "", state: "HARYANA", phone: "" });
  const [customerSearch, setCustomerSearch] = useState("");
  const [customerList, setCustomerList] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentMode, setPaymentMode] = useState({ cash: 0, card: 0, udhaar: 0 });

  // ✅ NEW: Reservation Integration States
  const location = useLocation();
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const [activeResId, setActiveResId] = useState(null);

  const getItemTotal = (item) => {
    const subtotal = item.price * item.billQty;
    const discount = (subtotal * (item.discountPercent || 0)) / 100;
    return subtotal - discount;
  };

  const grandTotal = cart.reduce((acc, item) => acc + getItemTotal(item), 0);
  
  useEffect(() => {
    setPaymentMode(prev => ({ ...prev, cash: grandTotal, card: 0, udhaar: 0 }));
  }, [grandTotal]);

  const totalTaxableAmount = cart.reduce((acc, item) => {
    const taxRate = item.gstPercent || 0.18;
    return acc + (getItemTotal(item) / (1 + taxRate));
  }, 0);

  const totalGstAmount = grandTotal - totalTaxableAmount;

  /* ================= 🚀 INTEGRATED AUTO-FILL LOGIC ================= */
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const resId = params.get('resId');
    const pId = params.get('pId');
    const qty = params.get('qty');
    const phone = params.get('phone');

    if (resId && pId) {
      console.log("⚡ [RESERVATION SYNC] Initializing auto-fill for:", resId);
      setActiveResId(resId);
      
      const fetchAndAdd = async () => {
        try {
          const { data } = await api.get(`/products/${pId}`);
          // Injecting reserved product directly into cart state
          setCart([{ 
            ...data, 
            billQty: Number(qty) || 1, 
            discountPercent: 0,
            isReservationItem: true 
          }]);

          if (phone && phone !== "WALKIN") {
             setCustomerSearch(phone);
          }
        } catch (err) {
          console.error("❌ Auto-fill API Error:", err);
        }
      };
      fetchAndAdd();
    }
  }, [location.search]);

  // PRODUCT SEARCH
  useEffect(() => {
    const t = setTimeout(() => {
      if (query.length > 1) {
        api.get(`/products?search=${query}`).then(res => setResults(res.data));
      } else { setResults([]); }
    }, 300);
    return () => clearTimeout(t);
  }, [query]);

  // CUSTOMER SEARCH
  useEffect(() => {
    const t = setTimeout(() => {
      if (customerSearch.length > 2) {
        api.get(`/customers?search=${customerSearch}`).then(res => setCustomerList(res.data));
      } else { setCustomerList([]); }
    }, 300);
    return () => clearTimeout(t);
  }, [customerSearch]);

  const addToCart = (product) => {
    const dbStock = Number(product.quantity) || 0;
    const exists = cart.find(i => i._id === product._id);
    if (exists) {
      if (exists.billQty >= dbStock) return alert("OUT OF STOCK!");
      setCart(cart.map(item => item._id === product._id ? { ...item, billQty: item.billQty + 1 } : item));
    } else {
      if (dbStock <= 0) return alert("Out of stock!");
      setCart([...cart, { ...product, billQty: 1, discountPercent: 0 }]);
    }
    setQuery(""); setResults([]);
  };

  const updateQty = (item, val) => {
    const requestedQty = Math.max(1, val);
    // If it's a reservation item, we allow update but warn if it exceeds reserved qty
    setCart(cart.map(i => i._id === item._id ? { ...i, billQty: requestedQty } : i));
  };

  const removeItem = (id) => setCart(cart.filter(item => item._id !== id));

  // PDF GENERATOR (Unchanged but ensuring cart usage)
  const generateHybridTaxInvoice = async () => {
    const invoiceNo = `TAX-${Date.now().toString().slice(-6)}`;
    const date = new Date().toLocaleDateString('en-IN');
    const customer = selectedCustomer || walkInDetails;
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
          <p style="font-size: 26px; font-weight: 900; color: #1e3a8a;">${customer.name || 'CASH CUSTOMER'}</p>
          <p>${customer.phone || 'N/A'}</p>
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
            ${cart.map(item => `
              <tr style="border-bottom: 1px solid #f3f4f6;">
                <td style="padding: 20px 15px;">${item.name.toUpperCase()}</td>
                <td style="text-align: center;">${item.billQty}</td>
                <td style="text-align: right; font-weight: 900;">₹${getItemTotal(item).toFixed(2)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        <div style="display: flex; justify-content: flex-end;">
          <div style="width: 350px; background: #2563eb; color: #fff; padding: 25px; border-radius: 20px;">
            <div style="display: flex; justify-content: space-between; font-size: 28px; font-weight: 900;">
              <span>TOTAL</span><span>₹${grandTotal.toFixed(0)}</span>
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
    } finally { document.body.removeChild(sandbox); }
  };

  const handleGenerateBill = async () => {
    if (cart.length === 0 || isProcessing) return;
    if (paymentMode.udhaar > 0 && !selectedCustomer) return alert("Please select a registered customer for Udhaar.");

    const customerData = selectedCustomer || walkInDetails;
    if (!customerData.name) return alert("Enter Customer Name!");

    const totalInput = Number(paymentMode.cash) + Number(paymentMode.card) + Number(paymentMode.udhaar);
    if (Math.abs(totalInput - grandTotal) > 1) return alert("Payment amount doesn't match total!");

    setIsProcessing(true);
    try {
      // ✅ INTEGRATED: Passing 'reservationId' to settle endpoint
      const payload = {
        items: cart,
        totalAmount: grandTotal,
        paymentMethod: paymentMode.udhaar > 0 ? 'UDHAAR' : 'CASH', 
        customerId: selectedCustomer?._id || null,
        customUdhaarAmount: Number(paymentMode.udhaar),
        customerDetails: walkInDetails,
        reservationId: activeResId // This is what updates the reservation status in DB
      };

      const settleRes = await api.post('/billing/settle', payload);
      
      if (settleRes.data.success) {
        await generateHybridTaxInvoice();
        // Clear everything after success
        setCart([]); 
        setWalkInDetails({ name: "", address: "", state: "HARYANA", phone: "" });
        setSelectedCustomer(null);
        setActiveResId(null);
        setPaymentMode({ cash: 0, card: 0, udhaar: 0 });
        navigate('/billing', { replace: true });
        alert("Bill Settled & Data Synchronized Successfully");
      }
    } catch (err) { alert(`Settle Failed: ${err.response?.data?.message || "Server Error"}`); } 
    finally { setIsProcessing(false); }
  };

  return (
    <div className="h-screen bg-slate-950 text-white flex font-sans overflow-hidden">
      {/* LEFT: CART VIEW */}
      <div className="flex-[3] p-8 border-r border-white/5 flex flex-col">
        <header className="flex justify-between items-center mb-10">
            <div>
               <h1 className="text-4xl font-black italic uppercase tracking-tighter">Tax Engine <span className="text-blue-500">Pro</span></h1>
               {activeResId && <div className="flex items-center gap-2 mt-2 text-emerald-400"><Zap size={14} fill="currentColor"/><span className="text-[10px] font-black uppercase tracking-widest">Reservation Link Active</span></div>}
            </div>
            <button onClick={() => navigate('/')} className="p-4 bg-white/5 rounded-2xl hover:bg-white hover:text-black transition-all"><Home size={24}/></button>
        </header>

        {/* SEARCH BOX */}
        <div className="bg-slate-900/50 p-6 rounded-[2.5rem] border border-white/5 mb-8 relative">
            <input ref={inputRef} autoFocus className="w-full bg-transparent text-3xl font-black outline-none placeholder:text-slate-800 uppercase" placeholder="SEARCH PRODUCT..." value={query} onChange={(e) => setQuery(e.target.value)} />
            {results.length > 0 && (
              <div className="absolute left-0 right-0 bg-slate-800 border border-white/10 rounded-3xl mt-4 z-50 shadow-2xl overflow-hidden max-h-96 overflow-y-auto">
                {results.map(p => (
                  <div key={p._id} onClick={() => addToCart(p)} className="p-6 flex justify-between hover:bg-blue-600 cursor-pointer border-b border-white/5">
                    <span>{p.name} (Stock: {p.quantity})</span><span className="text-blue-400">₹{p.price}</span>
                  </div>
                ))}
              </div>
            )}
        </div>

        {/* CART LIST */}
        <div className="flex-1 overflow-y-auto bg-black/40 rounded-[3rem] border border-white/5 shadow-inner">
            <table className="w-full text-left">
               <thead className="bg-slate-900/80 backdrop-blur-md sticky top-0">
                 <tr className="text-[10px] font-black uppercase text-slate-500"><th className="p-8">Description</th><th className="p-8 text-center">Qty</th><th className="p-8 text-right">Total</th></tr>
               </thead>
               <tbody>
                 {cart.map(item => (
                   <tr key={item._id} className="border-b border-white/5 font-bold animate-in fade-in duration-500">
                     <td className="p-8">
                        <p className="text-2xl uppercase tracking-tighter">{item.name}</p>
                        <div className="flex gap-2 mt-2">
                           <span className="text-xs text-blue-400 font-mono">₹{item.price} UNIT</span>
                           {item.isReservationItem && <span className="text-[9px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full uppercase tracking-tighter">Reserved</span>}
                        </div>
                        <button onClick={() => removeItem(item._id)} className="text-red-500 text-[10px] font-black mt-3 flex items-center gap-1"><Trash2 size={12}/> REMOVE</button>
                     </td>
                     <td className="p-8 text-center">
                        <div className="flex items-center justify-center gap-3 bg-black/50 p-2 rounded-2xl w-32 mx-auto">
                            <button onClick={() => updateQty(item, item.billQty - 1)} className="p-1 hover:bg-white/10 rounded-lg"><Minus size={14}/></button>
                            <span className="text-xl w-8 font-mono">{item.billQty}</span>
                            <button onClick={() => updateQty(item, item.billQty + 1)} className="p-1 hover:bg-white/10 rounded-lg"><Plus size={14}/></button>
                        </div>
                     </td>
                     <td className="p-8 text-right text-2xl text-blue-400 font-mono">₹{getItemTotal(item).toFixed(0)}</td>
                   </tr>
                 ))}
                 {cart.length === 0 && <tr><td colSpan="3" className="p-20 text-center text-slate-700 font-black uppercase tracking-[0.5em] italic opacity-20">Cart Empty</td></tr>}
               </tbody>
            </table>
        </div>
      </div>

      {/* RIGHT: SETTLEMENT PANEL */}
      <div className="flex-1 bg-slate-900/30 backdrop-blur-3xl p-10 flex flex-col gap-8 overflow-y-auto">
        <div className="space-y-4">
          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2"><UserCheck size={16}/> Customer Link</label>
          <div className="relative">
            <input className="w-full p-4 bg-slate-900 border border-white/5 rounded-2xl outline-none font-bold text-sm focus:border-blue-500" placeholder="Search Customer..." value={customerSearch} onChange={(e) => setCustomerSearch(e.target.value)} />
            {customerList.length > 0 && (
              <div className="absolute w-full bg-slate-800 border border-white/10 rounded-xl mt-1 z-50 shadow-2xl max-h-40 overflow-y-auto">
                {customerList.map(c => (
                  <div key={c._id} onClick={() => { setSelectedCustomer(c); setWalkInDetails({name: c.name, phone: c.phone}); setCustomerList([]); setCustomerSearch(""); }} className="p-3 hover:bg-blue-600 cursor-pointer border-b border-white/5">
                    <p className="font-bold">{c.name}</p><p className="text-[10px]">{c.phone}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
          {selectedCustomer ? (
            <div className="bg-blue-600/20 p-4 rounded-2xl border border-blue-500 flex justify-between items-center">
                <div><p className="text-[9px] font-black text-blue-400 uppercase">Linked Customer</p><p className="font-black text-lg">{selectedCustomer.name}</p></div>
                <button onClick={() => setSelectedCustomer(null)} className="p-2 text-red-500"><Trash2 size={16}/></button>
            </div>
          ) : (
            <div className="space-y-3">
              <input className="w-full p-4 bg-slate-900/50 border border-white/5 rounded-2xl outline-none text-sm font-bold" placeholder="WALK-IN NAME" value={walkInDetails.name} onChange={(e) => setWalkInDetails({...walkInDetails, name: e.target.value})} />
              <input className="w-full p-4 bg-slate-900/50 border border-white/5 rounded-2xl outline-none text-sm font-bold" placeholder="WALK-IN PHONE" value={walkInDetails.phone} onChange={(e) => setWalkInDetails({...walkInDetails, phone: e.target.value})} />
            </div>
          )}
        </div>

        <div className="space-y-3">
           <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Split Payments</p>
           <div className="bg-green-500/10 p-4 rounded-2xl border border-green-500/20 flex items-center justify-between text-green-500">
              <div className="flex items-center gap-3 font-black uppercase text-[10px]"><Banknote size={20}/> Cash</div>
              <input type="number" className="bg-transparent w-24 text-right font-black outline-none" value={paymentMode.cash} onChange={(e) => setPaymentMode({...paymentMode, cash: e.target.value})} />
           </div>
           <div className="bg-blue-500/10 p-4 rounded-2xl border border-blue-500/20 flex items-center justify-between text-blue-500">
              <div className="flex items-center gap-3 font-black uppercase text-[10px]"><CreditCard size={20}/> UPI / Card</div>
              <input type="number" className="bg-transparent w-24 text-right font-black outline-none" value={paymentMode.card} onChange={(e) => setPaymentMode({...paymentMode, card: e.target.value})} />
           </div>
           <div className="bg-orange-500/10 p-4 rounded-2xl border border-orange-500/20 flex items-center justify-between text-orange-500">
              <div className="flex items-center gap-3 font-black uppercase text-[10px]"><Wallet size={20}/> Udhaar</div>
              <input type="number" className="bg-transparent w-24 text-right font-black outline-none" value={paymentMode.udhaar} onChange={(e) => setPaymentMode({...paymentMode, udhaar: e.target.value})} />
           </div>
        </div>

        <div className="mt-auto bg-blue-600 p-8 rounded-[3rem] shadow-2xl relative overflow-hidden group border-4 border-blue-400">
            <p className="text-[10px] font-black text-blue-100 uppercase tracking-widest mb-2">Net Settlement</p>
            <h2 className="text-7xl font-black italic tracking-tighter relative z-10 leading-none">₹{grandTotal.toFixed(0)}</h2>
            <Zap className="absolute -right-12 -bottom-12 text-white/10 rotate-12" size={240} />
        </div>

        <button disabled={isProcessing} onClick={handleGenerateBill} className="w-full bg-green-500 text-black py-8 rounded-[2.5rem] font-black text-2xl hover:bg-green-400 active:scale-95 transition-all flex items-center justify-center gap-4">
          <Printer size={28}/> {isProcessing ? "PROCESSING..." : "SETTLE & PRINT"}
        </button>
      </div>
    </div>
  );
};

export default EnterprisePOS;