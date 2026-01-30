import Ledger from "../models/Ledger.js";
import Reservation from "../models/Reservation.js";

export const getDailySummary = async (req, res) => {
  try {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    // 1. Calculate Today's Total Sales from completed reservations
    const salesData = await Reservation.aggregate([
      { $match: { status: 'picked-up', updatedAt: { $gte: startOfDay } } },
      { $group: { _id: null, total: { $sum: { $multiply: ["$quantity", 50] } } } } // Note: replace 50 with actual price lookup if needed
    ]);

    const totalSales = salesData.length > 0 ? salesData[0].total : 0;

    // 2. Find or Create today's ledger
    let ledger = await Ledger.findOne({ 
      date: { $gte: startOfDay, $lt: new Date(startOfDay.getTime() + 24*60*60*1000) } 
    });

    if (!ledger) {
      ledger = await Ledger.create({ totalSales });
    } else {
      ledger.totalSales = totalSales;
      await ledger.save();
    }

    res.json(ledger);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const addExpense = async (req, res) => {
  try {
    const { ledgerId, description, amount } = req.body;
    const ledger = await Ledger.findById(ledgerId);
    
    ledger.expenses.push({ description, amount });
    ledger.totalExpenses += Number(amount);
    ledger.closingBalance = ledger.totalSales - ledger.totalExpenses;
    
    await ledger.save();
    res.json(ledger);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};