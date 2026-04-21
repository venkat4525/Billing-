// src/components/ProductCard.jsx
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { logUserActivity } from '../services/recommendationService';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { currentUser } = useAuth();

  const handleAddToCart = () => {
    addToCart(product);
    
    // Log activity for the recommendation system
    if (currentUser) {
      logUserActivity(currentUser.uid, product, "add_to_cart");
    }
  };

  return (
    
    <div 
      onClick={handleAddToCart} // 1. Click anywhere on this div to add to cart
      className="bg-white rounded-lg shadow-md overflow-hidden transform hover:scale-105 transition-all duration-300 flex flex-col cursor-pointer group"
    >
      {/* Product Image */}
      <img 
        src={product.imageUrl} 
        alt={product.name} 
        className="w-full h-48 object-cover" 
      />

      <div className="p-4 flex flex-col flex-grow">
        <h3 className="text-lg font-bold group-hover:text-pink-600 transition-colors">
          {product.name}
        </h3>
        <p className="text-sm text-gray-500 mb-2">{product.category}</p>
        
        <div className="flex justify-between items-center mt-auto">
          <span className="text-xl font-semibold text-pink-500">
            ₹{product.price.toFixed(2)}
          </span>
          <span className="text-yellow-500 font-bold">⭐ {product.rating}</span>
        </div>

        {/* 2. The button stays for visual guidance, but the whole card works now */}
        <button 
          className="mt-4 w-full bg-pink-500 text-white py-2 rounded-md group-hover:bg-pink-600 transition-colors font-bold"
        >
          Add to Cart
        </button>
      </div>
    </div>
  );
}
