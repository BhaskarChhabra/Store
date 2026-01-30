import React, { useState, useMemo } from 'react';
import { PackageSearch, Search, Tag } from 'lucide-react';

const ProductWiseSales = ({ data, onProductSelect, activeId }) => {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredData = useMemo(() => {
    return data.filter(item => 
      item._id.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [data, searchTerm]);

  if (!data || data.length === 0) return (
    <div className="p-20 text-center text-slate-300 font-black uppercase tracking-widest">No Intelligence Data</div>
  );

  return (
    <div className="bg-white p-10 rounded-[3.5rem] border border-slate-100 shadow-sm mt-8">
      <div className="flex flex-col md:flex-row justify-between items-center mb-10 gap-4">
        <div>
          <h2 className="text-3xl font-black italic tracking-tighter uppercase text-slate-800 flex items-center gap-3">
            <PackageSearch size={32} className="text-indigo-600" /> Item Velocity
          </h2>
          <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] mt-1 text-indigo-500 italic">Market Absorption Logic</p>
        </div>

        <div className="relative w-full md:w-80 group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={18} />
          <input 
            type="text" 
            placeholder="Search items by name..." 
            className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-[1.5rem] outline-none focus:ring-4 focus:ring-indigo-500/10 font-bold text-xs transition-all shadow-inner"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
        {filteredData.map((item, index) => {
          const maxProfit = Math.max(...data.map(d => d.profit || 1));
          const profitWidth = Math.max(5, (item.profit / maxProfit) * 100);
          const isSelected = activeId === item.productId;
          
          return (
            <div 
              key={index} 
              onClick={() => onProductSelect(item.productId, item._id)}
              className={`group p-6 rounded-[2.5rem] border transition-all duration-500 cursor-pointer ${isSelected ? 'bg-indigo-50 border-indigo-200 ring-4 ring-indigo-50 shadow-xl' : 'bg-slate-50/50 border-slate-100 hover:bg-white hover:shadow-lg'}`}
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black italic text-sm shadow-lg ${isSelected ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-white'}`}>
                    {index + 1}
                  </div>
                  <div className="min-w-0">
                    <p className="font-black text-lg uppercase italic text-slate-900 truncate w-32">{item._id}</p>
                    <p className={`text-[9px] font-black uppercase tracking-widest ${isSelected ? 'text-indigo-600' : 'text-slate-400'}`}>{item.unitsSold} Units Out</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-black text-emerald-600 leading-none">₹{item.profit?.toLocaleString()}</p>
                  <p className="text-[8px] font-bold text-slate-400 uppercase mt-1">Net Realization</p>
                </div>
              </div>
              <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden flex gap-1 p-0.5">
                <div className="bg-indigo-600 h-full rounded-full transition-all duration-1000" style={{ width: `${Math.min(100, (item.unitsSold / 50) * 100)}%` }}></div>
                <div className="bg-emerald-500 h-full rounded-full transition-all duration-1000 delay-100" style={{ width: `${profitWidth}%` }}></div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ProductWiseSales;