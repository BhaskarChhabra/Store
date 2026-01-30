// components/ProfitAnalytics.jsx
import React, { useEffect, useState } from 'react';
import api from '../services/api';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts';

const ProfitAnalytics = () => {
  const [data, setData] = useState([]);

  useEffect(() => {
    console.log('[ProfitAnalytics] Fetching /analytics/business-intelligence');

    api.get('/analytics/business-intelligence')
      .then(res => {
        console.log('[ProfitAnalytics] Raw API response:', res);
        console.log('[ProfitAnalytics] Parsed data:', res.data);
        setData(res.data || []);
      })
      .catch(err => {
        console.error('[ProfitAnalytics] API error:', err);
      });
  }, []);

  return (
    <div className="bg-white border border-gray-100 rounded-[2.5rem] p-8 shadow-sm flex flex-col w-full h-full">
      
      <div className="flex justify-between items-center mb-6 flex-shrink-0">
        <h3 className="text-xl font-black uppercase italic tracking-tighter">
          Product Profit Radar
        </h3>
        <span className="text-[10px] font-bold bg-green-100 text-green-600 px-3 py-1 rounded-full uppercase">
          Real-time Sales
        </span>
      </div>

      {/* ✅ PERMANENT FIX: aspect used, no height="100%" */}
      <div className="relative w-full">
        <ResponsiveContainer width="100%" aspect={2.4}>
          <BarChart data={data.slice(0, 5)}>
            <XAxis
              dataKey="name"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 10, fontWeight: 'bold' }}
            />
            <YAxis hide />
            <Tooltip
              contentStyle={{
                borderRadius: '20px',
                border: 'none',
                boxShadow: '0 20px 40px rgba(0,0,0,0.1)'
              }}
              cursor={{ fill: '#f8fafc' }}
            />
            <Bar dataKey="profit" radius={[10, 10, 0, 0]}>
              {data.slice(0, 5).map((_, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={index % 2 === 0 ? '#2563eb' : '#10b981'}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default ProfitAnalytics;
