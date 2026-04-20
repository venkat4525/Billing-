// src/pages/Cart.jsx
import React, { useState, useEffect, useCallback } from "react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { Link, useNavigate } from "react-router-dom";
import { createOrder } from "../services/orderService";

const PAYMENT_OPTIONS = ["Cash", "UPI", "Card", "Split"];

export default function Cart() {
  const { 
    cartItems, addToCart, decreaseQuantity, removeFromCart, 
    subtotal, tax, total, clearCart 
  } = useCart();
  
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  // States
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [cashAmount, setCashAmount] = useState(0);
  const [upiAmount, setUpiAmount] = useState(0);

  // 1. Logic: Keep UPI Amount synced with Total and Cash Part
  useEffect(() => {
    if (paymentMethod === "Split") {
      setCashAmount(total);
      setUpiAmount(0);
    } else {
      setCashAmount(0);
      setUpiAmount(0);
    }
  }, [paymentMethod, total]);

  const handleCashInput = (val) => {
    const cash = parseFloat(val) || 0;
    if (cash <= total) {
      setCashAmount(cash);
      setUpiAmount(total - cash);
    } else {
      setCashAmount(total);
      setUpiAmount(0);
    }
  };

  // 2. Logic: Handle Checkout
  const handleCheckout = useCallback(async () => {
    if (!currentUser) {
      navigate("/login");
      return;
    }
    if (cartItems.length === 0 || loading) return;

    setLoading(true);
    setError("");

    try {
      const billingDetails = { 
        subtotal: Number(subtotal), 
        tax: Number(tax), 
        total: Number(total), 
        paymentMethod,
        splitDetails: paymentMethod === "Split" ? { 
            cash: Number(cashAmount), 
            upi: Number(upiAmount) 
        } : null,
        transactionId: "N/A"
      };

      const result = await createOrder(currentUser.uid, cartItems, billingDetails);
      
      if (result.success) {
        clearCart();
        navigate(`/order-success/${result.orderId}`);
      } else {
        setError(result.error || "Failed to place order");
      }
    } catch (err) {
      setError("An unexpected error occurred.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [currentUser, cartItems, loading, paymentMethod, cashAmount, upiAmount, subtotal, tax, total, clearCart, navigate]);

  // 3. Logic: Keyboard Navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      // If user is typing in a box, only Enter/Escape matter
      if (document.activeElement.tagName === "INPUT") {
        if (e.key === "Enter") handleCheckout();
        if (e.key === "Escape") document.activeElement.blur();
        return; 
      }

      // Enter -> Checkout
      if (e.key === "Enter") {
        handleCheckout();
      }

      // Escape -> Back
      if (e.key === "Escape") {
        navigate("/");
      }

      // Arrow Keys -> Change Payment Method
      const currentIndex = PAYMENT_OPTIONS.indexOf(paymentMethod);
      if (e.key === "ArrowRight") {
        setPaymentMethod(PAYMENT_OPTIONS[(currentIndex + 1) % PAYMENT_OPTIONS.length]);
      }
      if (e.key === "ArrowLeft") {
        setPaymentMethod(PAYMENT_OPTIONS[(currentIndex - 1 + PAYMENT_OPTIONS.length) % PAYMENT_OPTIONS.length]);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleCheckout, paymentMethod, navigate]);

  // 4. UI: Empty Cart
  if (cartItems.length === 0) {
    return (
      <div className="container mx-auto text-center py-20 font-sans">
        <h1 className="text-3xl font-bold mb-4 text-gray-800">Your Cart is Empty</h1>
        <Link to="/" className="bg-pink-600 text-white px-8 py-3 rounded-full font-bold shadow-md">
          Go to Menu
        </Link>
      </div>
    );
  }

  // 5. UI: Main Page
  return (
    <div className="container mx-auto mt-6 p-6 font-sans">
      <div className="mb-6">
        <Link to="/" className="text-pink-600 font-bold text-xs flex items-center gap-2">
          ← BACK TO MENU [ESC]
        </Link>
      </div>

      <h1 className="text-3xl font-bold mb-8 border-b pb-4">SHOPPING CART</h1>
      
      <div className="flex flex-col lg:flex-row gap-10">
        {/* Items List */}
        <div className="flex-grow space-y-4">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            {cartItems.map((item) => (
              <div key={item.id} className="flex items-center border-b p-4 last:border-0 hover:bg-gray-50 transition">
                <img src={item.imageUrl} alt="" className="w-16 h-16 object-cover rounded-lg shadow-sm" />
                <div className="flex-grow ml-4">
                  <h2 className="font-bold text-sm uppercase">{item.name}</h2>
                  <p className="text-xs text-pink-500 font-bold">₹{item.price.toFixed(2)}</p>
                </div>
                <div className="flex items-center bg-gray-100 rounded-full px-2 py-1 gap-4">
                  <button onClick={() => decreaseQuantity(item.id)} className="w-6 h-6 flex items-center justify-center bg-white rounded-full shadow-sm font-bold">-</button>
                  <span className="font-bold text-sm">{item.quantity}</span>
                  <button onClick={() => addToCart(item)} className="w-6 h-6 flex items-center justify-center bg-white rounded-full shadow-sm font-bold">+</button>
                </div>
                <p className="font-bold ml-6 w-24 text-right">₹{(item.price * item.quantity).toFixed(2)}</p>
                <button onClick={() => removeFromCart(item.id)} className="ml-4 text-gray-300 hover:text-red-500">✕</button>
              </div>
            ))}
          </div>
        </div>
        
        {/* Summary Box */}
        <div className="lg:w-96">
          <div className="bg-white p-6 rounded-2xl shadow-xl border border-gray-100 self-start w-full">
            <h2 className="text-xl font-bold mb-6 uppercase tracking-tight">Summary</h2>
            
            <div className="space-y-2 text-sm border-b pb-4 mb-4">
              <div className="flex justify-between text-gray-500"><span>Subtotal</span><span>₹{subtotal.toFixed(2)}</span></div>
              <div className="flex justify-between text-gray-400 text-xs italic"><span>CGST (2.5%)</span><span>₹{(tax / 2).toFixed(2)}</span></div>
              <div className="flex justify-between text-gray-400 text-xs italic"><span>SGST (2.5%)</span><span>₹{(tax / 2).toFixed(2)}</span></div>
              <div className="flex justify-between font-bold text-2xl text-pink-600 pt-3">
                <span>Total Amount</span>
                <span>₹{total.toFixed(2)}</span>
              </div>
            </div>

            {/* Payment Section */}
            <div className="mb-6">
              <label className="text-[10px] font-bold text-gray-400 uppercase block mb-3 tracking-widest">Payment Method </label>
              <div className="grid grid-cols-2 gap-2">
                {PAYMENT_OPTIONS.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setPaymentMethod(m)}
                    className={`py-3 text-[10px] font-bold rounded-lg border transition-all ${
                      paymentMethod === m ? "bg-pink-600 text-white shadow-md border-pink-600" : "bg-white text-gray-500 border-gray-100"
                    }`}
                  >
                    {m === "Split" ? "CASH + UPI" : m.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            {/* Split Mode Inputs */}
            {paymentMethod === "Split" && (
              <div className="bg-pink-50 p-4 rounded-xl border border-pink-100 mb-6 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-600 uppercase">Cash Part:</span>
                  <input 
                    type="number" 
                    value={cashAmount} 
                    onChange={(e) => handleCashInput(e.target.value)}
                    className="w-24 p-1 border rounded text-right font-bold text-pink-600 focus:ring-1 focus:ring-pink-500 outline-none"
                  />
                </div>
                <div className="flex justify-between items-center text-xs border-t border-pink-200 pt-2 font-bold text-gray-500 uppercase">
                  <span>UPI Part:</span>
                  <span className="text-pink-600">₹{upiAmount.toFixed(2)}</span>
                </div>
              </div>
            )}
            
            <button 
              onClick={handleCheckout}
              disabled={loading}
              className="mt-8 w-full bg-gray-900 text-white py-4 rounded-xl font-bold text-lg hover:bg-pink-600 disabled:bg-gray-400 transition-all shadow-lg"
            >
              {loading ? "PROCESSING..." : "CHECKOUT [ENTER]"}
            </button>
            {error && <p className="text-red-500 text-[10px] mt-4 text-center font-bold uppercase">{error}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
