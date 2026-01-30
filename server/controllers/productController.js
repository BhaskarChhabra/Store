import Product from "../models/Product.js";
import { updateInventory } from "./inventoryHelper.js";
import Reservation from "../models/Reservation.js";
import Log from "../models/Log.js";

export const createProduct = async (req, res) => {
  try {
    const { name, price, costPrice, image, description, specs, brand } = req.body;
    
    const product = await Product.create({
      ...req.body,
      description,
      specs,
      brand,
      priceHistory: [{ price, costPrice, date: new Date() }]
    });
    
    await Log.create({ type: 'STOCK', msg: `Catalog Upgrade: ${product.name} with full specs.` });
    res.status(201).json(product);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// FULL PRODUCT UPDATE (Generic for Modal)
export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = { ...req.body };
    const product = await Product.findById(id);
    if (!product) return res.status(404).json({ message: "Product not found" });

    const isPriceChanged = updateData.price !== product.price || updateData.costPrice !== product.costPrice;

    const updatedProduct = await Product.findByIdAndUpdate(
      id,
      { 
        $set: updateData,
        ...(isPriceChanged && { 
          $push: { 
            priceHistory: { 
              price: updateData.price || product.price, 
              costPrice: updateData.costPrice || product.costPrice, 
              date: new Date() 
            } 
          } 
        })
      },
      { new: true, runValidators: true }
    );

    await Log.create({ type: 'STOCK', msg: `Product Updated: ${updatedProduct.name}` });
    res.json(updatedProduct);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const updateProductStock = async (req, res) => {
  try {
    const { quantityChange, actionType, source, note, price, costPrice } = req.body;
    if (quantityChange === undefined) return res.status(400).json({ message: "quantityChange is required" });
    const updateData = {};
    if (price !== undefined || costPrice !== undefined) {
      updateData.$push = { priceHistory: { price, costPrice, date: new Date() } };
    }
    const updatedProduct = await updateInventory({
      productId: req.params.id,
      quantityChange: Number(quantityChange),
      actionType: actionType || "ADJUSTMENT",
      source: source || "MANUAL",
      note: note || "",
      extraUpdates: updateData
    });
    await Log.create({ type: 'STOCK', msg: `Inventory Change: ${updatedProduct.name}` });
    res.json(updatedProduct);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const getProducts = async (req, res) => {
  try {
    const { search, category } = req.query;
    let query = { isActive: true };
    if (search) query.name = { $regex: search, $options: "i" };
    if (category) query.category = category;
    const products = await Product.find(query).sort({ updatedAt: -1 });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * ✅ UPDATED SNAPSHOT LOGIC
 * Ab ye sirf un records ko count karega jo 'picked-up' hain (Sales).
 * Honey (11 units) aur Dairy Milk dono aggregate hoke actual profit dikhayenge.
 */
export const getBusinessSnapshot = async (req, res) => {
  try {
    // 1. Inventory Stats
    const invStats = await Product.aggregate([
      { $match: { isActive: true } },
      { $group: {
          _id: null,
          totalItems: { $sum: "$quantity" },
          inventoryValue: { $sum: { $multiply: ["$quantity", "$costPrice"] } },
          potentialRevenue: { $sum: { $multiply: ["$quantity", "$price"] } },
          lowStockCount: { $sum: { $cond: [{ $lte: ["$quantity", "$lowStockThreshold"] }, 1, 0] } }
      }}
    ]);

    // 2. ✅ REAL REVENUE & PROFIT SYNC
    // Isme saare orders (Reservation transitions + Direct POS Sales) covered hain.
    const salesStats = await Reservation.aggregate([
      { $match: { status: 'picked-up' } },
      { $group: {
          _id: null,
          actualRevenue: { $sum: { $multiply: ["$quantity", "$priceAtSale"] } },
          actualCost: { $sum: { $multiply: ["$quantity", "$costPriceAtSale"] } },
          posRevenue: { $sum: { $cond: [{ $eq: ["$orderSource", "POS"] }, { $multiply: ["$quantity", "$priceAtSale"] }, 0] } },
          appRevenue: { $sum: { $cond: [{ $eq: ["$orderSource", "CUSTOMER_APP"] }, { $multiply: ["$quantity", "$priceAtSale"] }, 0] } }
      }}
    ]);

    const snapshot = invStats[0] || {};
    const sales = salesStats[0] || { actualRevenue: 0, actualCost: 0, posRevenue: 0, appRevenue: 0 };

    res.json({
      ...snapshot,
      actualRevenue: sales.actualRevenue,
      netProfit: sales.actualRevenue - sales.actualCost, // Honey (110 profit) + Dairy Milk profit
      posRevenue: sales.posRevenue,
      appRevenue: sales.appRevenue,
      potentialProfit: (snapshot.potentialRevenue || 0) - (snapshot.inventoryValue || 0)
    });
  } catch (error) {
    res.status(500).json({ message: "Dashboard compilation failed", error: error.message });
  }
};

export const directSale = async (req, res) => {
  try {
    const { productId, quantitySold } = req.body;
    const product = await Product.findById(productId);
    if (!product || product.quantity < quantitySold) return res.status(400).json({ message: "Invalid product or low stock" });
    
    // Direct Sale locks price at sale time
    await Reservation.create({
      product: productId,
      quantity: Number(quantitySold),
      priceAtSale: product.price,       
      costPriceAtSale: product.costPrice, 
      customerPhone: "9999999999",
      status: 'picked-up',
      orderSource: 'POS',
      claimCode: `WALKIN-${Date.now().toString().slice(-4)}`,
      pickupTime: new Date()
    });

    product.quantity -= Number(quantitySold);
    await product.save();
    await Log.create({ type: 'SALE', msg: `Quick Sale: ${product.name}` });
    res.status(200).json({ success: true, newQuantity: product.quantity });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateByName = async (req, res) => {
  const { name, quantity, price, image } = req.body;
  try {
    const existingProduct = await Product.findOneAndUpdate(
      { name: { $regex: new RegExp(`^${name}$`, "i") } },
      { 
        $inc: { quantity: Number(quantity) },
        $set: { image: image }, 
        $push: { priceHistory: { price, date: new Date() } } 
      },
      { new: true }
    );
    if (existingProduct) return res.json({ status: "UPDATED", product: existingProduct });
    const newProduct = await Product.create({ ...req.body, category: "Uncategorized", priceHistory: [{ price: price || 0, date: new Date() }] });
    res.status(201).json({ status: "CREATED", product: newProduct });
  } catch (error) {
    res.status(500).json({ message: "Smart Sync Failed", error: error.message });
  }
};

export const getCategoryStats = async (req, res) => {
  try {
    const stats = await Product.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: "$category", categoryValue: { $sum: { $multiply: ["$quantity", "$costPrice"] } }, avgPrice: { $avg: "$price" }, itemCount: { $sum: 1 } } },
      { $sort: { categoryValue: -1 } }
    ]);
    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findById(id);
    if (!product) return res.status(404).json({ message: "Product not found" });

    await Product.findByIdAndDelete(id);
    await Log.create({ type: 'STOCK', msg: `DELETED: Product "${product.name}" was removed.` });
    res.status(200).json({ success: true, message: "Product deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Delete failed: " + error.message });
  }
};

export const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findById(id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: "Server Error: " + error.message });
  }
};