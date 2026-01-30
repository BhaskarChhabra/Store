import axios from 'axios';

const WHATSAPP_TOKEN = process.env.WHATSAPP_ACCESS_TOKEN;
const PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_ID;

export const sendAutomatedWhatsApp = async (customer) => {
  // 1. Phone Number Format Verification
  const formattedPhone = customer.phone.startsWith('91') ? customer.phone : `91${customer.phone}`;
  const upiLink = `upi://pay?pa=8888888888@ybl&pn=StoreBrain&am=${customer.creditBalance}&cu=INR`;

  console.log("--- 📡 WHATSAPP AUTOMATION START ---");
  console.log(`👤 Target Customer: ${customer.name}`);
  console.log(`📱 Target Phone: ${formattedPhone} (Confirmed)`); // Phone number confirmation
  console.log(`💰 Balance Due: ₹${customer.creditBalance}`);

  try {
    console.log("📨 Constructing Meta API Payload...");
    
    const payload = {
      messaging_product: "whatsapp",
      to: formattedPhone, 
      type: "template",
      template: {
        name: "payment_reminder_direct", // Aapka naya template name
        language: { code: "en" }, // Exact match with Meta Dashboard
        components: [
          {
            type: "body",
            parameters: [
              { type: "text", text: customer.name },
              { type: "text", text: customer.creditBalance.toString() }
            ]
          }
        ]
      }
    };

    console.log("🚀 Sending POST request to Meta Cloud API...");
    
    const response = await axios.post(
      `https://graph.facebook.com/v17.0/${PHONE_NUMBER_ID}/messages`, 
      payload, 
      { headers: { 'Authorization': `Bearer ${WHATSAPP_TOKEN}` } }
    );

    console.log("✅ Meta Response Received Successfully!");
    console.log("🆔 Message ID:", response.data.messages[0].id);
    console.log("--- 🏁 AUTOMATION SUCCESS ---");
    
    return { success: true, messageId: response.data.messages[0].id };

  } catch (error) {
    console.error("❌ --- WHATSAPP AUTOMATION FAILED ---");
    if (error.response) {
      console.error("📊 Status Code:", error.response.status);
      console.error("📋 Error Data:", JSON.stringify(error.response.data, null, 2));
      
      // Specific Error Handling
      if (error.response.data.error.code === 132001) {
        console.error("💡 TIP: Language mismatch. Check if code is 'en' or 'en_US' in Meta.");
      }
    } else {
      console.error("🔌 Connection Error:", error.message);
    }
    throw error;
  }
};