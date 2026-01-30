import LostSale from "../models/LostSale.js";

/**
 * LOG LOST SALE (Customer Side)
 * Triggered when a search returns zero results.
 */
export const logLostSale = async (req, res) => {
  try {
    const { searchTerm } = req.body;

    if (!searchTerm || searchTerm.trim().length < 2) {
      return res.status(400).json({ message: "Invalid search term" });
    }

    // Using searchTerm as the key to match your model
    const record = await LostSale.findOneAndUpdate(
      { searchTerm: searchTerm.toLowerCase().trim() },
      { 
        $inc: { count: 1 }, 
        lastAttempt: Date.now() 
      },
      { upsert: true, new: true }
    );

    res.status(200).json(record);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * GET REPORT (Owner Side)
 * Fetches the top missed opportunities for the Dashboard.
 */
// controllers/LostSaleController.js
import Product from "../models/Product.js";

export const getLostSalesReport = async (req, res) => {
  try {
    const report = await LostSale.find().sort({ count: -1 }).limit(10);
    
    // Enrichment: Har searchTerm ke liye image dhoondho
    const enrichedReport = await Promise.all(report.map(async (item) => {
       const product = await Product.findOne({ 
         name: { $regex: new RegExp(`^${item.searchTerm}$`, 'i') } 
       }).select('image');
       
       return { ...item._doc, image: product?.image || null };
    }));
      
    res.status(200).json(enrichedReport);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch report", error: error.message });
  }
};