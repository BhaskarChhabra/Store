import PDFDocument from 'pdfkit';

export const generatePDFBuffer = (customer) => {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50 });
    let buffers = [];
    doc.on('data', buffers.push.bind(buffers));
    doc.on('end', () => resolve(Buffer.concat(buffers)));

    // PDF Content
    doc.fontSize(25).text('STORE BRAIN', { align: 'center' });
    doc.fontSize(10).text('Digital Ledger Statement', { align: 'center' });
    doc.moveDown();
    
    doc.fontSize(12).text(`Customer: ${customer.name}`);
    doc.text(`Total Outstanding: Rs. ${customer.creditBalance}`);
    doc.moveDown();

    // Ledger Table Simulation
    doc.fontSize(10).text('Date | Description | Type | Amount', { underline: true });
    (customer.ledger || []).forEach(item => {
      doc.text(`${new Date(item.date).toLocaleDateString()} | ${item.note || 'N/A'} | ${item.type} | Rs. ${item.amount}`);
    });

    doc.end();
  });
};