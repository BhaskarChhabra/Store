import axios from 'axios';
import FormData from 'form-data';

const TELEGRAM_TOKEN = "8564037345:AAGDWFaCXe_jgaeJ_YefPSVl1-huK8H--To";

export const sendSilentTelegramReminder = async (customer, pdfBuffer) => {
  const upiLink = `upi://pay?pa=8888888888@ybl&pn=StoreBrain&am=${customer.creditBalance}&cu=INR`;

  const message = `*🚨 SMART RECOVERY: STORE BRAIN*\n\n` +
                  `Hello ${customer.name},\n` +
                  `Balance: *Rs. ${customer.creditBalance}* (Overdue 7+ Days)\n\n` +
                  `*Quick Pay:* [UPI Link](${upiLink})`;

  const formData = new FormData();
  formData.append('chat_id', customer.telegramChatId); // Make sure to save this in DB
  formData.append('document', pdfBuffer, { filename: 'Statement.pdf' });
  formData.append('caption', message);
  formData.append('parse_mode', 'Markdown');

  return await axios.post(`https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendDocument`, formData, {
    headers: formData.getHeaders(),
  });
};