import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

// 1. Exporting isDueForAutoReminder
export const isDueForAutoReminder = (customer) => {
  if (!customer || customer.creditBalance <= 0) return false;
  
  const ledger = customer.ledger || [];
  if (ledger.length === 0) return false;

  const lastEntry = ledger[ledger.length - 1];
  const lastDate = new Date(lastEntry.date);
  const today = new Date();
  
  const diffInDays = Math.floor((today.getTime() - lastDate.getTime()) / (1000 * 3600 * 24));

  return diffInDays >= 1; 
};

// 2. Exporting generateStatementAndShare
export const generateStatementAndShare = (customer, isAutoMode = false) => {
  const doc = new jsPDF();
  const shopName = "STORE BRAIN";
  
  doc.setFontSize(22);
  doc.text(shopName, 14, 22);
  
  // Table generation
  autoTable(doc, {
    startY: 30,
    head: [["Date", "Description", "Type", "Amount"]],
    body: (customer.ledger || []).map(e => [
      new Date(e.date).toLocaleDateString(),
      e.note || "Transaction",
      e.type,
      `Rs. ${e.amount}`
    ]),
    theme: 'grid'
  });

  doc.save(`${customer.name}_Statement.pdf`);

  const upiLink = `upi://pay?pa=8888888888@ybl&pn=StoreBrain&am=${customer.creditBalance}&cu=INR`;
  
  const message = (isAutoMode && isDueForAutoReminder(customer)) 
    ? `*Smart Recovery Alert:* Rs. ${customer.creditBalance} due for 7+ days. Settle via: ${upiLink}`
    : `*Reminder:* Rs. ${customer.creditBalance} pending. Pay via: ${upiLink}`;

  window.open(`https://wa.me/${customer.phone}?text=${encodeURIComponent(message)}`, '_blank');
};