// src/pages/AdminDashboard.jsx
import { useState, useEffect } from "react";
import { db } from "../config/firebase";
import { 
  collection, 
  onSnapshot, 
  doc, 
  updateDoc, 
  deleteDoc, 
  addDoc, 
  query, 
  orderBy 
} from "firebase/firestore";
import { exportOrdersToExcel } from "../services/excelService";

export default function AdminDashboard() {
  // --- States ---
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [newProduct, setNewProduct] = useState({ 
    name: "", 
    price: "", 
    stock: "", 
    category: "Classic", 
    imageUrl: "", 
    rating: "" 
  });
  const [loading, setLoading] = useState(true);

  // --- Real-time Data Fetching ---
  useEffect(() => {
    // 1. Fetch Products for Inventory
    const unsubProducts = onSnapshot(collection(db, "products"), (snap) => {
      setProducts(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    });

    // 2. Fetch Orders for Sales Report & Stats
    const unsubOrders = onSnapshot(query(collection(db, "orders"), orderBy("createdAt", "desc")), (snap) => {
      setOrders(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => {
      unsubProducts();
      unsubOrders();
    };
  }, []);

  // --- Inventory Actions ---
  const handleUpdateStock = async (id, newStock) => {
    try {
      await updateDoc(doc(db, "products", id), { stock: Number(newStock) });
    } catch {
      alert("Failed to update stock");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      await deleteDoc(doc(db, "products", id));
    }
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, "products"), {
        ...newProduct,
        price: Number(newProduct.price),
        stock: Number(newProduct.stock),
        rating: Number(newProduct.rating) || 5,
        searchTags: newProduct.name.toLowerCase().split(" "),
        createdAt: new Date().toISOString()
      });
      // Reset form
      setNewProduct({ name: "", price: "", stock: "", category: "Classic", imageUrl: "", rating: "" });
      alert("Product added successfully!");
    } catch {
      alert("Error adding product");
    }
  };

  // --- Sales Reporting ---
  const handleDownloadReport = () => {
    if (orders.length === 0) return alert("No sales found to export!");
    exportOrdersToExcel(orders);
  };

  // --- Stats Calculations ---
  const totalRevenue = orders.reduce((acc, curr) => acc + (curr.total || 0), 0);
  const totalItemsSold = orders.reduce((acc, curr) => 
    acc + curr.items.reduce((a, c) => a + c.quantity, 0), 0
  );

  if (loading) return <div className="text-center mt-20 font-bold">Loading Admin Panel...</div>;

  return (
    <div className="container mx-auto p-6 font-sans bg-gray-50 min-h-screen">
      
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-10 gap-4">
        <div>
          <h1 className="text-4xl font-black text-gray-900 tracking-tighter uppercase italic">Admin Dashboard</h1>
          <p className="text-gray-500 font-medium">Manage your inventory and track sales</p>
        </div>
        
        <button 
          onClick={handleDownloadReport}
          className="bg-green-600 text-white px-8 py-4 rounded-2xl font-black shadow-lg hover:bg-green-700 transition-all active:scale-95 flex items-center gap-2 uppercase text-sm tracking-widest"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          Export Sales (Excel)
        </button>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
        <div className="bg-white p-6 rounded-3xl border-b-8 border-blue-500 shadow-sm">
          <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1">Total Orders</p>
          <p className="text-4xl font-black text-gray-800 tracking-tighter">{orders.length}</p>
        </div>
        <div className="bg-white p-6 rounded-3xl border-b-8 border-pink-500 shadow-sm">
          <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1">Total Revenue</p>
          <p className="text-4xl font-black text-pink-600 tracking-tighter">₹{totalRevenue.toFixed(0)}</p>
        </div>
        <div className="bg-white p-6 rounded-3xl border-b-8 border-yellow-500 shadow-sm">
          <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1">Items Sold</p>
          <p className="text-4xl font-black text-gray-800 tracking-tighter">{totalItemsSold}</p>
        </div>
      </div>

      {/* Add Product Form */}
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 mb-12">
        <h2 className="text-xl font-black text-gray-800 mb-6 uppercase tracking-tight border-l-4 border-pink-500 pl-3">Add New Flavour</h2>
        <form onSubmit={handleAddProduct} className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <input type="text" placeholder="Name" className="border p-3 rounded-xl outline-none focus:ring-2 focus:ring-pink-400 text-sm" value={newProduct.name} onChange={e => setNewProduct({...newProduct, name: e.target.value})} required />
          <input type="number" placeholder="Price (₹)" className="border p-3 rounded-xl outline-none focus:ring-2 focus:ring-pink-400 text-sm" value={newProduct.price} onChange={e => setNewProduct({...newProduct, price: e.target.value})} required />
          <input type="number" placeholder="Stock" className="border p-3 rounded-xl outline-none focus:ring-2 focus:ring-pink-400 text-sm" value={newProduct.stock} onChange={e => setNewProduct({...newProduct, stock: e.target.value})} required />
          <input type="number" step="0.1" max="5" placeholder="Rating" className="border p-3 rounded-xl outline-none focus:ring-2 focus:ring-pink-400 text-sm" value={newProduct.rating} onChange={e => setNewProduct({...newProduct, rating: e.target.value})} required />
          <select className="border p-3 rounded-xl outline-none focus:ring-2 focus:ring-pink-400 text-sm bg-white" value={newProduct.category} onChange={e => setNewProduct({...newProduct, category: e.target.value})}>
            <option>Classic</option>
            <option>Premium</option>
            <option>Vegan</option>
            <option>Limited Edition</option>
          </select>
          <input type="text" placeholder="Image URL" className="border p-3 rounded-xl outline-none focus:ring-2 focus:ring-pink-400 text-sm" value={newProduct.imageUrl} onChange={e => setNewProduct({...newProduct, imageUrl: e.target.value})} required />
          <button type="submit" className="md:col-span-3 lg:col-span-6 bg-gray-900 text-white p-4 rounded-2xl font-bold hover:bg-pink-600 transition-colors uppercase tracking-widest shadow-lg">
            Add To Inventory
          </button>
        </form>
      </div>

      {/* Inventory Management Table */}
      <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100">
        <div className="p-6 bg-gray-900 flex justify-between items-center">
            <h2 className="text-white font-black uppercase tracking-widest">Inventory List</h2>
            <p className="text-gray-400 text-xs">Total Varieties: {products.length}</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 border-b">
                <th className="p-5 text-xs font-black text-gray-400 uppercase">Product</th>
                <th className="p-5 text-xs font-black text-gray-400 uppercase">Category</th>
                <th className="p-5 text-xs font-black text-gray-400 uppercase">Price</th>
                <th className="p-5 text-xs font-black text-gray-400 uppercase">Rating</th>
                <th className="p-5 text-xs font-black text-gray-400 uppercase">Stock</th>
                <th className="p-5 text-xs font-black text-gray-400 uppercase text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {products.map(product => (
                <tr key={product.id} className="border-b hover:bg-pink-50 transition-colors group">
                  <td className="p-5">
                    <div className="flex items-center gap-3">
                        <img src={product.imageUrl} className="w-10 h-10 object-cover rounded-lg shadow-sm" alt="" />
                        <span className="font-bold text-gray-800 uppercase text-xs">{product.name}</span>
                    </div>
                  </td>
                  <td className="p-5"><span className="text-xs bg-gray-100 px-2 py-1 rounded-md text-gray-500 font-bold">{product.category}</span></td>
                  <td className="p-5 font-black text-sm text-gray-700">₹{product.price}</td>
                  <td className="p-5 font-bold text-yellow-500">⭐ {product.rating}</td>
                  <td className="p-5">
                    <input 
                      type="number" 
                      className={`w-20 border-2 rounded-lg px-2 py-1 text-sm font-bold outline-none focus:border-pink-500 ${product.stock < 10 ? 'border-red-300 bg-red-50 text-red-600' : 'border-gray-100'}`}
                      defaultValue={product.stock}
                      onBlur={(e) => handleUpdateStock(product.id, e.target.value)}
                    />
                    {product.stock < 10 && <p className="text-[10px] text-red-500 font-bold mt-1 uppercase">Low Stock!</p>}
                  </td>
                  <td className="p-5 text-right">
                    <button onClick={() => handleDelete(product.id)} className="text-red-300 hover:text-red-600 font-black text-xs transition-colors uppercase">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}