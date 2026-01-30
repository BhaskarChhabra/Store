import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { IndianRupee, Receipt, Plus, Trash2, CheckCircle2, Wallet } from 'lucide-react';

const Ledger = () => {
  const [ledger, setLedger] = useState(null);
  const [expense, setExpense] = useState({ description: '', amount: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchTodayLedger(); }, []);

  const fetchTodayLedger = async () => {
    const { data } = await api.get('/ledger/today');
    setLedger(data);
    setLoading(false);
  };

  const handleAddExpense = async (e) => {
    e.preventDefault();
    const { data } = await api.post('/ledger/expense', {
      ledgerId: ledger._id,
      ...expense
    });
    setLedger(data);
    setExpense({ description: '', amount: '' });
  };

  if (loading) return <div className="p-20 text-center font-black">OPENING BOOKS...</div>;

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8 pb-20">
      <header>
        <h1 className="text-5xl font-black text-gray-900 tracking-tighter italic">ROZNAMCHA</h1>
        <p className="text-gray-400 font-bold uppercase tracking-widest text-[10px] mt-2">Daily Cash & Expense Ledger</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard title="Today's Sales" value={ledger.totalSales} color="green" icon={<IndianRupee />} />
        <StatCard title="Today's Expenses" value={ledger.totalExpenses} color="red" icon={<Receipt />} />
        <StatCard title="Net Cash-In-Hand" value={ledger.totalSales - ledger.totalExpenses} color="black" icon={<Wallet />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Expense Form */}
        <div className="bg-white p-8 rounded-[3rem] border border-gray-100 shadow-sm">
          <h3 className="text-xl font-black mb-6">Record New Expense</h3>
          <form onSubmit={handleAddExpense} className="space-y-4">
            <input 
              required
              className="w-full p-4 bg-gray-50 rounded-2xl outline-none focus:ring-2 ring-black font-bold"
              placeholder="Description (e.g. Chai, Electricity, Repair)"
              value={expense.description}
              onChange={(e) => setExpense({...expense, description: e.target.value})}
            />
            <input 
              required
              type="number"
              className="w-full p-4 bg-gray-50 rounded-2xl outline-none focus:ring-2 ring-black font-bold"
              placeholder="Amount (₹)"
              value={expense.amount}
              onChange={(e) => setExpense({...expense, amount: e.target.value})}
            />
            <button className="w-full bg-black text-white py-4 rounded-2xl font-black flex items-center justify-center gap-2">
              <Plus size={20} /> Add to Ledger
            </button>
          </form>
        </div>

        {/* Expense List */}
        <div className="bg-white p-8 rounded-[3rem] border border-gray-100 shadow-sm overflow-hidden">
          <h3 className="text-xl font-black mb-6">Expense Breakout</h3>
          <div className="space-y-3 max-h-[300px] overflow-y-auto">
            {ledger.expenses.map((exp, idx) => (
              <div key={idx} className="flex justify-between items-center p-4 bg-gray-50 rounded-2xl border border-gray-100">
                <span className="font-bold text-gray-700">{exp.description}</span>
                <span className="font-black text-red-500">- ₹{exp.amount}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, color, icon }) => (
  <div className={`p-8 rounded-[2.5rem] shadow-sm border border-gray-50 ${color === 'black' ? 'bg-black text-white' : 'bg-white text-gray-900'}`}>
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${color === 'green' ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-500'}`}>
      {icon}
    </div>
    <p className="text-[10px] font-black uppercase tracking-widest opacity-60">{title}</p>
    <h2 className="text-4xl font-black mt-1">₹{value.toLocaleString()}</h2>
  </div>
);

export default Ledger;