import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Search, ShoppingBag, Clock, MapPin, Loader2, Frown, Sparkles, ArrowRight, Filter, ChevronDown } from 'lucide-react';
import ReserveModal from '../components/ReserveModal';
import { useNavigate } from 'react-router-dom';

const StoreFront = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [activeCategory, setActiveCategory] = useState("All");
  const [sortBy, setSortBy] = useState("Default"); // ✅ Price Filter State
  const [showInStockOnly, setShowInStockOnly] = useState(false); // ✅ Stock Filter State
  const navigate = useNavigate();

  const categories = ["All", "Groceries", "Dairy", "Snacks", "Beverages", "Household"];

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => { fetchPublicProducts(); }, 400); 
    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm, activeCategory]);

  const fetchPublicProducts = async () => {
    setLoading(true);
    try {
      let url = `/products?search=${searchTerm}`;
      if (activeCategory !== "All") url += `&category=${activeCategory}`;
      const { data } = await api.get(url);
      setProducts(data);
      setLoading(false);
    } catch (err) { setLoading(false); }
  };

  // ✅ REAL-TIME FILTER LOGIC
  const processedProducts = products
    .filter(p => showInStockOnly ? p.quantity > 0 : true)
    .sort((a, b) => {
      if (sortBy === "Price: Low to High") return a.price - b.price;
      if (sortBy === "Price: High to Low") return b.price - a.price;
      return 0;
    });

  return (
    <div className="min-h-screen bg-[#FBFBFB] pb-20 font-sans">
      <header className="bg-white border-b border-gray-100 shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-4">
               <div className="bg-indigo-600 text-white p-3 rounded-2xl shadow-lg rotate-3"><Sparkles size={20} fill="currentColor" /></div>
               <h1 className="text-3xl font-black tracking-tighter text-gray-900 leading-none uppercase italic">Smart Catalog</h1>
            </div>

            {/* ✅ REAL FILTERS BAR */}
            <div className="flex items-center gap-3 w-full md:w-auto overflow-x-auto pb-2 md:pb-0 scrollbar-hide">
               <div className="relative group shrink-0">
                  <select 
                    onChange={(e) => setSortBy(e.target.value)}
                    className="appearance-none bg-gray-50 border border-gray-100 px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest outline-none pr-10 focus:ring-4 focus:ring-indigo-50 transition-all cursor-pointer"
                  >
                    <option>Sort By: Featured</option>
                    <option>Price: Low to High</option>
                    <option>Price: High to Low</option>
                  </select>
                  <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
               </div>

               <button 
                 onClick={() => setShowInStockOnly(!showInStockOnly)}
                 className={`shrink-0 px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all border ${showInStockOnly ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-gray-400 border-gray-100 hover:border-black'}`}
               >
                 In Stock Only
               </button>
            </div>
          </div>

          <div className="mt-8 flex flex-col md:flex-row gap-4">
            <div className="relative flex-1 group">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-indigo-600 transition-colors" size={22} />
              <input type="text" placeholder="Search catalog..." className="w-full pl-16 pr-6 py-5 bg-gray-50 border border-transparent rounded-3xl text-lg font-bold focus:bg-white focus:border-indigo-100 outline-none transition-all" onChange={(e) => setSearchTerm(e.target.value)} />
            </div>
            <div className="flex gap-2 overflow-x-auto scrollbar-hide">
              {categories.map(cat => (
                <button key={cat} onClick={() => setActiveCategory(cat)} className={`px-6 py-3 rounded-2xl text-[9px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${activeCategory === cat ? 'bg-black text-white' : 'bg-white text-gray-400 border border-gray-100'}`}>{cat}</button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 mt-8">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-40 gap-4"><Loader2 className="animate-spin text-indigo-600" size={48} /><p className="text-gray-400 font-black uppercase text-[10px] tracking-[0.4em]">Inventory Sync...</p></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {processedProducts.map(item => (
              <div key={item._id} onClick={() => navigate(`/inventory/${item._id}`)} className="group bg-white border border-gray-100 rounded-[3.5rem] p-8 hover:shadow-2xl transition-all duration-500 flex flex-col h-full relative cursor-pointer active:scale-[0.98]">
                {/* Product Card content same as before but cleaner */}
                <div className="w-full aspect-square bg-gray-50 rounded-[2.5rem] mb-8 flex items-center justify-center text-gray-200 overflow-hidden relative">
                   {item.image ? <img src={item.image} alt={item.name} className="w-full h-full object-contain p-6 group-hover:scale-110 transition-transform duration-700" /> : <ShoppingBag size={80} />}
                </div>
                <div className="space-y-1 mb-6">
                   <span className="text-[9px] font-black text-indigo-500 uppercase tracking-widest">{item.category}</span>
                   <h3 className="text-2xl font-black text-gray-900 leading-tight tracking-tighter uppercase italic">{item.name}</h3>
                   <p className="text-3xl font-black text-gray-900 mt-4">₹{item.price}</p>
                </div>
                <button 
                  onClick={(e) => { e.stopPropagation(); setSelectedProduct(item); }}
                  className="w-full bg-black text-white py-5 rounded-[1.5rem] font-black uppercase text-[10px] tracking-widest hover:bg-indigo-600 transition-all shadow-xl flex items-center justify-center gap-3 active:scale-90"
                >
                  <Clock size={16} /> Reserve Now
                </button>
              </div>
            ))}
          </div>
        )}
      </main>
      {selectedProduct && <ReserveModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />}
    </div>
  );
};

export default StoreFront;