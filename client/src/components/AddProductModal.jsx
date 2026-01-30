import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { X, PackagePlus, Tag, ShieldCheck, UploadCloud, Edit3, Sparkles, Info, ListChecks, ArrowRight, ShoppingBag, Layers, Weight, Hash, IndianRupee, Boxes, Percent, Ruler } from 'lucide-react';

const AddProductModal = ({ isOpen, onClose, onProductAdded, editData }) => {
  const initialState = {
    name: '', category: '', brand: '', price: '', costPrice: '',
    quantity: '', unit: 'pcs', hsnCode: '0000', gstPercent: 0.18, 
    lowStockThreshold: 5, image: '', description: '',
    specs: { weight: '', material: '', keyFeatures: [] }
  };

  const [formData, setFormData] = useState(initialState);
  const [preview, setPreview] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    if (editData) {
      setFormData({ ...initialState, ...editData });
      setPreview(editData.image || null);
    } else {
      setFormData(initialState);
      setPreview(null);
    }
  }, [editData, isOpen]);

  if (!isOpen) return null;

  const handleAIEnhance = async () => {
    if (!formData.name) return alert("Please enter product name first");
    setAiLoading(true);
    try {
      const { data } = await api.post('/ai/generate', { 
        productName: formData.name, 
        category: formData.category, 
        brand: formData.brand,
        mode: 'enhance' 
      });
      
      const lines = data.content.split('\n').filter(l => l.trim() !== "");
      setFormData(prev => ({
        ...prev,
        description: lines[0] || "Premium quality e-commerce product.",
        specs: {
          ...prev.specs,
          keyFeatures: lines.slice(1, 4),
          weight: lines[4] || prev.specs.weight
        }
      }));
    } catch (err) { console.error("AI Error:", err); }
    finally { setAiLoading(false); }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
        setFormData({ ...formData, image: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editData) { await api.put(`/products/${editData._id}`, formData); } 
      else { await api.post('/products', formData); }
      onProductAdded(); 
      onClose(); 
    } catch (err) { alert("Error: " + (err.response?.data?.message || err.message)); }
  };

  const inputStyle = "w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-4 focus:ring-indigo-500/5 focus:bg-white outline-none transition-all text-sm font-bold text-slate-700";
  const labelStyle = "block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1";

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xl z-[100] flex justify-center items-center p-4 animate-in fade-in duration-300">
      <div className="bg-[#FBFBFB] w-full max-w-7xl h-[92vh] rounded-[4rem] shadow-2xl flex flex-col md:flex-row overflow-hidden border border-white/20">
        
        {/* 📝 LEFT PANE: FORM ENTRY */}
        <div className="flex-1 overflow-y-auto p-12 bg-white custom-scrollbar">
          <header className="flex justify-between items-center mb-12">
            <div className="flex items-center gap-5">
               <div className="p-4 bg-slate-900 text-white rounded-[1.5rem] shadow-2xl rotate-3 group-hover:rotate-0 transition-transform">{editData ? <Edit3 size={28}/> : <PackagePlus size={28}/>}</div>
               <div>
                  <h2 className="text-4xl font-black tracking-tighter uppercase italic leading-none">{editData ? 'Master Edit' : 'Add Product'}</h2>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mt-2">Inventory Ledger v3.0</p>
               </div>
            </div>
            <button onClick={onClose} className="p-4 bg-slate-50 hover:bg-red-50 hover:text-red-500 rounded-full transition-all group shadow-sm"><X size={24} className="group-hover:rotate-90 transition-transform"/></button>
          </header>

          <form onSubmit={handleSubmit} className="space-y-10">
            <div className="space-y-6">
              <div className="flex items-center gap-2 text-slate-900 mb-2 font-black uppercase text-xs italic tracking-widest"><div className="w-1.5 h-4 bg-indigo-600 rounded-full"></div> Core Identification</div>
              <div className="grid grid-cols-2 gap-6">
                <div className="col-span-2">
                    <label className={labelStyle}>Product Identity</label>
                    <input type="text" required className={inputStyle} value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} placeholder="Enter full product name..." />
                </div>
                <div>
                    <label className={labelStyle}>Market Category</label>
                    <input type="text" required className={inputStyle} value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})} placeholder="Electronics, Food, etc." />
                </div>
                <div>
                    <label className={labelStyle}>Brand Label</label>
                    <input type="text" className={inputStyle} value={formData.brand} onChange={(e) => setFormData({...formData, brand: e.target.value})} placeholder="Brand name" />
                </div>
              </div>
            </div>

            {/* AI SECTION */}
            <div className="bg-slate-900 p-10 rounded-[3.5rem] text-white shadow-2xl relative overflow-hidden group">
               <div className="relative z-10 space-y-8">
                  <div className="flex items-center justify-between">
                     <div className="flex items-center gap-3"><Sparkles className="text-yellow-400 fill-yellow-400 animate-pulse" size={24}/><span className="text-[12px] font-black uppercase tracking-[0.4em]">AI Synthesis Engine</span></div>
                     <button type="button" onClick={handleAIEnhance} disabled={aiLoading} className="bg-white text-slate-900 px-8 py-3 rounded-2xl text-[11px] font-black uppercase tracking-widest hover:bg-indigo-50 hover:scale-105 transition-all disabled:opacity-50 shadow-xl">
                        {aiLoading ? "Processing..." : "✨ Auto-Fill Metadata"}
                     </button>
                  </div>
                  <div className="relative">
                    <textarea 
                        className="w-full bg-white/5 border border-white/10 rounded-[2rem] p-6 text-sm placeholder-slate-500 outline-none h-32 font-bold focus:border-indigo-400/50 transition-all leading-relaxed"
                        placeholder="AI will generate high-conversion description here..."
                        value={formData.description}
                        onChange={(e) => setFormData({...formData, description: e.target.value})}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4 mt-4">
                     <div>
                        <label className="text-[9px] font-black text-slate-400 uppercase mb-2 block">Material Composition</label>
                        <input type="text" className="w-full bg-white/10 p-3 rounded-xl outline-none text-xs" value={formData.specs.material} onChange={(e) => setFormData({...formData, specs: {...formData.specs, material: e.target.value}})} placeholder="e.g. Organic Cotton" />
                     </div>
                     <div>
                        <label className="text-[9px] font-black text-slate-400 uppercase mb-2 block">Physical Weight</label>
                        <input type="text" className="w-full bg-white/10 p-3 rounded-xl outline-none text-xs" value={formData.specs.weight} onChange={(e) => setFormData({...formData, specs: {...formData.specs, weight: e.target.value}})} placeholder="e.g. 1.2kg" />
                     </div>
                  </div>
               </div>
               <Layers className="absolute -right-20 -bottom-20 text-white/5 rotate-12" size={400} />
            </div>

            {/* FINANCE & LOGIC */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="p-8 bg-slate-50 rounded-[3rem] border border-slate-100 space-y-6">
                   <label className={labelStyle}>Yield Configuration</label>
                   <div className="space-y-4">
                      <div className="flex items-center gap-4 bg-white p-5 rounded-2xl border border-slate-100 shadow-sm group/price">
                         <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600"><IndianRupee size={20}/></div>
                         <div className="flex-1">
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">Sale Price</p>
                            <input type="number" required className="w-full bg-transparent outline-none font-black text-2xl" value={formData.price} onChange={(e) => setFormData({...formData, price: e.target.value})} />
                         </div>
                      </div>
                      <div className="flex items-center gap-4 bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
                         <div className="w-12 h-12 bg-rose-50 rounded-xl flex items-center justify-center text-rose-600"><ShoppingBag size={20}/></div>
                         <div className="flex-1">
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">Cost Price</p>
                            <input type="number" className="w-full bg-transparent outline-none font-black text-xl" value={formData.costPrice} onChange={(e) => setFormData({...formData, costPrice: e.target.value})} />
                         </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="flex items-center gap-4 bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
                           <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600"><Percent size={18}/></div>
                           <div className="flex-1">
                              <p className="text-[8px] font-black text-slate-400 uppercase">GST %</p>
                              <input type="number" step="0.01" className="w-full bg-transparent outline-none font-black text-md" value={formData.gstPercent} onChange={(e) => setFormData({...formData, gstPercent: e.target.value})} />
                           </div>
                        </div>
                        <div className="flex items-center gap-4 bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
                           <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-slate-400"><Hash size={18}/></div>
                           <div className="flex-1">
                              <p className="text-[8px] font-black text-slate-400 uppercase">HSN</p>
                              <input type="text" className="w-full bg-transparent outline-none font-black text-md" value={formData.hsnCode} onChange={(e) => setFormData({...formData, hsnCode: e.target.value})} />
                           </div>
                        </div>
                      </div>
                   </div>
                </div>

                <div className="p-8 bg-indigo-50/50 rounded-[3rem] border border-indigo-100/50 space-y-6">
                   <label className={labelStyle}>Inventory Logic</label>
                   <div className="space-y-4">
                      <div className="flex items-center gap-4 bg-white p-5 rounded-2xl border border-indigo-100 shadow-sm">
                         <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg"><Boxes size={20}/></div>
                         <div className="flex-1 flex gap-2">
                            <div className="flex-1">
                                <p className="text-[9px] font-black text-indigo-400 uppercase tracking-tighter">Opening Qty</p>
                                <input type="number" required className="w-full bg-transparent outline-none font-black text-2xl text-indigo-600" value={formData.quantity} onChange={(e) => setFormData({...formData, quantity: e.target.value})} />
                            </div>
                            <div className="w-20 border-l border-slate-100 pl-4">
                                <p className="text-[9px] font-black text-slate-400 uppercase">Unit</p>
                                <input type="text" className="w-full bg-transparent outline-none font-black text-md" value={formData.unit} onChange={(e) => setFormData({...formData, unit: e.target.value})} />
                            </div>
                         </div>
                      </div>
                      <div className="flex items-center gap-4 bg-white/50 p-5 rounded-2xl border border-indigo-50">
                         <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center text-indigo-400"><ShieldCheck size={20}/></div>
                         <div className="flex-1">
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">Alert Threshold</p>
                            <input type="number" className="w-full bg-transparent outline-none font-black text-lg" value={formData.lowStockThreshold} onChange={(e) => setFormData({...formData, lowStockThreshold: e.target.value})} />
                         </div>
                      </div>
                   </div>
                </div>
            </div>

            <button type="submit" className="w-full py-8 bg-slate-900 text-white rounded-[2.5rem] font-black uppercase text-[12px] tracking-[0.5em] shadow-[0_30px_60px_rgba(0,0,0,0.2)] hover:bg-indigo-600 transition-all flex items-center justify-center gap-4 active:scale-95 group">
                {editData ? 'Sync Global Master' : 'Authorize to Inventory'} <ArrowRight size={24} className="group-hover:translate-x-2 transition-transform"/>
            </button>
          </form>
        </div>

        {/* 📱 RIGHT PANE: IMMERSIVE PREVIEW */}
        <div className="w-full md:w-[580px] bg-slate-50 p-8 flex flex-col items-center border-l border-slate-100 relative overflow-y-auto custom-scrollbar pt-0">
            <div className="w-full flex flex-col items-center pt-10 pb-20">
              <div className="w-full max-w-[390px] bg-white rounded-[4rem] shadow-[0_80px_120px_rgba(0,0,0,0.15)] p-7 space-y-7 border-[10px] border-slate-900 relative flex-shrink-0 transition-all duration-700 hover:shadow-[0_100px_140px_rgba(0,0,0,0.2)]">
                 <div className="absolute top-0 left-1/2 -translate-x-1/2 w-28 h-6 bg-slate-900 rounded-b-3xl"></div>
                 
                 <div className="w-full h-[300px] bg-slate-50 rounded-[3rem] overflow-hidden relative group border-2 border-dashed border-slate-200 mt-4 shadow-inner">
                    <input type="file" accept="image/*" className="hidden" id="prev-img-upload" onChange={handleImageChange} />
                    <label htmlFor="prev-img-upload" className="w-full h-full cursor-pointer flex items-center justify-center">
                       {preview ? (
                         <img src={preview} alt="p" className="w-full h-full object-cover p-2 rounded-[2.5rem] hover:scale-110 transition-transform duration-700" />
                       ) : (
                         <div className="flex flex-col items-center gap-4 text-center p-6">
                            <div className="p-6 bg-white rounded-3xl shadow-xl text-indigo-600 animate-bounce-slow"><UploadCloud size={52} /></div>
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-8 leading-relaxed">Drop high-fidelity product asset here</span>
                         </div>
                       )}
                    </label>
                 </div>

                 <div className="px-3 space-y-7 pb-4">
                    <div className="flex justify-between items-start">
                       <div className="max-w-[70%]">
                          <span className="bg-indigo-600 text-white text-[9px] font-black px-3 py-1.5 rounded-lg uppercase tracking-widest shadow-lg shadow-indigo-100">{formData.category || "GENERAL"}</span>
                          <h3 className="text-3xl font-black text-slate-900 tracking-tighter uppercase italic leading-none mt-4 truncate">{formData.name || "UNNAMED ITEM"}</h3>
                          <p className="text-[11px] font-bold text-slate-400 mt-3 uppercase tracking-widest flex items-center gap-2"><Tag size={14} className="text-indigo-500"/> {formData.brand || "ORIGINAL QUALITY"}</p>
                       </div>
                       <div className="text-right">
                          <p className="text-4xl font-black text-slate-900 tracking-tighter italic">₹{formData.price || "0"}</p>
                          <p className="text-[9px] font-black text-emerald-500 uppercase tracking-widest mt-1">Buy Now</p>
                       </div>
                    </div>

                    <div className="space-y-5 border-t border-slate-100 pt-7">
                       <div className="flex items-center gap-3 text-indigo-600"><Info size={18}/><span className="text-[11px] font-black uppercase tracking-[0.2em]">Product Intelligence</span></div>
                       <p className="text-sm text-slate-500 font-bold leading-relaxed italic opacity-80">
                          {formData.description || "The story of your product will materialize here based on neural engine synthesis..."}
                       </p>
                       
                       <div className="flex flex-wrap gap-2">
                          <div className="bg-slate-900 text-white text-[10px] font-black px-4 py-2 rounded-xl uppercase tracking-widest flex items-center gap-2 shadow-xl">Verified <ShieldCheck size={14} className="text-emerald-400"/></div>
                          {formData.specs.weight && <div className="bg-white border border-slate-100 text-slate-900 text-[10px] font-black px-4 py-2 rounded-xl uppercase tracking-widest flex items-center gap-2 shadow-sm"><Weight size={14}/> {formData.specs.weight}</div>}
                          {formData.specs.material && <div className="bg-white border border-slate-100 text-slate-900 text-[10px] font-black px-4 py-2 rounded-xl uppercase tracking-widest flex items-center gap-2 shadow-sm"><Layers size={14}/> {formData.specs.material}</div>}
                       </div>
                    </div>

                    <div className="w-full py-6 bg-indigo-600 text-white rounded-[2rem] font-black text-[12px] uppercase tracking-[0.3em] flex items-center justify-center gap-4 shadow-2xl shadow-indigo-200 hover:bg-indigo-700 transition-all">
                      Reservation active <ArrowRight size={18} />
                    </div>
                 </div>
              </div>
              <div className="my-14 w-1.5 h-16 bg-gradient-to-b from-indigo-500 to-transparent rounded-full flex-shrink-0 opacity-20"></div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default AddProductModal;