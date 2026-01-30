import React from 'react';
import { Zap, TrendingUp, TrendingDown, ShieldAlert } from 'lucide-react';

const ForecastPanel = ({ forecast, productName }) => {
  return (
    <div className="bg-indigo-600 p-8 rounded-[3.5rem] text-white shadow-2xl relative overflow-hidden animate-in zoom-in-95 duration-500">
      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-6">
          <Zap className="text-yellow-400 fill-yellow-400" size={16} />
          <span className="text-[10px] font-black uppercase tracking-[0.3em]">AI Demand Predictor</span>
        </div>
        
        <h4 className="text-2xl font-black italic tracking-tighter uppercase mb-6 leading-none">{productName}</h4>
        
        <div className="space-y-6">
          {forecast.predictions.map((p, i) => (
            <div key={i} className="flex justify-between items-center border-b border-white/10 pb-4">
              <span className="text-[10px] font-bold opacity-60 uppercase tracking-widest">{p.day}</span>
              <span className="text-xl font-black italic">+{p.units} <span className="text-[10px]">Units</span></span>
            </div>
          ))}
        </div>

        <div className="mt-8 p-4 bg-white/10 rounded-2xl border border-white/10 flex items-start gap-3">
          {forecast.trendFactor > 0 ? <TrendingUp className="text-emerald-400" /> : <TrendingDown className="text-orange-400" />}
          <p className="text-[10px] font-bold leading-relaxed uppercase tracking-wider">
            {forecast.trendFactor > 0 
              ? "Surge Expected: Recommended to increase stock levels immediately." 
              : "Cooling Demand: Maintain current levels, avoid bulk re-ordering."}
          </p>
        </div>
      </div>
      <div className="absolute -right-10 -top-10 opacity-10 rotate-12">
        <ShieldAlert size={200} />
      </div>
    </div>
  );
};

export default ForecastPanel;