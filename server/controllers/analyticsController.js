import Reservation from "../models/Reservation.js";
import mongoose from "mongoose";

export const getSalesIntelligence = async (req, res) => {
  try {
    const { range, startDate: customStart, endDate: customEnd } = req.query;
    
    let queryDate = {};

    // ✅ CHECK FOR CUSTOM RANGE FIRST
    if (customStart && customEnd) {
      queryDate = { 
        $gte: new Date(customStart), 
        $lte: new Date(new Date(customEnd).setHours(23, 59, 59, 999)) 
      };
    } else {
      // Logic for relative filtering (same as before)
      let startDate = new Date();
      if (range === '1D') startDate.setHours(0, 0, 0, 0);
      else if (range === '1W') startDate.setDate(startDate.getDate() - 7);
      else if (range === '1M') startDate.setDate(startDate.getDate() - 30);
      else if (range === '1Y') startDate.setDate(startDate.getDate() - 365);
      else startDate = new Date(0);
      queryDate = { $gte: startDate };
    }

    const analytics = await Reservation.aggregate([
      { 
        $match: { 
          status: 'picked-up',
          createdAt: queryDate // Use either custom or relative range
        } 
      },
      // ... rest of your lookup and project stages remain same ...
      { 
        $lookup: { from: "products", localField: "product", foreignField: "_id", as: "pd" } 
      },
      { $unwind: "$pd" },
      {
        $project: {
          quantity: 1,
          name: "$pd.name",
          productId: "$pd._id",
          sellPrice: { $ifNull: ["$priceAtSale", "$pd.price"] },
          costPrice: { $ifNull: ["$costPriceAtSale", "$pd.costPrice"] },
          source: { $ifNull: ["$source", "pos"] }
        }
      },
      {
        $group: {
          _id: "$name",
          productId: { $first: "$productId" },
          unitsSold: { $sum: "$quantity" },
          revenue: { $sum: { $multiply: ["$quantity", "$sellPrice"] } },
          posRevenue: { $sum: { $cond: [{ $eq: ["$source", "pos"] }, { $multiply: ["$quantity", "$sellPrice"] }, 0] } },
          appRevenue: { $sum: { $cond: [{ $eq: ["$source", "app"] }, { $multiply: ["$quantity", "$sellPrice"] }, 0] } },
          profit: { $sum: { $multiply: [{ $subtract: ["$sellPrice", "$costPrice"] }, "$quantity"] } }
        }
      },
      { $sort: { profit: -1 } }
    ]);
    res.json(analytics);
  } catch (error) { res.status(500).json({ message: error.message }); }
};

// Historic Sales (Graph) with Custom Range support
export const getHistoricSales = async (req, res) => {
  try {
    const { range, productId, startDate: customStart, endDate: customEnd } = req.query;
    
    let queryDate = {};
    if (customStart && customEnd) {
      queryDate = { 
        $gte: new Date(customStart), 
        $lte: new Date(new Date(customEnd).setHours(23, 59, 59, 999)) 
      };
    } else {
      let daysToSubtract = 30;
      if (range === '1D') daysToSubtract = 1; 
      if (range === '1W') daysToSubtract = 7;
      if (range === '1Y') daysToSubtract = 365;
      if (range === 'ALL') daysToSubtract = 3650;
      
      const startDate = new Date();
      if (range === '1D') startDate.setHours(0, 0, 0, 0);
      else startDate.setDate(startDate.getDate() - daysToSubtract);
      queryDate = { $gte: startDate };
    }

    const matchQuery = { 
      status: 'picked-up', 
      createdAt: queryDate 
    };

    if (productId && productId !== 'OVERALL' && productId !== 'undefined') {
      try { matchQuery.product = new mongoose.Types.ObjectId(productId); } catch (e) {}
    }

    const stats = await Reservation.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: range === '1D' 
            ? { $hour: "$createdAt" } 
            : { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          revenue: { $sum: { $multiply: ["$quantity", { $ifNull: ["$priceAtSale", 0] }] } },
          profit: { $sum: { $multiply: [{ $subtract: [{ $ifNull: ["$priceAtSale", 0] }, { $ifNull: ["$costPriceAtSale", 0] }] }, "$quantity"] } },
          units: { $sum: "$quantity" }
        }
      },
      { $sort: { "_id": 1 } },
      { $project: { date: "$_id", revenue: 1, profit: 1, units: 1, _id: 0 } }
    ]);

    res.json(stats);
  } catch (error) { res.status(500).json({ message: error.message }); }
};


import * as ss from 'simple-statistics';

export const getInventoryForecast = async (req, res) => {
  try {
    const { productId } = req.query;
    
    // 1. Fetch pichle 14 dinon ki daily sales
    const history = await Reservation.aggregate([
      { $match: { product: productId, status: 'picked-up' } },
      { $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$updatedAt" } },
          totalSold: { $sum: "$quantity" }
      }},
      { $sort: { "_id": 1 } }
    ]);

    if (history.length < 3) return res.json({ predictions: [], trendFactor: 0 });

    // 2. Linear Regression Model
    const dataPoints = history.map((h, index) => [index, h.totalSold]);
    const l = ss.linearRegression(dataPoints);
    const line = ss.linearRegressionLine(l);

    // 3. Next 3 Days Predictions
    const lastIndex = dataPoints.length - 1;
    const predictions = [
      { day: 'Tomorrow', units: Math.max(0, Math.round(line(lastIndex + 1))) },
      { day: 'Next 48h', units: Math.max(0, Math.round(line(lastIndex + 2))) }
    ];

    res.json({ predictions, trendFactor: l.m });
  } catch (error) { res.status(500).json({ message: error.message }); }
};