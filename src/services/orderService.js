// src/services/orderService.js
import { db } from "../config/firebase";
import { collection, doc, runTransaction, serverTimestamp } from "firebase/firestore";

export const createOrder = async (userId, cartItems, billingDetails) => {
  const newOrderRef = doc(collection(db, "orders"));

  try {
    await runTransaction(db, async (transaction) => {
      // --- STEP 1: DO ALL READS FIRST ---
      const productDocs = [];
      
      for (const item of cartItems) {
        const productRef = doc(db, "products", item.id);
        const productSnap = await transaction.get(productRef); // This is a READ

        if (!productSnap.exists()) {
          throw new Error(`Product ${item.name} does not exist!`);
        }

        const currentStock = productSnap.data().stock;
        if (currentStock < item.quantity) {
          throw new Error(`Insufficient stock for ${item.name}.`);
        }

        // Store the reference and the new stock level to use in the write step
        productDocs.push({
          ref: productRef,
          newStock: currentStock - item.quantity
        });
      }

      // --- STEP 2: DO ALL WRITES AFTER ALL READS ARE DONE ---
      
      // Update stock for all products
      productDocs.forEach((item) => {
        transaction.update(item.ref, { stock: item.newStock }); // This is a WRITE
      });

      // Create the order document
      const orderData = {
        userId: userId,
        items: cartItems.map(item => ({
          productId: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          imageUrl: item.imageUrl
        })),
        ...billingDetails,
        status: "completed",
        createdAt: serverTimestamp()
      };

      transaction.set(newOrderRef, orderData); // This is a WRITE
    });

    return { success: true, orderId: newOrderRef.id };

  } catch (error) {
    console.error("Transaction failed: ", error);
    return { success: false, error: error.message };
  }
};