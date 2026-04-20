// src/services/recommendationService.js
import { db } from "../config/firebase";
import { collection, addDoc, query, where, getDocs, orderBy, limit } from "firebase/firestore";

// 1. Log user activity to Firestore
export const logUserActivity = async (userId, product, action) => {
  if (!userId) return; // Only log if the user is logged in
  
  try {
    await addDoc(collection(db, "user_activity"), {
      userId: userId,
      productId: product.id,
      category: product.category,
      action: action, // e.g., "add_to_cart" or "purchase"
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error("Error logging activity:", error);
  }
};

// 2. Generate Recommendations based on user history
export const getRecommendations = async (userId) => {
  const productsRef = collection(db, "products");

  // Default: If no user is logged in, return top 4 highest-rated products
  if (!userId) {
    const fallbackQuery = query(productsRef, orderBy("rating", "desc"), limit(4));
    const snap = await getDocs(fallbackQuery);
    return snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  }

  try {
    // A. Fetch the user's last 5 activities
    const activityQuery = query(
      collection(db, "user_activity"),
      where("userId", "==", userId),
      // We grab their recent history
      limit(5)
    );
    
    const activitySnap = await getDocs(activityQuery);
    
    if (activitySnap.empty) {
      // If no history, return highest-rated
      const fallbackQuery = query(productsRef, orderBy("rating", "desc"), limit(4));
      const fallbackSnap = await getDocs(fallbackQuery);
      return fallbackSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    }

    // B. Analyze: Find the most frequent category in their history
    const categoryCount = {};
    activitySnap.forEach((doc) => {
      const cat = doc.data().category;
      categoryCount[cat] = (categoryCount[cat] || 0) + 1;
    });

    // Sort categories by frequency to find the top one
    const favoriteCategory = Object.keys(categoryCount).reduce((a, b) => 
      categoryCount[a] > categoryCount[b] ? a : b
    );

    // C. Recommend: Fetch 4 products from their favorite category
    const recommendQuery = query(
      productsRef, 
      where("category", "==", favoriteCategory),
      limit(4)
    );
    
    const recSnap = await getDocs(recommendQuery);
    return recSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));

  } catch (error) {
    console.error("Failed to get recommendations:", error);
    return[];
  }
};