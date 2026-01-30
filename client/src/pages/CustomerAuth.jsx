import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Lock, Mail, ArrowRight, User, Phone, ShoppingBag } from 'lucide-react';

const CustomerAuth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', password: '' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // ... (Imports same rahenge)

const handleAction = async (e) => {
  e.preventDefault();
  setLoading(true);
  const endpoint = isLogin ? '/customers/login' : '/customers/signup'; 
  
  try {
    const { data } = await api.post(endpoint, formData);
    localStorage.setItem('user', JSON.stringify(data.user));
    
    // Sab ko root '/' par bhejo, App.jsx khud decide karega kahan jana hai
    navigate('/'); 
    
    window.location.reload(); 
  } catch (err) {
    alert(err.response?.data?.message || "Authentication failed.");
  } finally {
    setLoading(false);
  }
};
// ... (JSX same rahega)

  return (
    <div className="min-h-screen bg-[#FBFBFB] flex items-center justify-center p-6">
      <div className="bg-white w-full max-w-md p-10 rounded-[2.5rem] shadow-xl border border-gray-100 animate-in fade-in zoom-in-95 duration-500">
        
        <div className="text-center mb-10">
          <div className="bg-blue-600 text-white w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-blue-200">
            <ShoppingBag size={32} />
          </div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">
            {isLogin ? "Welcome Back" : "Create Account"}
          </h1>
          <p className="text-gray-400 font-medium mt-1">
            {isLogin ? "Login to see your purchases" : "Join our store community"}
          </p>
        </div>

        <form onSubmit={handleAction} className="space-y-5">
          {!isLogin && (
            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Full Name</label>
              <div className="relative">
                <User className="absolute left-4 top-4 text-gray-300" size={20} />
                <input type="text" required className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-4 focus:ring-blue-500/5 transition-all" placeholder="John Doe" onChange={(e) => setFormData({...formData, name: e.target.value})} />
              </div>
            </div>
          )}

          <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-4 top-4 text-gray-300" size={20} />
              <input type="email" required className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-4 focus:ring-blue-500/5 transition-all" placeholder="you@example.com" onChange={(e) => setFormData({...formData, email: e.target.value})} />
            </div>
          </div>

          {!isLogin && (
            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Phone Number</label>
              <div className="relative">
                <Phone className="absolute left-4 top-4 text-gray-300" size={20} />
                <input type="tel" required className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-4 focus:ring-blue-500/5 transition-all" placeholder="+91 0000000000" onChange={(e) => setFormData({...formData, phone: e.target.value})} />
              </div>
            </div>
          )}

          <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Password</label>
            <div className="relative">
              <Lock className="absolute left-4 top-4 text-gray-300" size={20} />
              <input type="password" required className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-4 focus:ring-blue-500/5 transition-all" placeholder="••••••••" onChange={(e) => setFormData({...formData, password: e.target.value})} />
            </div>
          </div>

          <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white py-5 rounded-2xl font-bold text-lg shadow-xl shadow-blue-100 hover:bg-blue-700 transition-all active:scale-[0.98] flex items-center justify-center gap-2">
            {loading ? "Processing..." : (isLogin ? "Sign In" : "Register")}
            {!loading && <ArrowRight size={20} />}
          </button>
        </form>

        <div className="mt-8 text-center">
          <p className="text-gray-500 font-medium">
            {isLogin ? "Don't have an account?" : "Already have an account?"}
            <button onClick={() => setIsLogin(!isLogin)} className="ml-2 text-blue-600 font-black hover:underline">
              {isLogin ? "Sign Up" : "Login"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default CustomerAuth;