import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { AlertCircle, PackageSearch, TrendingUp, ShoppingBag } from 'lucide-react';

const LostSalesFeed = () => {
  const [lostSales, setLostSales] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLostSales();
  }, []);

  const fetchLostSales = async () => {
    try {
      const { data } = await api.get('/lost-sales/report');
      console.log("📊 Radar: Received report data:", data);
      setLostSales(data.slice(0, 10)); // Fetching more to test scroll
      setLoading(false);
    } catch (err) {
      console.error("❌ Radar: Error fetching report:", err);
      setLoading(false);
    }
  };

  return (
    /* Container fixed height and flex column layout */
    <div className="bg-white rounded-[3rem] border border-gray-100 shadow-sm flex flex-col h-full overflow-hidden relative">
      
      {/* Background Subtle Gradient */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-red-50 rounded-full blur-3xl opacity-50 -mr-16 -mt-16 pointer-events-none"></div>

      {/* Header Section - Fixed */}
      <div className="p-8 pb-6 flex items-center gap-4 border-b border-gray-50 relative z-10 bg-white">
        <div className="bg-red-500 text-white p-3 rounded-2xl shadow-lg shadow-red-100 animate-pulse">
          <AlertCircle size={24} strokeWidth={3} />
        </div>
        <div>
          <h3 className="text-2xl font-black tracking-tighter text-gray-900 leading-none">Restock Radar</h3>
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] mt-2">Demand Intelligence</p>
        </div>
      </div>

      {/* Scrollable Content Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar relative z-10">
        {loading ? (
          <div className="py-20 text-center text-gray-400 font-bold uppercase text-[10px] animate-pulse">
            Scanning Demand Patterns...
          </div>
        ) : lostSales.length === 0 ? (
          <div className="py-20 text-center bg-gray-50 rounded-[2rem] border-2 border-dashed border-gray-100 mx-2">
            <ShoppingBag className="mx-auto text-gray-200 mb-2" size={32} />
            <p className="text-[10px] font-black text-gray-300 uppercase">No Missed Sales Today</p>
          </div>
        ) : (
          lostSales.map((item, idx) => (
            <div 
              key={idx} 
              className="flex items-center justify-between p-4 bg-gray-50 rounded-[2rem] border border-transparent hover:border-red-100 hover:bg-white transition-all duration-300 group shadow-sm hover:shadow-md"
            >
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-white rounded-2xl border border-gray-100 flex items-center justify-center overflow-hidden shadow-inner group-hover:scale-110 transition-transform flex-shrink-0">
                  {item.image ? (
                    <img 
                      src={item.image} 
                      className="w-full h-full object-cover" 
                      alt={item.searchTerm} 
                    />
                  ) : (
                    <div className="bg-red-50 text-red-500 font-black text-xl uppercase w-full h-full flex items-center justify-center">
                      {item.searchTerm.charAt(0)}
                    </div>
                  )}
                </div>
                
                <div className="min-w-0">
                  <h4 className="text-[14px] font-black text-gray-900 uppercase tracking-tighter leading-none group-hover:text-red-600 transition-colors truncate">
                    {item.searchTerm}
                  </h4>
                  <div className="flex items-center gap-2 mt-1.5">
                    <TrendingUp size={10} className="text-red-400" />
                    <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">High Potential</p>
                  </div>
                </div>
              </div>

              <div className="text-right flex-shrink-0">
                <p className="text-2xl font-black text-red-600 leading-none tracking-tighter">
                  {item.count}x
                </p>
                <p className="text-[9px] font-black text-gray-400 uppercase tracking-tighter mt-1">Requests</p>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer Button - Fixed */}
      <div className="p-8 pt-4 border-t border-gray-50 bg-white relative z-10">
        <button className="w-full bg-black text-white py-5 rounded-[1.8rem] font-black text-[10px] uppercase tracking-[0.3em] shadow-xl hover:bg-red-600 transition-all flex items-center justify-center gap-3 active:scale-95">
          <PackageSearch size={18} />
          Find Suppliers For These
        </button>
      </div>

      {/* Internal CSS for Scroller */}
      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #f1f1f1;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #e5e7eb;
        }
      `}</style>
    </div>
  );
};

export default LostSalesFeed;