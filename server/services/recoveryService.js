import { jsPDF } from "jspdf";
import "jspdf-autotable";

export const generateStatementAndShare = (customer) => {
  console.log("--- 📄 PDF & SHARE INITIALIZED ---");
  console.log(`🔍 Processing: ${customer.name} (${customer.phone})`);

  const doc = new jsPDF();
  const shopName = "STORE BRAIN";
  const date = new Date().toLocaleDateString();

  // 1. Setup PDF Header
  doc.setFontSize(20);
  doc.text(shopName, 14, 22);
  doc.setFontSize(10);
  doc.text(`Customer Statement: ${customer.name}`, 14, 30);
  doc.text(`Date: ${date}`, 14, 35);
  doc.text(`Total Outstanding: Rs. ${customer.creditBalance}`, 14, 40);

  console.log("📊 Building Ledger Table...");
  const tableColumn = ["Date", "Description", "Type", "Amount"];
  const tableRows = customer.ledger.map(entry => [
    new Date(entry.date).toLocaleDateString(),
    entry.note || "N/A",
    entry.type,
    `Rs. ${entry.amount}`
  ]);

  doc.autoTable(tableColumn, tableRows, { startY: 45 });

  // 3. Save PDF
  console.log("💾 Downloading PDF locally...");
  doc.save(`${customer.name}_Statement.pdf`);

  // 4. Build WhatsApp Logic
  console.log("🔗 Generating WhatsApp Deep Link...");
  const formattedPhone = customer.phone.startsWith('91') ? customer.phone : `91${customer.phone}`;
  const upiLink = `upi://pay?pa=yourname@upi&pn=${encodeURIComponent(shopName)}&am=${customer.creditBalance}&cu=INR`;

  const message = `*Hello ${customer.name}*, 
Your balance with *${shopName}* is *Rs. ${customer.creditBalance}*. 
Quick Pay via UPI: ${upiLink}`;

  const whatsappUrl = `https://wa.me/${formattedPhone}?text=${encodeURIComponent(message)}`;
  
  console.log(`🚀 Redirecting to WhatsApp: ${formattedPhone}`);
  window.open(whatsappUrl, '_blank');
  console.log("--- ✅ SHARE PROCESS COMPLETE ---");
};