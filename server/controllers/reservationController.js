import Reservation from "../models/Reservation.js";
import Product from "../models/Product.js";
import Log from "../models/Log.js";

/**
 * Create a new reservation
 * Supports: Normal Shop (via productId) & Smart Bot (via productName)
 */
export const createReservation = async (req, res) => {
  try {
    const { productId, productName, customerPhone, quantity, pickupTime } = req.body;

    let targetProduct;

    // 1. HYBRID PRODUCT RESOLUTION LOGIC
    if (productId) {
      // Manual Shop Scenario: Seedha ID se dhoondo
      targetProduct = await Product.findById(productId);
    } else if (productName) {
      // Smart Bot Scenario: Name se search karo (Case-insensitive)
      targetProduct = await Product.findOne({ 
        name: { $regex: new RegExp(`^${productName}$`, 'i') } 
      });
    }

    // Validation: Product milna zaroori hai
    if (!targetProduct) {
      return res.status(404).json({ message: "Product not found in inventory" });
    }

    // Validation: Stock check
    if (targetProduct.quantity < quantity) {
      return res.status(400).json({ 
        message: `Insufficient stock. Only ${targetProduct.quantity} units left.` 
      });
    }

    // 2. GENERATE UNIQUE CLAIM CODE
    const claimCode = `SB-${Math.floor(1000 + Math.random() * 9000)}`;

    // 3. CREATE RESERVATION
    const reservation = await Reservation.create({
      product: targetProduct._id,
      customerPhone,
      quantity: Number(quantity),
      pickupTime,
      claimCode,
      status: 'pending'
    });

    // 4. STOCK DEDUCTION (Atomic Update)
    targetProduct.quantity -= Number(quantity);
    await targetProduct.save();

    // 5. SMART ACTIVITY LOGGING
    const source = productId ? "Web Shop" : "Smart Bot";
    await Log.create({
      type: 'RESERVE',
      msg: `[${source}] ${quantity}x ${targetProduct.name} reserved by ${customerPhone}. Code: ${claimCode}`
    });

    // 6. WHATSAPP BRIDGE LOGIC
    const OWNER_PHONE = "917206008485"; 
    const waMessage = encodeURIComponent(
      `*NEW RESERVATION (${source})* 🚀\n\n` +
      `*Item:* ${targetProduct.name}\n` +
      `*Qty:* ${quantity}\n` +
      `*Customer:* ${customerPhone}\n` +
      `*Pickup:* ${pickupTime}\n` +
      `*Code:* ${claimCode}\n\n` +
      `_Please keep the stock aside._`
    );
    
    const whatsappUrl = `https://wa.me/${OWNER_PHONE}?text=${waMessage}`;

    res.status(201).json({ 
      success: true, 
      message: "Reservation created successfully",
      reservation, 
      whatsappUrl 
    });

  } catch (error) {
    console.error("Reservation Error:", error);
    res.status(500).json({ message: "Internal Server Error", error: error.message });
  }
};

/**
 * Complete a reservation (Handover to Customer)
 * OWNER SIDE
 */
// controllers/reservationController.js

export const completeReservation = async (req, res) => {
  try {
    // 1. Populate 'product' zaroori hai taaki uska ID aur info mil sake
    const reservation = await Reservation.findById(req.params.id).populate("product");
    
    if (!reservation) {
      return res.status(404).json({ message: "Reservation entry missing in registry" });
    }

    if (reservation.status !== "pending") {
      return res.status(400).json({ message: `Order is already ${reservation.status}` });
    }

    // 2. SAFETY CHECK: Agar product inventory se gayab ho chuka hai
    if (!reservation.product) {
       return res.status(400).json({ message: "Associated product no longer exists in inventory" });
    }

    // 3. Status Transition
    reservation.status = "ready-to-bill";
    await reservation.save();

    // 4. Log Action
    await Log.create({
      type: 'RESERVE',
      msg: `Reservation ${reservation.claimCode} validated. Ready for terminal settlement.`
    });

    // 5. SUCCESS RESPONSE: Directing Frontend to Billing
    res.json({ 
      success: true, 
      message: "Ready for Billing", 
      redirectData: {
        productId: reservation.product._id, // ✅ ID confirm
        quantity: reservation.quantity || 1,
        reservationId: reservation._id,
        customerPhone: reservation.customerPhone || "WALKIN"
      } 
    });
  } catch (error) {
    console.error("🔥 CRITICAL CONTROLLER ERROR:", error.message);
    res.status(500).json({ 
      message: "Internal Logic Failure", 
      error: error.message 
    });
  }
};
/**
 * Fetch all reservations with product details
 * OWNER SIDE
 */



export const getReservations = async (req, res) => {
  try {
    const { source } = req.query; // POS ya CUSTOMER_APP
    
    // Console for Debugging
    console.log(`[RESERVATION API] Fetching data for Source: ${source || 'ALL'}`);

    // Filter build karo: Agar source POS hai toh wahi dikhao, varna CUSTOMER_APP
    const query = source ? { orderSource: source } : {};
    
    const reservations = await Reservation.find(query)
      .populate("product", "name price category image")
      .sort({ createdAt: -1 });

    console.log(`[RESERVATION API] Found ${reservations.length} records`);
    res.json(reservations);
  } catch (error) {
    console.error("[RESERVATION API ERROR]", error.message);
    res.status(500).json({ message: error.message });
  }
};


// NOTE: processQuickBill mein Reservation.create karte waqt 
// orderSource: "POS" aur status: "picked-up" zaroor bhejein.

// controllers/reservationController.js

/**
 * Discard a reservation (Owner only)
 * Logic: Delete reservation and RESTORE stock to product
 */
export const discardReservation = async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id);
    if (!reservation) return res.status(404).json({ message: "Reservation not found" });

    // 1. Restore Stock if it was pending
    if (reservation.status === 'pending') {
      await Product.findByIdAndUpdate(reservation.product, {
        $inc: { quantity: reservation.quantity }
      });
    }

    // 2. Log Action
    await Log.create({
      type: 'RESERVE',
      msg: `Reservation ${reservation.claimCode} discarded by owner. Stock restored.`
    });

    // 3. Remove Entry
    await Reservation.findByIdAndDelete(req.params.id);

    res.json({ success: true, message: "Reservation discarded and stock restored" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};