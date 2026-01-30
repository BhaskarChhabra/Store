import React, { useState } from 'react';
import api from '../services/api';
import { X, CheckCircle, Smartphone, Hash, MessageCircle } from 'lucide-react';

const ReserveModal = ({ product, onClose }) => {
  const [phone, setPhone] = useState("");
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(false);
  const [reservationData, setReservationData] = useState(null);

  const handleReserve = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/reservations', {
        productId: product._id,
        customerPhone: phone,
        quantity: qty,
        pickupTime: "Within 2 Hours"
      });
      setReservationData(data);
    } catch (err) {
      alert(err.response?.data?.message || "Reservation failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-xl z-[120] flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-[3rem] p-8 shadow-2xl relative overflow-hidden">
        
        {!reservationData ? (
          <>
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-black tracking-tight">Reserve Item</h2>
              <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full"><X /></button>
            </div>

            <div className="mb-6 p-4 bg-gray-50 rounded-2xl flex items-center gap-4">
               <div className="bg-white p-3 rounded-xl shadow-sm font-black text-indigo-600">₹{product.price}</div>
               <p className="font-bold text-gray-700">{product.name}</p>
            </div>

            <form onSubmit={handleReserve} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Phone Number</label>
                <div className="relative">
                  <Smartphone className="absolute left-4 top-4 text-gray-300" size={20} />
                  <input required type="tel" placeholder="Your WhatsApp Number" className="w-full pl-12 pr-4 py-4 bg-gray-50 border-none rounded-2xl outline-none focus:ring-4 focus:ring-black/5 transition-all" onChange={(e) => setPhone(e.target.value)} />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Quantity</label>
                <div className="relative">
                  <Hash className="absolute left-4 top-4 text-gray-300" size={20} />
                  <input required type="number" min="1" max={product.quantity} value={qty} className="w-full pl-12 pr-4 py-4 bg-gray-50 border-none rounded-2xl outline-none focus:ring-4 focus:ring-black/5 transition-all" onChange={(e) => setQty(e.target.value)} />
                </div>
              </div>

              <button disabled={loading} className="w-full bg-black text-white py-5 rounded-2xl font-black shadow-xl hover:bg-gray-800 transition-all active:scale-95 flex justify-center items-center">
                {loading ? "Processing..." : "Confirm Reservation"}
              </button>
            </form>
          </>
        ) : (
          <div className="py-8 text-center space-y-6 animate-in zoom-in-50 duration-300">
            <div className="w-20 h-20 bg-green-50 text-green-500 rounded-full flex items-center justify-center mx-auto shadow-inner">
              <CheckCircle size={48} strokeWidth={3} />
            </div>
            
            <div>
              <h2 className="text-3xl font-black text-gray-900 leading-none">Booked!</h2>
              <p className="text-gray-500 font-bold mt-3">
                Claim Code: <span className="text-black bg-yellow-300 px-3 py-1 rounded-lg shadow-sm font-black">{reservationData.reservation.claimCode}</span>
              </p>
            </div>

            <div className="bg-gray-50 p-5 rounded-[2rem] border border-dashed border-gray-200">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-4">Complete Pickup</p>
              <a 
                href={reservationData.whatsappUrl} 
                target="_blank" 
                rel="noreferrer"
                className="w-full bg-[#25D366] text-white py-4 rounded-2xl font-black flex items-center justify-center gap-3 shadow-xl hover:scale-105 transition-transform"
              >
                <MessageCircle size={24} fill="white" />
                Send to WhatsApp
              </a>
            </div>
            
            <button onClick={onClose} className="text-xs font-bold text-gray-400 hover:text-gray-600 transition-colors">Done, Close</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReserveModal;