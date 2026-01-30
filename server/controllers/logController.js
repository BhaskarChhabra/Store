import Log from "../models/Log.js";
import Product from "../models/Product.js";

export const getLogs = async (req, res) => {
  try {
    // 1. Fetch logs with a safety limit
    const logs = await Log.find(req.query || {})
      .sort({ createdAt: -1 })
      .limit(30);

    const enrichedLogs = await Promise.all(logs.map(async (log) => {
      let productImage = null;
      
      // ✅ SAFETY: Fallback agar createdAt missing ho
      const logDate = log.createdAt || new Date(); 

      try {
        if (log.msg && log.msg.includes('"')) {
          const itemName = log.msg.split('"')[1]; 
          const product = await Product.findOne({ 
            name: { $regex: new RegExp(`^${itemName}$`, 'i') } 
          }).select('image');
          if (product?.image) productImage = product.image;
        }
      } catch (innerErr) {
        console.error("⚠️ Enrichment logic failed for one entry:", innerErr.message);
      }

      // Convert to plain object and add safe timestamp
      return { 
        ...log._doc, 
        productImage,
        timestamp: logDate.getTime() // 👈 Ab crash nahi hoga
      };
    }));

    res.json(enrichedLogs);
  } catch (error) {
    console.error("❌ Log Fetch Error:", error);
    res.status(500).json({ message: "Logs error", error: error.message });
  }
};