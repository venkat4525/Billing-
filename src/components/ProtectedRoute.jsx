// src/components/ProtectedRoute.jsx
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children, adminOnly = false }) {
  const { currentUser } = useAuth();

  // 1. If the user is not logged in at all, send to Login
  if (!currentUser) {
    return <Navigate to="/login" />;
  }

  // 2. If it's an admin-only page but the user is just a "user", send to Home
  if (adminOnly && currentUser.role !== "admin") {
    alert("Access Denied: Admins Only!");
    return <Navigate to="/" />;
  }

  // 3. If everything is fine, show the page
  return children;
}