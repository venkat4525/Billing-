// src/pages/Login.jsx
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const { loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");

  const handleGoogleLogin = async () => {
    try {
      setError("");
      await loginWithGoogle();
      navigate("/"); // Redirect to home on success
    } catch (err) {
      console.error(err);
      setError("Failed to log in with Google.");
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-pink-50">
      <div className="p-8 bg-white rounded-lg shadow-xl w-96 text-center">
        <h2 className="mb-2 text-3xl font-extrabold text-pink-600">IceCreamHub</h2>
        <p className="mb-8 text-gray-500">Sign in to explore delicious flavours</p>
        
        {error && <p className="mb-4 text-sm text-red-500">{error}</p>}

        <button 
          onClick={handleGoogleLogin}
          className="flex items-center justify-center w-full p-3 font-semibold text-gray-700 transition duration-300 bg-white border border-gray-300 rounded-md hover:bg-gray-50 hover:shadow-md"
        >
          {/* A simple SVG for the Google "G" Logo */}
          <svg className="w-5 h-5 mr-3" viewBox="0 0 48 48">
            <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.238-2.657-.611-3.917z" />
            <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z" />
            <path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.211 35.091 26.715 36 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z" />
            <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.571.001-.001.002-.001.003-.002l6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.238-2.657-.611-3.917z" />
          </svg>
          Sign in with Google
        </button>
      </div>
    </div>
  );
}