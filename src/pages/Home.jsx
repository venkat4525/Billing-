// src/pages/Home.jsx
import { useEffect, useState } from "react";
import { db } from "../config/firebase";
import { collection, onSnapshot, query } from "firebase/firestore";
import ProductCard from "../components/ProductCard";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { getRecommendations } from "../services/recommendationService";
import { useNavigate } from "react-router-dom";

export default function Home() {
  const [products, setProducts] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState(""); // 1. New State for Search

  const { currentUser } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();

  // Keyboard Shortcut: Enter to go to Cart
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Enter" && cartCount > 0 && document.activeElement.tagName !== "INPUT") {
        navigate("/cart");
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [cartCount, navigate]);

  // Fetch Products
  useEffect(() => {
    const q = query(collection(db, "products"));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const productsData = [];
      querySnapshot.forEach((doc) => {
        productsData.push({ id: doc.id, ...doc.data() });
      });
      setProducts(productsData);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Fetch Recommendations
  useEffect(() => {
    const fetchRecs = async () => {
      const recs = await getRecommendations(currentUser?.uid);
      setRecommendations(recs);
    };
    if (!loading) fetchRecs();
  }, [currentUser, loading]);

  // 2. FILTERING LOGIC
  // This filters the 'products' array based on the 'searchTerm'
  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div className="text-center mt-20">Loading Flavours...</div>;

  return (
    <div className="container px-6 py-8 mx-auto font-sans">
      
      {/* --- Search Bar Section --- */}
      <div className="max-w-2xl mx-auto mb-10">
        <div className="relative group">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3">
            <svg className="w-5 h-5 text-pink-400 group-hover:text-pink-600 transition-colors" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
              <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
            </svg>
          </span>
          <input
            type="text"
            className="w-full py-4 pl-10 pr-4 text-gray-700 bg-white border-2 border-pink-100 rounded-2xl focus:border-pink-500 focus:outline-none focus:ring-4 focus:ring-pink-50 transition-all shadow-sm"
            placeholder="Search for Vanilla, Chocolate, or Category..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)} // Update state as user types
          />
        </div>
      </div>

      {/* --- Recommendation Section (Hidden if searching) --- */}
      {recommendations.length > 0 && searchTerm === "" && (
        <div className="p-6 mb-12 rounded-2xl bg-pink-50 border border-pink-100 shadow-sm animate-fade-in">
          <div className="flex items-center gap-2 mb-6">
            <span className="text-2xl">🍦</span>
            <h2 className="text-2xl font-black text-pink-700 uppercase tracking-tighter">Recommended for You</h2>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {recommendations.map((product) => (
              <ProductCard key={`rec-${product.id}`} product={product} />
            ))}
          </div>
        </div>
      )}

      {/* --- Full Product Catalog --- */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-black text-gray-900 tracking-tighter uppercase italic">
          {searchTerm ? `Results for "${searchTerm}"` : "All Flavours"}
        </h1>
        {cartCount > 0 && (
          <p className="text-xs text-pink-500 font-bold uppercase tracking-widest animate-pulse">
            Press [ENTER] for Cart
          </p>
        )}
      </div>

      {/* Grid displays 'filteredProducts' instead of 'products' */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {filteredProducts.length > 0 ? (
          filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))
        ) : (
          <div className="col-span-full text-center py-10">
            <p className="text-gray-400 text-lg">No ice cream found matching that name... 🍨</p>
          </div>
        )}
      </div>

    </div>
  );
}