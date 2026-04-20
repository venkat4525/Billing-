// src/services/excelService.js
import * as XLSX from 'xlsx';

export const exportOrdersToExcel = (orders) => {
  // 1. Create one row per Order (not per product)
  const rows = orders.map((order) => {
    
    // Combine all product names and quantities into one string
    // Example: "Vanilla Bean (1), Chocolate Fudge (2)"
    const productSummary = order.items
      .map(item => `${item.name} x${item.quantity}`)
      .join(", ");

      

    return {
      "Date": new Date(order.createdAt?.seconds * 1000).toLocaleDateString(),
      "Order ID": order.id.substring(0, 8).toUpperCase(),
      "Products Sold": productSummary, // All products in one cell
      "Total Items": order.items.reduce((acc, item) => acc + item.quantity, 0),
      "Payment Mode": order.paymentMethod,
      "Subtotal": order.subtotal,
      "GST (5%)": order.tax,
      "Grand Total": order.total,
      "Cash Paid": order.paymentMethod === "Split" ? order.splitDetails?.cash : (order.paymentMethod === "Cash" ? order.total : 0),
      "UPI Paid": order.paymentMethod === "Split" ? order.splitDetails?.upi : (order.paymentMethod === "UPI" ? order.total : 0),
      "Customer ID": order.userId.substring(0, 5)
    };
  });

  // 2. Create worksheet
  const worksheet = XLSX.utils.json_to_sheet(rows);

  // Set column widths so the product list is readable
  const wscols = [
    {wch: 12}, // Date
    {wch: 12}, // Order ID
    {wch: 40}, // Products Sold (Wide column)
    {wch: 12}, // Total Items
    {wch: 15}, // Payment Mode
    {wch: 10}, // Subtotal
    {wch: 10}, // GST
    {wch: 12}, // Grand Total
    {wch: 10}, // Cash
    {wch: 10}, // UPI
    {wch: 12}, // Customer
  ];
  worksheet['!cols'] = wscols;

  // 3. Create workbook and download
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Daily Sales Summary");

  XLSX.writeFile(workbook, `IceCream_Sales_Summary_${new Date().toLocaleDateString()}.xlsx`);
};