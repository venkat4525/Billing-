// src/App.jsx
import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Cart from "./pages/Cart";
import AdminDashboard from "./pages/AdminDashboard"; // <-- Check this import
import ProtectedRoute from "./components/ProtectedRoute"; // <-- Check this import
import OrderSuccess from "./pages/OrderSuccess";

function App() {
  return (
    <>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/cart" element={<Cart />} />
          
          {/* Admin Route Protected by Role */}
          <Route 
            path="/admin" 
            element={
              <ProtectedRoute adminOnly={true}>
                <AdminDashboard />
              </ProtectedRoute>
            } 
          />
          <Route path="/order-success/:orderId" element={<OrderSuccess />} />
        </Routes>
      </main>
    </>
  );
}


export default App;