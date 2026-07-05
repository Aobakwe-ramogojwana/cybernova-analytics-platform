import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut
} from 'firebase/auth';
import { collection, doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../config/firebase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Listen to auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // Check if user is an admin first
        const adminDoc = await getDoc(doc(db, 'admins', firebaseUser.uid));
        if (adminDoc.exists()) {
          setIsAdmin(true);
          setUser({
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            ...adminDoc.data(),
          });
        } else {
          setIsAdmin(false);
          // Fetch additional user data from Firestore
          const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
          const userData = userDoc.exists() ? userDoc.data() : {};
          setUser({
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            ...userData
          });
        }
      } else {
        setIsAdmin(false);
        setUser(null);
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async (email, password) => {
    try {
      setIsLoading(true);
      await signInWithEmailAndPassword(auth, email, password);
      // User data will be set by onAuthStateChanged listener
      return true;
    } catch (error) {
      console.error('Login error:', error.message);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (userData) => {
    try {
      setIsLoading(true);
      const credential = await createUserWithEmailAndPassword(
        auth,
        userData.email,
        userData.password
      );

      // Store additional user data in Firestore
      await setDoc(doc(db, 'users', credential.user.uid), {
        name: userData.name,
        email: userData.email,
        phone: userData.phone,
        company: userData.company,
        country: userData.country,
        serviceType: userData.serviceType,
        createdAt: serverTimestamp(),
        lastLogin: serverTimestamp()
      });

      // User data will be set by onAuthStateChanged listener
      return true;
    } catch (error) {
      console.error('Registration error:', error.message);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      setUser(null);
    } catch (error) {
      console.error('Logout error:', error.message);
      throw error;
    }
  };

  // Update local user state after profile edits (Firestore write is done by the caller)
  const updateUser = (updatedFields) => {
    setUser((prev) => prev ? { ...prev, ...updatedFields } : prev);
  };

  const value = {
    user,
    isAdmin,
    isLoading,
    login,
    register,
    logout,
    updateUser
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}