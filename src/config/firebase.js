// src/config/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Replace these with your actual Firebase config values
const firebaseConfig = {
  apiKey: "AIzaSyCAB9en8U5DG8PrS8ri8wi5K3OASt4KYFg",
  authDomain: "ice-cream-system.firebaseapp.com",
  projectId: "ice-cream-system",
  storageBucket: "ice-cream-system.firebasestorage.app",
  messagingSenderId: "989415180814",
  appId: "1:989415180814:web:71b21765a4a2fcd6380a5f"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export Auth and Firestore instances to use throughout the app
export const auth = getAuth(app);
export const db = getFirestore(app);