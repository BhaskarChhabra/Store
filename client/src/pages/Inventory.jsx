import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Plus, Minus, Search, Loader2, Package, Sparkles, IndianRupee, Zap, ShoppingBag, Edit3, Trash2 } from 'lucide-react';
import AddProductModal from '../components/AddProductModal';
import AIModal from '../components/AIModal';
// import BillScanner from '../components/BillScanner';
import { useNavigate } from 'react-router-dom';

const Inventory = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null); 
  const [isAIModalOpen, setIsAIModalOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => { fetchInventory(); }, 300);
    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm]);

  const fetchInventory = async () => {
    try {
      const { data } = await api.get(`/products?search=${searchTerm}`);
      setProducts(data);
      setLoading(false);
    } catch (err) {
      console.error("Inventory error", err);
      setLoading(false);
    }
  };

  const handleEditClick = (product) => {
    setSelectedProduct(product); 
    setIsModalOpen(true);        
  };

  const handleUpdateStock = async (id, val) => {
    try {
      await api.put(`/products/${id}/stock`, { quantityChange: Number(val) });
      fetchInventory(); 
    } catch (err) {
      alert("Update Failed: " + err.response?.data?.message);
    }
  };

  const handleDirectSale = async (product) => {
    const qty = prompt(`Quick Sale: How many ${product.name} sold?`, "1");
    if (!qty || isNaN(qty) || qty <= 0) return;
    try {
      await api.post('/products/direct-sale', { productId: product._id, quantitySold: Number(qty) });
      fetchInventory();
    } catch (err) {
      alert(err.response?.data?.message || "Sale failed.");
    }
  };

  const handleDeleteProduct = async (product) => {
    if (!window.confirm(`Are you sure you want to delete ${product.name}? This cannot be undone.`)) return;
    try {
      await api.delete(`/products/${product._id}`);
      fetchInventory();
      alert("Product deleted successfully.");
    } catch (err) {
      alert("Delete Failed: " + (err.response?.data?.message || err.message));
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8 animate-in fade-in duration-500 pb-20">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-5xl font-black text-gray-900 tracking-tighter italic uppercase">Shelf Stock</h1>
          <p className="text-gray-400 font-bold uppercase tracking-widest text-[10px] mt-2 text-black">Control Panel</p>
        </div>
        <div className="flex items-center gap-3">
          {/* <BillScanner onUpdateComplete={fetchInventory} /> */}
          <button 
            onClick={() => { setSelectedProduct(null); setIsModalOpen(true); }}
            className="bg-black text-white px-8 py-5 rounded-[2rem] font-black text-xs uppercase tracking-widest hover:bg-gray-800 transition shadow-2xl flex items-center gap-2"
          >
            <Plus size={18} strokeWidth={3} /> New Item
          </button>
        </div>
      </header>

      <div className="relative group">
        <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-black transition-colors" size={24} />
        <input 
          type="text" 
          placeholder="Search items..." 
          className="w-full pl-16 pr-6 py-6 bg-white border border-gray-100 rounded-[2.5rem] shadow-sm focus:ring-8 focus:ring-black/5 outline-none transition-all text-xl font-medium" 
          onChange={(e) => setSearchTerm(e.target.value)} 
        />
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center p-20 gap-4">
          <Loader2 className="animate-spin text-black" size={48} />
          <p className="text-gray-400 font-black tracking-widest uppercase text-[10px]">Syncing...</p>
        </div>
      ) : (
        <div className="grid gap-6">
          {products.map(item => (
            <div 
              key={item._id} 
              // ✅ CLICK TO NAVIGATE
              onClick={() => navigate(`/inventory/${item._id}`)}
              className="bg-white p-6 rounded-[3rem] border border-gray-50 flex flex-col lg:flex-row items-center justify-between shadow-sm hover:shadow-xl transition-all gap-6 group relative overflow-hidden cursor-pointer active:scale-[0.98]"
            >
              <div className="flex items-center gap-6 flex-1 w-full">
                <div className="w-24 h-24 bg-gray-50 rounded-[2rem] border border-gray-100 flex items-center justify-center overflow-hidden shrink-0">
                  {item.image ? (
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover transition-transform group-hover:scale-110" />
                  ) : (
                    <ShoppingBag className="text-gray-300" size={32} />
                  )}
                </div>
                
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-black text-gray-900 text-2xl tracking-tighter uppercase truncate">{item.name}</h3>
                    <span className="text-[10px] font-black bg-gray-100 text-gray-400 px-3 py-1 rounded-full uppercase shrink-0">{item.category}</span>
                  </div>
                  <div className="flex items-center gap-4 mt-2">
                    <p className={`text-sm font-black uppercase tracking-widest ${item.quantity <= item.lowStockThreshold ? 'text-red-500 animate-pulse' : 'text-gray-400'}`}>
                      {item.quantity} In Stock
                    </p>
                    <div className="flex items-center gap-4 bg-gray-50 px-4 py-2 rounded-xl border border-gray-100">
                      <div>
                        <p className="text-[8px] font-black text-gray-400 uppercase tracking-tighter">SP</p>
                        <p className="text-sm font-black text-indigo-600 leading-none">₹{item.price}</p>
                      </div>
                      <div className="w-[1px] h-6 bg-gray-200"></div>
                      <div>
                        <p className="text-[8px] font-black text-gray-400 uppercase tracking-tighter">CP</p>
                        <p className="text-sm font-black text-orange-600 leading-none">₹{item.costPrice}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* ✅ ACTION BUTTONS (STOP PROPAGATION) */}
              <div 
                className="flex items-center gap-4 bg-gray-50 p-4 rounded-[2.5rem] w-full lg:w-auto justify-between border border-gray-100 relative z-10"
                onClick={(e) => e.stopPropagation()} // Prevents navigating to detail page on button click
              >
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => handleEditClick(item)} 
                    className="p-4 text-gray-600 hover:bg-black hover:text-white rounded-2xl transition-all bg-white border border-gray-100 shadow-sm"
                    title="Edit Details"
                  >
                    <Edit3 size={20} />
                  </button>
                  <button 
                    onClick={() => { setSelectedProduct(item); setIsAIModalOpen(true); }} 
                    className="p-4 text-indigo-600 hover:bg-indigo-600 hover:text-white rounded-2xl transition-all bg-white border border-gray-100 shadow-sm"
                    title="AI Marketing"
                  >
                    <Sparkles size={20} fill="currentColor" className="opacity-40" />
                  </button>
                  <button 
                    onClick={() => handleDeleteProduct(item)} 
                    className="p-4 text-red-500 hover:bg-red-500 hover:text-white rounded-2xl transition-all bg-white border border-gray-100 shadow-sm"
                    title="Delete SKU"
                  >
                    <Trash2 size={20} />
                  </button>
                  <button 
                    onClick={() => handleDirectSale(item)} 
                    className="flex items-center gap-2 px-5 py-4 bg-green-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-green-700 shadow-lg"
                  >
                    <IndianRupee size={14} strokeWidth={3} /> Quick Sale
                  </button>
                </div>
                
                <div className="h-10 w-[1px] bg-gray-200 mx-2 hidden lg:block"></div>
                
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => handleUpdateStock(item._id, -1)} 
                    disabled={item.quantity <= 0} 
                    className="w-14 h-14 rounded-2xl bg-white border border-gray-200 text-red-600 flex items-center justify-center hover:bg-red-50 disabled:opacity-20 transition-all active:scale-90"
                  >
                    <Minus size={24} strokeWidth={4} />
                  </button>
                  <button 
                    onClick={() => handleUpdateStock(item._id, 1)} 
                    className="w-14 h-14 rounded-2xl bg-black text-white flex items-center justify-center hover:bg-gray-800 shadow-xl transition-all active:scale-90"
                  >
                    <Plus size={24} strokeWidth={4} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <AddProductModal 
        isOpen={isModalOpen} 
        onClose={() => { setIsModalOpen(false); setSelectedProduct(null); }} 
        onProductAdded={fetchInventory} 
        editData={selectedProduct}
      />
      <AIModal isOpen={isAIModalOpen} onClose={() => setIsAIModalOpen(false)} product={selectedProduct} />
    </div>
  );
};

export default Inventory;