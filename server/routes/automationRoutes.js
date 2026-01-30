import express from 'express';
import axios from 'axios';
import Customer from '../models/Customer.js';

const router = express.Router();

// Helper: 7-day overdue logic check
const isOverdue = (customer) => {
  if (!customer.ledger || customer.ledger.length === 0) return false;
  const lastEntry = new Date(customer.ledger[customer.ledger.length - 1].date);
  const diffDays = Math.floor((new Date() - lastEntry) / (1000 * 3600 * 24));
  return diffDays >= 7;
};

router.post('/whatsapp-blast', async (req, res) => {
  const token = process.env.WHATSAPP_TOKEN;
  const phoneID = process.env.WHATSAPP_PHONE_ID;

  try {
    // Fetch customers who are in Smart Mode and have a balance
    const customers = await Customer.find({ autoRemindersEnabled: true, creditBalance: { $gt: 0 } });
    let sentCount = 0;

    for (const customer of customers) {
      try {
        await axios.post(`https://graph.facebook.com/v17.0/${phoneID}/messages`, {
          messaging_product: "whatsapp",
          to: customer.phone,
          type: "template",
          template: {
            name: "payment_reminder_direct", // Must match your Template Name
            language: { code: "en" },
            components: [
              {
                type: "body",
                parameters: [
                  { type: "text", text: customer.name }, // Maps to {{1}}
                  { type: "text", text: customer.creditBalance.toString() } // Maps to {{2}}
                ]
              }
            ]
          }
        }, { headers: { Authorization: `Bearer ${token}` } });
        
        sentCount++;
        console.log(`✅ Message sent to ${customer.name}`);
      } catch (err) {
        console.error(`❌ Failed for ${customer.name}:`, err.response?.data);
      }
    }
    res.json({ success: true, count: sentCount });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
export default router;