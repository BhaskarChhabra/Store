import Product from "../models/Product.js";

/**
 * Updates stock using Atomic operations.
 * This prevents data corruption if two people update stock at once.
 */
export const updateInventory = async ({ productId, quantityChange, actionType, source, note }) => {
  
  // 1. Find and update quantity using $inc (Atomic)
  // Positive quantityChange = Add stock, Negative = Sale/Reduction
  const updatedProduct = await Product.findByIdAndUpdate(
    productId,
    { $inc: { quantity: quantityChange } },
    { new: true, runValidators: true }
  );

  if (!updatedProduct) {
    throw new Error("Product not found in database.");
  }

  // 2. Safety Valve: Prevent Negative Stock
  // If the update resulted in stock < 0, we must reverse it
  if (updatedProduct.quantity < 0) {
    await Product.findByIdAndUpdate(productId, { $inc: { quantity: -quantityChange } });
    throw new Error(`Insufficient stock for ${updatedProduct.name}. Operation cancelled.`);
  }

  // 3. Traceability Log
  // This is where you'd save to a 'Transaction' collection in the future
  console.log(`[TRX LOG]: ${actionType} | Change: ${quantityChange} | Source: ${source} | Note: ${note}`);

  return updatedProduct;
};