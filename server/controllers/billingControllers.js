import Product from "../models/Product.js";
import Reservation from "../models/Reservation.js";
import Invoice from "../models/Invoice.js"; 

export const processQuickBill = async (req, res) => {
  try {
    const { items, paymentMethod, totalAmount, customerId, reservationId, customerDetails } = req.body;
    
    let finalCustomerName = customerDetails?.name || "Walk-in Guest";
    const invoiceItems = []; 
    const processedReservationIds = []; // To track all linked records

    if (items && items.length > 0) {
      for (const item of items) {
        const product = await Product.findById(item._id);
        if (!product) continue;

        const qtyToBill = Number(item.billQty) || 0;
        
        invoiceItems.push({
          productId: product._id,
          name: product.name,
          quantity: qtyToBill,
          price: product.price,
          total: product.price * qtyToBill
        });

        let existingRes = null;
        if (reservationId) {
          existingRes = await Reservation.findOne({ _id: reservationId, product: item._id });
        }

        if (existingRes) {
          // Logic for reserved item (Extra stock handling)
          if (qtyToBill > existingRes.quantity) {
            const extraQty = qtyToBill - existingRes.quantity;
            product.quantity -= extraQty;
            await product.save();
          }
          existingRes.status = 'picked-up';
          existingRes.quantity = qtyToBill;
          existingRes.priceAtSale = product.price;
          existingRes.costPriceAtSale = product.costPrice;
          existingRes.orderSource = 'POS';
          await existingRes.save();
          processedReservationIds.push(existingRes._id);
        } else {
          // New item added during billing
          product.quantity -= qtyToBill;
          await product.save();

          const newRes = await Reservation.create({
            product: item._id,
            quantity: qtyToBill,
            priceAtSale: product.price,
            costPriceAtSale: product.costPrice,
            status: 'picked-up',
            orderSource: 'POS',
            customerPhone: customerId ? "REGISTERED" : (customerDetails?.phone || "WALKIN"),
            claimCode: `ADDON-${Date.now().toString().slice(-4)}`
          });
          processedReservationIds.push(newRes._id);
        }
      }
    }

    // 1. Create Invoice Snapshot
    const invoice = await Invoice.create({
      invoiceNumber: `INV-${Date.now().toString().slice(-6)}`,
      reservationId: reservationId || null,
      customerName: finalCustomerName,
      customerPhone: customerDetails?.phone || "N/A",
      items: invoiceItems,
      totalAmount: totalAmount,
      paymentMethod: paymentMethod
    });

    // 2. ✅ CRITICAL SYNC: Link this Invoice ID to ALL processed items
    await Reservation.updateMany(
      { _id: { $in: processedReservationIds } },
      { $set: { invoiceId: invoice._id } }
    );

    res.status(200).json({ 
      success: true, 
      invoiceId: invoice._id,
      message: "Bill Settled & All Items Linked to Invoice." 
    });

  } catch (error) {
    res.status(500).json({ message: "Billing failed: " + error.message });
  }
};