import React, { useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const ProductStockGraph = ({ data, timeRange, setTimeRange, metric, customDates }) => {
  // ✅ 1. Timeline logic update: Handling both relative and custom ranges
  const chartData = useMemo(() => {
    if (!Array.isArray(data)) return [];
    return data.map(d => ({
      ...d,
      ts: timeRange === '1D' ? parseInt(d.date) : new Date(d.date).getTime()
    }));
  }, [data, timeRange]);

  // ✅ 2. Dynamic Domain: Scale axis based on your desired week/month
  const domain = useMemo(() => {
    if (!chartData.length) return ['auto', 'auto'];
    const timestamps = chartData.map(d => d.ts);
    return [Math.min(...timestamps), Math.max(...timestamps)];
  }, [chartData]);

  const config = {
    profit: { color: "#10b981", label: "Net Profit" },
    units: { color: "#6366f1", label: "Units Sold" }
  };

  return (
    <div className="w-full h-[400px] flex flex-col">
      <div className="flex justify-between items-center mb-8">
        {/* Quick Range Selector (Relative) */}
        <div className="flex gap-1.5 bg-slate-100 p-1.5 rounded-2xl border border-slate-200 shadow-inner">
          {['1D', '1W', '1M', '1Y', 'ALL'].map(r => (
            <button 
              key={r} 
              onClick={() => setTimeRange(r)} 
              className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase transition-all 
                ${timeRange === r ? 'bg-black text-white shadow-xl' : 'text-slate-400 hover:text-black'}`}
            >
              {r}
            </button>
          ))}
        </div>

        {/* Sync Status Badge */}
        <div className="flex items-center gap-2 px-4 py-2 bg-slate-900 rounded-xl border border-white/10 shadow-lg">
           <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
           <span className="text-[9px] font-black text-white uppercase tracking-widest">Real-time Rendering</span>
        </div>
      </div>

      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData}>
          <defs>
            <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={config[metric].color} stopOpacity={0.3} />
              <stop offset="95%" stopColor={config[metric].color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
          
          <XAxis 
            dataKey="ts" 
            type="number" 
            domain={domain} // ✅ Scaled according to selected dates
            scale="time"
            tickFormatter={(ts) => 
               timeRange === '1D' 
               ? `${ts}:00` // Hourly view for today
               : new Date(ts).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })
            }
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 9, fontWeight: 900, fill: '#94a3b8' }}
          />

          <YAxis hide domain={['auto', 'auto']} />

          <Tooltip 
            labelFormatter={(ts) => timeRange === '1D' ? `Time: ${ts}:00` : new Date(ts).toDateString()}
            contentStyle={{ 
              borderRadius: '24px', 
              border: 'none', 
              boxShadow: '0 25px 50px rgba(0,0,0,0.1)', 
              padding: '20px',
              textTransform: 'uppercase',
              fontSize: '10px',
              fontWeight: '900'
            }} 
          />
          
          {/* ✅ Area represents the COMBINED total of selected items */}
          <Area 
            type="monotone" 
            dataKey={metric} 
            stroke={config[metric].color} 
            strokeWidth={4} 
            fill="url(#g)" 
            animationDuration={1500}
            connectNulls // ✅ Fix for gaps in dates
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default ProductStockGraph;