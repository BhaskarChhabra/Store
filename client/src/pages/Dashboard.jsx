import React, { useEffect, useState, useMemo, useRef } from 'react';
import api from '../services/api';
import { 
  IndianRupee, TrendingUp, Zap, ShieldCheck, Ship, Loader2, Search, Calendar, RefreshCw, CheckSquare, Square, ChevronDown, Filter
} from 'lucide-react';
import LostSalesFeed from '../components/LostSalesFeed';
import ProductStockGraph from '../components/ProductStockGraph';
import ProductWiseSales from '../components/ProductWiseSales';

const Dashboard = () => {
  const [globalSnapshot, setGlobalSnapshot] = useState(null);
  const [salesIntel, setSalesIntel] = useState([]); 
  const [rangeIntel, setRangeIntel] = useState([]); 
  const [historicData, setHistoricData] = useState([]);
  const [timeRange, setTimeRange] = useState('1M');
  const [graphMetric, setGraphMetric] = useState('profit'); 
  const [loading, setLoading] = useState(true);
  const [customDates, setCustomDates] = useState({ start: '', end: '' });
  const [selectedProductIds, setSelectedProductIds] = useState([]); 
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [filterSearch, setFilterSearch] = useState("");
  const dropdownRef = useRef(null);

  useEffect(() => { 
    const initFetch = async () => {
      try {
        const [snapRes, intelRes] = await Promise.all([
          api.get('/products/snapshot'),
          api.get('/analytics/business-intelligence?range=ALL') 
        ]);
        setGlobalSnapshot(snapRes.data);
        setSalesIntel(intelRes.data);
        setSelectedProductIds(intelRes.data.map(p => p.productId));
        setLoading(false);
      } catch (err) { console.error("Initial Sync Failed", err); setLoading(false); }
    };
    initFetch();
  }, []);

  useEffect(() => {
    const updateAnalytics = async () => {
      try {
        setLoading(true);
        let query = `range=${timeRange}`;
        if (customDates.start && customDates.end) {
          const start = new Date(customDates.start + 'T00:00:00');
          const end = new Date(customDates.end + 'T23:59:59.999');
          query += `&startDate=${start.toISOString()}&endDate=${end.toISOString()}`;
        }
        const { data: rangeData } = await api.get(`/analytics/business-intelligence?${query}`);
        setRangeIntel(rangeData);
        if (customDates.start && !isDropdownOpen) {
           setSelectedProductIds(rangeData.map(p => p.productId)); 
        }
        const ids = selectedProductIds.length > 0 ? selectedProductIds.join(',') : 'NONE';
        const { data: historyRes } = await api.get(`/analytics/historic-sales?${query}&productIds=${ids}`);
        setHistoricData(historyRes);
        setLoading(false);
      } catch (err) { console.error("Sync Error:", err); setLoading(false); }
    };
    if (!loading && salesIntel.length > 0) updateAnalytics();
  }, [timeRange, customDates, selectedProductIds]); 

  const velocityDataForTimeline = useMemo(() => {
    return salesIntel.map(masterItem => {
      const rangeItem = rangeIntel.find(r => r.productId === masterItem.productId);
      return {
        ...masterItem,
        unitsSold: rangeItem ? rangeItem.unitsSold : 0, 
        profit: rangeItem ? rangeItem.profit : 0,
        revenue: rangeItem ? rangeItem.revenue : 0,
        // Backend provides separate channel revenues
        posRevenue: rangeItem ? (rangeItem.posRevenue || 0) : 0,
        appRevenue: rangeItem ? (rangeItem.appRevenue || 0) : 0
      };
    }).sort((a, b) => b.profit - a.profit);
  }, [salesIntel, rangeIntel]);

  // ✅ IMPROVISED SATURATION LOGIC
  // Hum backend se aane wale SB code wale orders ko explicitly filter karenge
  const timelineStats = useMemo(() => {
    const filtered = velocityDataForTimeline.filter(p => selectedProductIds.includes(p.productId));
    const totalRev = filtered.reduce((acc, c) => acc + c.revenue, 0);
    const totalProfit = filtered.reduce((acc, c) => acc + c.profit, 0);
    
    return {
      revenue: totalRev,
      profit: totalProfit,
      units: filtered.reduce((acc, c) => acc + c.unitsSold, 0),
      // App vs POS split
      posRevenue: filtered.reduce((acc, c) => acc + c.posRevenue, 0),
      appRevenue: filtered.reduce((acc, c) => acc + c.appRevenue, 0),
      margin: totalRev > 0 ? ((totalProfit / totalRev) * 100).toFixed(1) : 0
    };
  }, [velocityDataForTimeline, selectedProductIds]);

  const toggleProduct = (id) => {
    setSelectedProductIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  if (loading && !globalSnapshot) return <div className="flex items-center justify-center min-h-screen"><Loader2 className="animate-spin text-black" size={40} /></div>;

  return (
    <div className="h-screen bg-[#F8F9FA] flex flex-col overflow-hidden text-black font-sans">
      <div className="flex-shrink-0 bg-slate-900 text-white py-2.5 flex border-b border-white/10 shadow-xl z-50">
        <div className="flex animate-marquee gap-20 font-black text-[10px] uppercase tracking-[0.3em]">
          <span className="text-emerald-400">● {selectedProductIds.length} ACTIVE FILTERS</span>
          <span className="text-blue-400">● WINDOW REVENUE: ₹{timelineStats.revenue.toLocaleString()}</span>
          <span className="text-amber-400">● WINDOW PROFIT: ₹{timelineStats.profit.toLocaleString()}</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-8 max-w-[1800px] mx-auto w-full space-y-10 custom-scrollbar pb-20">
        <header className="bg-black p-10 rounded-[4rem] text-white shadow-2xl relative overflow-visible flex flex-col lg:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 bg-white/10 rounded-3xl flex items-center justify-center backdrop-blur-xl border border-white/10 shadow-2xl"><Zap size={32} className="text-yellow-400 fill-yellow-400" /></div>
            <div>
               <h1 className="text-4xl font-black tracking-tighter uppercase italic leading-none">Command Center</h1>
               <p className="text-[10px] mt-2 font-bold text-gray-400 uppercase tracking-widest tracking-[0.2em]">Smart Intelligence Sync</p>
            </div>
          </div>
          
          <div className="relative z-10 flex flex-wrap gap-4 items-center">
             <div className="relative" ref={dropdownRef}>
                <button onClick={() => setIsDropdownOpen(!isDropdownOpen)} className="bg-white/10 p-4 rounded-[2rem] backdrop-blur-md border border-white/10 flex items-center gap-3 px-8 shadow-inner text-[10px] font-black uppercase tracking-widest hover:bg-white/20 transition-all">
                  <Filter size={14} className="text-indigo-400" /> Items ({selectedProductIds.length}) <ChevronDown size={14} className={`transition-transform duration-300 ${isDropdownOpen ? 'rotate-180' : ''}`} />
                </button>
                {isDropdownOpen && (
                  <div className="absolute top-[125%] right-0 w-80 bg-white rounded-[3rem] shadow-[0_50px_100px_rgba(0,0,0,0.5)] border border-slate-100 z-[999] p-7 animate-in slide-in-from-top-4 duration-300">
                    <div className="flex justify-between items-center mb-5 border-b border-slate-50 pb-4">
                       <span className="text-[10px] font-black text-slate-900 uppercase tracking-widest italic">Inventory Filter</span>
                       <div className="flex gap-4">
                          <button onClick={() => setSelectedProductIds(salesIntel.map(p => p.productId))} className="text-[9px] font-black text-indigo-600 uppercase">All</button>
                          <button onClick={() => setSelectedProductIds([])} className="text-[9px] font-black text-red-500 uppercase">None</button>
                       </div>
                    </div>
                    <div className="relative mb-5">
                       <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" size={14} />
                       <input type="text" placeholder="Search item..." className="w-full pl-10 pr-4 py-2.5 bg-slate-50 rounded-2xl text-[11px] outline-none font-bold border border-slate-100 focus:border-indigo-400 transition-all" value={filterSearch} onChange={(e) => setFilterSearch(e.target.value)} />
                    </div>
                    <div className="max-h-72 overflow-y-auto custom-scrollbar pr-2 space-y-2">
                      {salesIntel.filter(p => p._id.toLowerCase().includes(filterSearch.toLowerCase())).map(product => {
                        const isTicked = selectedProductIds.includes(product.productId);
                        return (
                          <div key={product.productId} onClick={() => toggleProduct(product.productId)} className={`flex items-center gap-4 p-3 rounded-2xl cursor-pointer transition-all ${isTicked ? 'bg-indigo-50/50' : 'hover:bg-slate-50'}`}>
                             {isTicked ? <CheckSquare size={20} className="text-indigo-600 fill-indigo-50" /> : <Square size={20} className="text-slate-200" />}
                             <span className={`text-[11px] font-black uppercase italic ${isTicked ? 'text-slate-900' : 'text-slate-300'}`}>{product._id}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
             </div>

             <div className="bg-white/10 p-2 rounded-[2rem] backdrop-blur-md border border-white/10 flex items-center gap-4 px-6 shadow-inner group">
                <Calendar size={18} className="text-indigo-400 group-hover:scale-110 transition-transform" />
                <div className="flex items-center gap-2">
                  <input type="date" className="bg-transparent text-[10px] font-black uppercase outline-none text-white border-none cursor-pointer [color-scheme:dark]" value={customDates.start} onChange={(e) => setCustomDates(prev => ({ ...prev, start: e.target.value }))} />
                  <span className="text-white/20 font-bold">/</span>
                  <input type="date" className="bg-transparent text-[10px] font-black uppercase outline-none text-white border-none cursor-pointer [color-scheme:dark]" value={customDates.end} onChange={(e) => setCustomDates(prev => ({ ...prev, end: e.target.value }))} />
                </div>
             </div>
             <button onClick={() => { setCustomDates({ start: '', end: '' }); setSelectedProductIds(salesIntel.map(p => p.productId)); setTimeRange('1M'); }} className="bg-indigo-600 p-4 rounded-[2rem] text-white font-black text-[10px] uppercase px-8 shadow-xl hover:bg-indigo-500 transition-all active:scale-95 flex items-center gap-2"><RefreshCw size={12}/> Reset</button>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative z-0">
          <StatCard title="Revenue" value={`₹${timelineStats.revenue.toLocaleString()}`} icon={<IndianRupee className="text-emerald-500"/>} subtitle="Calculated from Range" color="emerald" />
          <StatCard title="Profit" value={`₹${timelineStats.profit.toLocaleString()}`} icon={<TrendingUp className="text-blue-500"/>} subtitle={`Margin: ${timelineStats.margin}%`} color="blue" />
          <StatCard title="Volume" value={timelineStats.units} icon={<Ship className="text-purple-500"/>} subtitle="Items Moved" color="purple" />
          <StatCard title="Health" value={globalSnapshot?.lowStockCount || 0} icon={<ShieldCheck className="text-indigo-500"/>} subtitle="System Pulse" isAlert={globalSnapshot?.lowStockCount > 0} color="indigo" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-20">
          <div className="lg:col-span-9 space-y-8">
            <div className="bg-white p-10 rounded-[4rem] border border-slate-100 shadow-sm min-h-[550px] relative overflow-visible">
               {loading && <div className="absolute inset-0 bg-white/40 backdrop-blur-sm z-50 flex items-center justify-center rounded-[4rem]"><Loader2 className="animate-spin text-indigo-600" size={40} /></div>}
               <div className="flex justify-between items-start mb-12">
                  <div><h2 className="text-3xl font-black italic uppercase tracking-tighter text-slate-800">Visual Matrix</h2><p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] mt-1 text-indigo-600 italic">Timeline Performance trend</p></div>
                  <div className="flex gap-2 bg-slate-100 p-1.5 rounded-2xl border border-slate-200 shadow-inner">
                     <button onClick={() => setGraphMetric('profit')} className={`px-5 py-2 rounded-xl text-[9px] font-black uppercase transition-all ${graphMetric === 'profit' ? 'bg-white text-emerald-600 shadow-md' : 'text-slate-400 hover:text-slate-600'}`}>Profit</button>
                     <button onClick={() => setGraphMetric('units')} className={`px-5 py-2 rounded-xl text-[9px] font-black uppercase transition-all ${graphMetric === 'units' ? 'bg-white text-indigo-600 shadow-md' : 'text-slate-400 hover:text-slate-600'}`}>Units</button>
                  </div>
               </div>
               <ProductStockGraph key={`${selectedProductIds.length}-${timeRange}-${graphMetric}-${customDates.start}`} data={historicData} timeRange={timeRange} setTimeRange={setTimeRange} metric={graphMetric} />
            </div>
            <ProductWiseSales data={velocityDataForTimeline.filter(p => selectedProductIds.includes(p.productId))} onProductSelect={(id) => setSelectedProductIds([id])} />
          </div>
          <div className="lg:col-span-3 space-y-8">
             <div className="bg-slate-900 p-10 rounded-[3.5rem] text-white shadow-2xl relative overflow-hidden flex-shrink-0">
                <div className="relative z-10 text-center">
                   <h4 className="text-[11px] font-black text-slate-500 uppercase tracking-[0.4em] mb-12">Saturation Analysis</h4>
                   <div className="space-y-12">
                      <ChannelRow label="Store POS" val={timelineStats.posRevenue} total={timelineStats.revenue || 1} color="bg-emerald-400" />
                      <ChannelRow label="Online App" val={timelineStats.appRevenue} total={timelineStats.revenue || 1} color="bg-indigo-500" />
                   </div>
                </div>
             </div>
             <LostSalesFeed />
          </div>
        </div>
      </div>
    </div>
  );
};

const ChannelRow = ({ label, val, total, color }) => (
  <div>
    <div className="flex justify-between items-end mb-4 text-white"><p className="text-[10px] font-black uppercase tracking-widest text-slate-500">{label}</p><p className="text-xl font-black tracking-tighter">₹{val.toLocaleString()}</p></div>
    <div className="w-full bg-white/5 h-2.5 rounded-full overflow-hidden shadow-inner"><div className={`${color} h-full rounded-full transition-all duration-1000`} style={{ width: `${total > 0 ? (val/total)*100 : 0}%` }}></div></div>
  </div>
);

const StatCard = ({ title, value, icon, subtitle, isAlert, color }) => (
  <div className={`p-10 rounded-[4rem] border transition-all duration-700 hover:shadow-[0_40px_80px_-20px_rgba(0,0,0,0.15)] hover:-translate-y-2 relative overflow-hidden group ${isAlert ? 'bg-red-50 border-red-200' : 'bg-white border-slate-100 shadow-sm'}`}>
    <div className="flex justify-between items-start relative z-10">
      <div className={`w-16 h-16 rounded-[1.5rem] mb-10 flex items-center justify-center bg-slate-50 group-hover:scale-125 group-hover:rotate-6 transition-all duration-500 shadow-inner`}>
        {icon}
      </div>
      <div className={`opacity-0 group-hover:opacity-100 transition-all duration-700 w-2 h-2 ${isAlert ? 'bg-red-500' : 'bg-indigo-500'} rounded-full animate-ping`}></div>
    </div>
    <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em] relative z-10">{title}</p>
    <h2 className={`text-5xl font-black mt-3 tracking-tighter relative z-10 ${isAlert ? 'text-red-600' : 'text-slate-900'}`}>{value}</h2>
    <p className="text-[10px] font-black text-slate-400 uppercase mt-4 italic relative z-10 tracking-widest opacity-60">{subtitle}</p>
    <div className="absolute -right-6 -bottom-6 text-slate-50 group-hover:text-slate-100/80 transition-all duration-1000 rotate-12 group-hover:rotate-0">
        {React.cloneElement(icon, { size: 160 })}
    </div>
  </div>
);

export default Dashboard;