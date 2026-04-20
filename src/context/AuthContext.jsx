// src/context/AuthContext.jsx
import { createContext, useContext, useEffect, useState } from "react";
import { auth, db } from "../config/firebase";
import {
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";

const AuthContext = createContext();

// This comment disables the Vite warning for this specific line.
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Google Login Logic
  const loginWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(auth, provider);
    const user = result.user;

    // Check if user already exists in Firestore NoSQL DB
    const userRef = doc(db, "users", user.uid);
    const userSnap = await getDoc(userRef);

    // If it's a new user, create their profile document
    if (!userSnap.exists()) {
      await setDoc(userRef, {
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL, // Google provides a profile picture!
        role: "user", // Default role
        createdAt: new Date().toISOString()
      });
    }
    // PG-Level Note: We don't need to return the user here, 
    // as the onAuthStateChanged listener will set the currentUser state for us.
  };

  const logout = () => {
    return signOut(auth);
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        // User is signed in. Fetch their profile from Firestore.
        const userDocRef = doc(db, "users", user.uid);
        const userDoc = await getDoc(userDocRef);
        
        // Combine auth data with firestore data
        if (userDoc.exists()) {
            setCurrentUser({ ...user, ...userDoc.data() });
        } else {
            // This case handles a rare edge case where auth exists but firestore doc doesn't.
            // You might want to log an error or try creating the doc again.
            setCurrentUser(user);
        }

      } else {
        // User is signed out.
        setCurrentUser(null);
      }
      setLoading(false);
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, []);

  const value = { currentUser, loginWithGoogle, logout };

  return (
    <AuthContext.Provider value={value}>
      {/* Don't render children until the auth state is determined */}
      {!loading && children}
    </AuthContext.Provider>
  );
};