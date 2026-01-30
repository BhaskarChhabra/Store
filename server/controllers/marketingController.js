import Product from "../models/Product.js";

/**
 * AI Marketing Engine: Identifies stagnant stock and suggests sales
 */
export const getFlashSaleSuggestions = async (req, res) => {
  try {
    // Logic: Find items with quantity > 20 that haven't been touched in 7 days
    const stagnantLimit = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const stagnantItems = await Product.find({
      isActive: true,
      quantity: { $gt: 20 },
      updatedAt: { $lt: stagnantLimit }
    }).limit(3); // Just top 3 suggestions to keep dashboard clean

    const suggestions = stagnantItems.map(item => {
      const discount = 15; // 15% discount suggestion
      const salePrice = Math.floor(item.price * (1 - discount / 100));
      
      return {
        id: item._id,
        name: item.name,
        currentPrice: item.price,
        suggestedPrice: salePrice,
        suggestedDiscount: `${discount}%`,
        reason: `Overstocked: ${item.quantity} units sitting idle for 7+ days.`,
        whatsappTemplate: `*OFFER AT ${item.name.toUpperCase()}* 🔥\n\nStock clearance sale! Get *${item.name}* at just *₹${salePrice}* (was ₹${item.price}).\n\nLimited stock available. Reply to reserve yours now! 🚀`
      };
    });

    res.json(suggestions);
  } catch (error) {
    res.status(500).json({ message: "Marketing engine failed", error: error.message });
  }
};