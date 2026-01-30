import Product from "../models/Product.js";
import InventoryLog from "../models/InventoryLog.js";

export const getDashboardSummary = async (req, res) => {
  try {
    // 1. STATS: Total Assets & Potential Profit
    const allProducts = await Product.find({ isActive: true });
    
    const inventoryValue = allProducts.reduce((acc, p) => acc + (p.quantity * p.price), 0);
    // Assuming you add a 'costPrice' field later; for now, let's estimate 20% margin as profit
    const potentialProfit = allProducts.reduce((acc, p) => acc + (p.quantity * (p.price * 0.20)), 0);

    // 2. LOW STOCK
    const lowStockProducts = await Product.find({
      isActive: true,
      $expr: { $lte: ["$quantity", "$lowStockThreshold"] }
    });

    // 3. SALES TREND DATA (Last 7 Days for the Chart)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const salesTrend = await InventoryLog.aggregate([
      {
        $match: {
          actionType: "SALE",
          timestamp: { $gte: sevenDaysAgo }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: "%d %b", date: "$timestamp" } },
          amount: { $sum: { $abs: "$quantityChange" } } // In a real app, multiply by price here
        }
      },
      { $sort: { "_id": 1 } }
    ]);

    // 4. BEST SELLING ITEM
    const bestSelling = await InventoryLog.aggregate([
      { $match: { actionType: "SALE", timestamp: { $gte: sevenDaysAgo } } },
      { $group: { _id: "$productId", totalSold: { $sum: { $abs: "$quantityChange" } } } },
      { $sort: { totalSold: -1 } },
      { $limit: 1 }
    ]);

    let bestSellingItem = "None";
    if (bestSelling.length > 0) {
      const product = await Product.findById(bestSelling[0]._id);
      bestSellingItem = product ? product.name : "None";
    }

    res.json({
      inventoryValue,
      potentialProfit,
      totalItems: allProducts.length,
      lowStockCount: lowStockProducts.length,
      salesData: salesTrend, // This feeds the chart
      bestSellingItem,
      lowStockProducts
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};