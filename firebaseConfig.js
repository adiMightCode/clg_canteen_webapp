// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth, initializeAuth, getReactNativePersistence } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyByxhaMttREXMvgLLVb60KVXnZakf1STGY",
  authDomain: "foodie-c2753.firebaseapp.com",
  projectId: "foodie-c2753",
  storageBucket: "foodie-c2753.firebasestorage.app",
  messagingSenderId: "892267604419",
  appId: "1:892267604419:web:6caf7fbcc90ce769e2f576",
  measurementId: "G-EVMQK3H5E3"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Auth with React Native Persistence
const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage)
});

// Initialize Firestore
const db = getFirestore(app);

export { app, auth, db };
