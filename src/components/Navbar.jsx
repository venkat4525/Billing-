// src/components/Navbar.jsx
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function Navbar() {
  const { currentUser, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch (error) {
      console.error("Failed to log out", error);
    }
  };

  // Helper function to get the avatar
  const getAvatar = () => {
    if (currentUser?.photoURL) {
      return currentUser.photoURL;
    }
    // If no Google photo, generate a nice pink avatar with their initials!
    const name = currentUser?.displayName || "User";
    return `https://ui-avatars.com/api/?name=${name}&background=fbcfe8&color=be185d`;
  };

  return (
    <nav className="sticky top-0 z-50 bg-pink-600 shadow-lg">
      <div className="container flex items-center justify-between px-6 py-3 mx-auto">
        <Link to="/" className="text-2xl font-bold text-white">
          🍦 IceCreamHub
        </Link>
        <div className="flex items-center space-x-4">

          {currentUser?.role === "admin" && (
            <Link to="/admin" className="text-white hover:underline font-semibold mr-4">
             Admin
             </Link>
             )}
          {/* Cart Icon */}
          <Link to="/cart" className="relative text-white hover:text-pink-200">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            {cartCount > 0 && (
              <span className="absolute flex items-center justify-center w-5 h-5 text-xs font-bold text-black bg-yellow-400 rounded-full -top-2 -right-2">
                {cartCount}
              </span>
            )}
          </Link>
          
          {currentUser ? (
            <>
              {/* Profile Image with fixes applied */}
              <img 
                src={getAvatar()}
                alt="User Avatar"
                className="w-10 h-10 object-cover border-2 border-white rounded-full bg-white"
                referrerPolicy="no-referrer" // CRITICAL FIX: Allows Google images to load
                onError={(e) => {
                  // Fallback: If Google link is totally broken, switch to initials
                  e.target.onerror = null; 
                  e.target.src = `https://ui-avatars.com/api/?name=${currentUser.displayName || "User"}&background=fbcfe8&color=be185d`;
                }}
              />
              <span className="hidden text-white sm:block">Welcome, {currentUser.displayName.split(' ')[0]}</span>
              <button 
                onClick={handleLogout}
                className="px-4 py-2 text-sm font-semibold text-pink-600 bg-white rounded-md hover:bg-pink-100"
              >
                Logout
              </button>
            </>
          ) : (
            <Link to="/login" className="px-4 py-2 text-sm font-semibold text-pink-600 bg-white rounded-md hover:bg-pink-100">
              Login
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}