import mongoose from 'mongoose';

const ledgerSchema = new mongoose.Schema({
  date: { type: Date, default: Date.now, unique: true },
  totalSales: { type: Number, default: 0 }, // Calculated from Reservations/Sales
  expenses: [{
    description: String,
    amount: Number,
    category: { type: String, default: 'General' }
  }],
  totalExpenses: { type: Number, default: 0 },
  cashInHand: { type: Number, default: 0 }, // Physical cash owner counted
  closingBalance: { type: Number, default: 0 }, // (Sales - Expenses)
  note: String,
  isClosed: { type: Boolean, default: false }
}, { timestamps: true });

export default mongoose.model('Ledger', ledgerSchema);