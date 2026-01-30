import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { ArrowLeft, ShieldCheck, Weight, Zap, Star, Globe, Package, RotateCcw, Truck, CheckCircle2, Clock, ArrowRight } from 'lucide-react';
import ReserveModal from '../components/ReserveModal'; // ✅ MODAL IMPORT

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isReserveOpen, setIsReserveOpen] = useState(false); // ✅ RESERVE STATE

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const { data } = await api.get(`/products/${id}`);
        setProduct(data);
        setLoading(false);
      } catch (err) { navigate('/inventory'); }
    };
    fetchDetail();
  }, [id, navigate]);

  if (loading) return <div className="h-screen flex items-center justify-center bg-white animate-pulse"><p className="font-black uppercase tracking-widest">Loading SKU Data...</p></div>;

  return (
    <div className="min-h-screen bg-[#FBFBFB] pb-20 font-sans text-slate-900">
      {/* 1. TOP NAV BAR */}
      <nav className="bg-white/80 backdrop-blur-md sticky top-0 z-50 border-b border-slate-100 px-6 py-4 flex justify-between items-center">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 font-black uppercase text-[10px] tracking-widest text-slate-400 hover:text-black transition-all">
          <ArrowLeft size={16} /> Catalog
        </button>
        <span className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.2em]">{product.brand || 'Original Selection'}</span>
      </nav>

      <main className="max-w-7xl mx-auto px-6 pt-12">
        <div className="flex flex-col lg:flex-row gap-16">
          
          {/* 2. IMAGE SECTION (Clean Boxed) */}
          <div className="w-full lg:w-[45%]">
            <div className="bg-white rounded-[3.5rem] p-10 border border-slate-100 shadow-xl aspect-square flex items-center justify-center overflow-hidden relative">
               <div className="absolute top-6 left-6 bg-emerald-500 text-white px-4 py-2 rounded-2xl font-black text-[9px] uppercase tracking-widest z-10 shadow-lg">Premium</div>
               {product.image ? <img src={product.image} className="w-full h-full object-contain" alt={product.name} /> : <Package size={120} className="text-slate-100" />}
            </div>
          </div>

          {/* 3. CONTENT SECTION (Structured) */}
          <div className="w-full lg:w-[55%] space-y-10">
            <div className="space-y-4">
              <span className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.3em] bg-indigo-50 px-4 py-1.5 rounded-full border border-indigo-100">{product.category}</span>
              <h1 className="text-5xl lg:text-7xl font-black tracking-tighter uppercase italic leading-[0.85] text-slate-900">{product.name}</h1>
              <div className="flex items-center gap-4 pt-2">
                 <div className="flex text-amber-400 gap-0.5"><Star size={14} fill="currentColor"/> <Star size={14} fill="currentColor"/> <Star size={14} fill="currentColor"/> <Star size={14} fill="currentColor"/> <Star size={14} fill="currentColor"/></div>
                 <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Verified Merchant Supply</span>
              </div>
            </div>

            {/* Pricing Section */}
            <div className="flex items-center gap-10 bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
               <div>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Selling Price</p>
                  <h2 className="text-6xl font-black text-slate-900 tracking-tighter">₹{product.price}</h2>
               </div>
               <div className="h-14 w-[1px] bg-slate-100"></div>
               <div>
                  <p className="text-[9px] font-black text-emerald-600 uppercase tracking-widest mb-1">Availability</p>
                  <p className="text-2xl font-black text-slate-900 italic uppercase">{product.quantity > 0 ? `${product.quantity} units` : 'Registry Out'}</p>
               </div>
            </div>

            {/* Feature Boxes */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
               <MiniCard icon={<Truck size={18}/>} label="FLEET" title="RAPID SHIP" />
               <MiniCard icon={<RotateCcw size={18}/>} label="REGISTRY" title="EASY RESET" />
               <MiniCard icon={<Weight size={18}/>} label="NET" title={product.specs?.weight || '1 UNIT'} />
               <MiniCard icon={<ShieldCheck size={18}/>} label="STATUS" title="CERTIFIED" />
            </div>

            {/* ✅ UPDATED ACTION: RESERVE BUTTON */}
            <div className="flex flex-col sm:flex-row gap-4 pt-6">
               <button 
                 onClick={() => setIsReserveOpen(true)}
                 className="flex-[2] py-9 bg-slate-900 text-white rounded-[2.5rem] font-black uppercase text-xs tracking-[0.4em] shadow-2xl hover:bg-indigo-600 transition-all flex items-center justify-center gap-4 group active:scale-95"
               >
                  Reserve & Collect <Clock size={20} />
               </button>
               <button className="flex-1 py-9 bg-white text-slate-900 border border-slate-200 rounded-[2.5rem] font-black uppercase text-[9px] tracking-widest hover:bg-slate-50 transition-all shadow-sm">Add to Registry</button>
            </div>

            {/* Description */}
            <div className="space-y-4">
               <h3 className="font-black uppercase text-[10px] tracking-widest text-slate-400 italic">The Catalog Narrative</h3>
               <p className="text-xl text-slate-500 font-medium italic leading-relaxed">{product.description || "Every detail is meticulously curated to deliver an unparalleled experience."}</p>
            </div>
          </div>
        </div>
      </main>

      {/* ✅ RESERVE MODAL OVERLAY */}
      {isReserveOpen && (
        <ReserveModal product={product} onClose={() => setIsReserveOpen(false)} />
      )}
    </div>
  );
};

// Mini Spec Card Component
const MiniCard = ({ icon, label, title }) => (
  <div className="p-5 bg-white border border-slate-100 rounded-3xl flex flex-col items-center justify-center hover:shadow-lg transition-all h-28">
     <div className="text-indigo-600 mb-2">{icon}</div>
     <span className="text-[7px] font-black text-slate-400 uppercase tracking-widest">{label}</span>
     <span className="text-[9px] font-black text-slate-900 uppercase text-center">{title}</span>
  </div>
);

export default ProductDetail;