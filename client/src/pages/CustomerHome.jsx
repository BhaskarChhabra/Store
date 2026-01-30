import React from 'react';
import { ShoppingBag, Star, Clock, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';

const CustomerHome = () => {
  const user = JSON.parse(localStorage.getItem('user')) || {};

  return (
    <div className="min-h-screen bg-[#FBFBFB] p-6">
      <div className="max-w-4xl mx-auto space-y-8 mt-10">
        {/* Welcome Section */}
        <div className="bg-white p-10 rounded-[3rem] shadow-sm border border-gray-100 relative overflow-hidden">
          <div className="relative z-10">
            <h1 className="text-4xl font-black text-gray-900 tracking-tight">
              Hello, {user.name || 'Guest'}! 👋
            </h1>
            <p className="text-gray-400 font-bold mt-2 uppercase text-xs tracking-widest">
              Welcome to your personal shopping hub
            </p>
            <div className="mt-8 flex gap-4">
              <Link to="/my-orders" className="bg-blue-600 text-white px-8 py-4 rounded-2xl font-black flex items-center gap-2 hover:bg-blue-700 transition-all shadow-xl shadow-blue-100">
                <ShoppingBag size={20} /> View My Purchases
              </Link>
            </div>
          </div>
          <div className="absolute -right-10 -bottom-10 opacity-5 scale-150 rotate-12">
            <ShoppingBag size={300} />
          </div>
        </div>

        {/* Quick Stats/Info */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-3xl border border-gray-100 flex items-center gap-4">
            <div className="bg-orange-50 text-orange-500 p-3 rounded-2xl"><Clock size={24} /></div>
            <div>
              <p className="text-[10px] font-black text-gray-400 uppercase">Store Hours</p>
              <p className="font-bold text-gray-900">9 AM - 9 PM</p>
            </div>
          </div>
          <div className="bg-white p-6 rounded-3xl border border-gray-100 flex items-center gap-4">
            <div className="bg-green-50 text-green-500 p-3 rounded-2xl"><Star size={24} /></div>
            <div>
              <p className="text-[10px] font-black text-gray-400 uppercase">Loyalty Status</p>
              <p className="font-bold text-gray-900">Silver Member</p>
            </div>
          </div>
          <div className="bg-white p-6 rounded-3xl border border-gray-100 flex items-center gap-4">
            <div className="bg-blue-50 text-blue-500 p-3 rounded-2xl"><MapPin size={24} /></div>
            <div>
              <p className="text-[10px] font-black text-gray-400 uppercase">Location</p>
              <p className="font-bold text-gray-900">Main Market, IN</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerHome;