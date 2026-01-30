import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { Package, CheckCircle2, Clock, Download, Receipt } from 'lucide-react';

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchOrders(); }, []);

  const fetchOrders = async () => {
    try {
      const res = await api.get('/customers/my-orders');
      setOrders(res.data);
    } catch (err) { console.error("Fetch failed"); }
    finally { setLoading(false); }
  };

  if (loading) return <div className="p-20 text-center font-black animate-pulse text-blue-600">PREPARING YOUR INVOICES...</div>;

  return (
    <div className="min-h-screen bg-[#F8F9FB] pb-20 p-6">
      <div className="max-w-3xl mx-auto">
        <div className="flex justify-between items-end mb-10">
          <div>
            <h1 className="text-4xl font-black tracking-tight text-gray-900">Purchase History</h1>
            <p className="text-gray-400 font-bold uppercase text-[10px] tracking-[0.2em] mt-2">Verified Digital Receipts</p>
          </div>
          <Receipt size={40} className="text-gray-200" />
        </div>

        <div className="space-y-6">
          {orders.map((order) => (
            <div key={order._id} className="bg-white rounded-[2rem] shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300">
              {/* Card Header */}
              <div className="bg-gray-50/50 px-8 py-4 border-b border-gray-100 flex justify-between items-center">
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Order ID: {order._id.slice(-8)}</span>
                {order.status === 'picked-up' ? (
                  <span className="flex items-center gap-1.5 text-[10px] font-black text-green-600 bg-green-100/50 px-3 py-1 rounded-full uppercase">
                    <CheckCircle2 size={12} /> Confirmed
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5 text-[10px] font-black text-orange-500 bg-orange-100/50 px-3 py-1 rounded-full uppercase">
                    <Clock size={12} /> Processing
                  </span>
                )}
              </div>

              {/* Card Body */}
              <div className="p-8 flex gap-8">
                <div className="w-24 h-24 bg-blue-50 rounded-3xl flex items-center justify-center text-blue-600 shadow-inner">
                  <Package size={40} />
                </div>
                
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-xl font-black text-gray-900 uppercase tracking-tight">{order.product?.name}</h3>
                      <p className="text-gray-400 text-xs font-medium mt-1">Transaction date: {new Date(order.createdAt).toLocaleDateString('en-IN')}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-black text-gray-900">₹{order.quantity * (order.product?.price || 0)}</p>
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter mt-1">{order.quantity} Units × ₹{order.product?.price}</p>
                    </div>
                  </div>
                  
                  <div className="mt-8 pt-6 border-t border-dashed border-gray-200 flex justify-between items-center">
                    <button onClick={() => window.print()} className="text-blue-600 flex items-center gap-2 text-xs font-black uppercase hover:opacity-70 transition-all">
                      <Download size={14} /> Download PDF Receipt
                    </button>
                    <div className="flex gap-2 text-gray-300">
                      <div className="w-2 h-2 rounded-full bg-current"></div>
                      <div className="w-2 h-2 rounded-full bg-current"></div>
                      <div className="w-2 h-2 rounded-full bg-current"></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MyOrders;