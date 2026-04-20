// src/services/invoiceService.js
import jsPDF from "jspdf";
import "jspdf-autotable";

export const downloadInvoicePDF = (order) => {
  try {
    const doc = new jsPDF();

    // Title
    doc.setFontSize(22);
    doc.setTextColor(219, 39, 119); // Pink
    doc.text("ICECREAMHUB INVOICE", 14, 20);

    // Order Info
    doc.setFontSize(10);
    doc.setTextColor(40);
    doc.text(`Order ID: ${order.id}`, 14, 30);
    doc.text(`Date: ${new Date().toLocaleDateString()}`, 14, 35);

    // Items Table
    const tableColumn = ["Product Name", "Price", "Quantity", "Subtotal"];
    const tableRows = order.items.map(item => [
      item.name,
      `INR ${item.price}`,
      item.quantity,
      `INR ${(item.price * item.quantity).toFixed(2)}`
    ]);

    doc.autoTable({
      startY: 45,
      head: [tableColumn],
      body: tableRows,
      headStyles: { fillStyle: [219, 39, 119] }
    });

    // Summary below table
    const finalY = doc.lastAutoTable.finalY + 10;
    doc.text(`Subtotal: INR ${order.subtotal.toFixed(2)}`, 140, finalY);
    doc.text(`Tax (5%): INR ${order.tax.toFixed(2)}`, 140, finalY + 5);
    doc.setFontSize(14);
    doc.text(`GRAND TOTAL: INR ${order.total.toFixed(2)}`, 140, finalY + 15);

    doc.save(`IceCream_Invoice_${order.id.substring(0, 5)}.pdf`);
  } catch (err) {
    console.error("PDF Generation Error:", err);
    alert("Could not generate PDF. Check console for errors.");
  }
};