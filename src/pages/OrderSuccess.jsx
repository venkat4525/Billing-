// src/pages/OrderSuccess.jsx
import { useEffect, useState, useRef } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { db } from "../config/firebase";
import { doc, getDoc } from "firebase/firestore";

export default function OrderSuccess() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const printButtonRef = useRef(null);

  // 1. Fetch Order Data from Firestore
  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const docRef = doc(db, "orders", orderId);
        const snap = await getDoc(docRef);
        if (snap.exists()) {
          setOrder({ id: snap.id, ...snap.data() });
        }
      } catch (err) {
        console.error("Error fetching order:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [orderId]);

  // 2. Printing Logic
  const handlePrint = () => {
    if (order) {
      window.print();
    }
  };

  // 3. Keyboard Navigation (Enter = Print, Esc = Home)
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (!order) return;

      if (event.key === "Enter") {
        event.preventDefault();
        handlePrint();
      }
      if (event.key === "Escape") {
        navigate("/");
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    
    // Auto-focus the print button so Enter works instantly
    if (printButtonRef.current) {
      printButtonRef.current.focus();
    }

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [order, navigate]);

  if (loading) return <div className="text-center mt-20 font-mono animate-pulse">GENERATING BILL...</div>;
  if (!order) return <div className="text-center mt-20 font-mono text-red-500">ORDER NOT FOUND</div>;

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center py-10 print:bg-white print:py-0">
      
      {/* SCREEN UI - This part is hidden when printing */}
      <div className="w-full max-w-sm bg-white p-8 rounded-2xl shadow-xl mb-8 border-t-8 border-pink-500 print:hidden text-center transition-all">
        <div className="bg-green-100 text-green-600 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl font-bold">✓</div>
        <h1 className="text-2xl font-black text-gray-800 mb-2 tracking-tight">Order Confirmed!</h1>
        <p className="text-gray-400 text-[10px] mb-8 uppercase font-bold tracking-[0.2em]">Press [ENTER] to Print</p>
        
        <div className="flex flex-col gap-4">
          <button 
            ref={printButtonRef}
            onClick={handlePrint}
            className="w-full bg-pink-600 text-white py-4 rounded-xl font-black text-lg hover:bg-pink-700 shadow-lg outline-none active:scale-95 transition-all focus:ring-4 focus:ring-pink-200"
          >
            PRINT THERMAL BILL
          </button>

          <Link to="/" className="text-gray-400 hover:text-pink-600 font-bold text-xs uppercase tracking-widest transition-colors">
            Back to Home [ESC]
          </Link>
        </div>
      </div>

      {/* THE THERMAL RECEIPT - Strictly formatted for 58mm Paper Roll */}
      <div id="thermal-bill" className="bg-white p-4 w-[58mm] font-mono text-black print:m-0 print:p-0 leading-tight border border-gray-200 print:border-none">
        
        {/* Shop Header */}
        <div className="text-center border-b border-dashed border-black pb-2 mb-2">
          <h2 className="text-sm font-black uppercase">ICECREAMHUB</h2>
          <p className="text-[9px]">99 SWEET ST, DESSERT CITY</p>
          <p className="text-[8px]">GSTIN: 27AAAAA0000A1Z5</p>
        </div>

        {/* Bill Meta Info */}
        <div className="text-[9px] mb-2 space-y-0.5">
          <p>DATE: {new Date().toLocaleDateString()}</p>
          <p>TIME: {new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
          <p className="font-bold">BILL: #{orderId.substring(0, 6).toUpperCase()}</p>
          <p className="font-bold uppercase">MODE: {order.paymentMethod === "Split" ? "CASH + UPI" : order.paymentMethod}</p>
        </div>

        {/* Items Table with Professional Spacing */}
        <table className="w-full text-[9px] mb-2 border-b border-dashed border-black">
          <thead>
            <tr className="border-b border-black">
              <th className="text-left py-1 w-[60%] font-bold">ITEM</th>
              <th className="text-right py-1 w-[20%] font-bold px-1">QTY</th>
              <th className="text-right py-1 w-[20%] font-bold">AMT</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item, index) => (
              <tr key={index}>
                <td className="py-1 uppercase text-[8px] leading-none pr-1">
                  {item.name}
                </td>
                <td className="text-right align-top py-1 px-1 font-bold">
                  {item.quantity}
                </td>
                <td className="text-right align-top py-1 font-bold">
                  ₹{(item.price * item.quantity).toFixed(0)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* GST & Totals Calculation */}
        <div className="text-[9px] text-right space-y-0.5 border-b border-dashed border-black pb-2 mb-2">
          <div className="flex justify-between">
            <span>SUBTOTAL:</span>
            <span>₹{order.subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between italic text-[8px]">
            <span>CGST (2.5%):</span>
            <span>₹{(order.tax / 2).toFixed(2)}</span>
          </div>
          <div className="flex justify-between italic text-[8px]">
            <span>SGST (2.5%):</span>
            <span>₹{(order.tax / 2).toFixed(2)}</span>
          </div>
          <div className="flex justify-between font-bold text-[11px] pt-1 border-t border-black mt-1">
            <span>GRAND TOTAL:</span>
            <span>₹{order.total.toFixed(2)}</span>
          </div>
        </div>

        {/* Payment Type Details */}
        <div className="text-[9px] font-bold text-center mb-4 uppercase">
          {order.paymentMethod === "Split" ? (
            <div className="space-y-0.5 border-b border-dashed border-black pb-2 mb-2">
              <div className="flex justify-between px-1">
                <span>CASH PAID:</span>
                <span>₹{order.splitDetails?.cash.toFixed(2)}</span>
              </div>
              <div className="flex justify-between px-1">
                <span>UPI PAID:</span>
                <span>₹{order.splitDetails?.upi.toFixed(2)}</span>
              </div>
            </div>
          ) : (
             <p className="border-b border-dashed border-black pb-2 mb-2">--- {order.paymentMethod} RECEIVED ---</p>
          )}
        </div>

        {/* Receipt Footer */}
        <div className="text-center text-[8px] uppercase font-bold">
          <p>Thank You! Visit Again</p>
          <p className="tracking-tighter">*************************</p>
          <p className="mt-1">*** {order.paymentMethod?.toUpperCase()} SALE ***</p>
        </div>
      </div>

      {/* POS THERMAL PRINT CONTROLLER */}
      <style>{`
        @media print {
          /* Force Thermal Roll Size */
          @page {
            size: 58mm auto !important;
            margin: 0 !important;
          }

          /* Global Hide */
          body * {
            visibility: hidden !important;
          }

          /* Only show the Bill */
          #thermal-bill, #thermal-bill * {
            visibility: visible !important;
          }

          /* Absolute Positioning to top-left of roll */
          #thermal-bill {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 58mm !important;
            padding: 2mm !important;
            margin: 0 !important;
            border: none !important;
            box-shadow: none !important;
            display: block !important;
          }

          /* Hide browser headers/footers */
          header, footer, nav {
            display: none !important;
          }
        }
      `}</style>

    </div>
  );
}