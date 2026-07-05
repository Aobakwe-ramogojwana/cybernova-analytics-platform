// Firebase v9 modular initialization
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, initializeAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Your Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDOIjFCBUabekig_FwQ9SATL1RERZXFRyc",
  authDomain: "solentra-188bd.firebaseapp.com",
  projectId: "solentra-188bd",
  storageBucket: "solentra-188bd.firebasestorage.app",
  messagingSenderId: "854428103374",
  appId: "1:854428103374:web:b3b1817e942cf0062b169f",
  measurementId: "G-JBFLXGSF8F"
};

// Initialize Firebase (only once)
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Export services with persistence for React Native
let auth;
try {
  auth = initializeAuth(app, {
    persistence: {
      type: 'custom',
      createPersistedState: async () => ({
        setItem: async (key, value) => AsyncStorage.setItem(key, value),
        getItem: async (key) => AsyncStorage.getItem(key),
        removeItem: async (key) => AsyncStorage.removeItem(key),
      }),
    },
  });
} catch (e) {
  auth = getAuth(app);
}

export const db = getFirestore(app);
export { auth };
export default app;