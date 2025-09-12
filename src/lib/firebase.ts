// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBwaQF8igwWHzERTCJttOynO374gZQkVVE",
  authDomain: "vaultspark-b55b2.firebaseapp.com",
  projectId: "vaultspark-b55b2",
  storageBucket: "vaultspark-b55b2.firebasestorage.app",
  messagingSenderId: "394010090197",
  appId: "1:394010090197:web:0fb4ef918861273de3605c",
  measurementId: "G-PPP6QN6LKH"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
export const auth = getAuth(app);
export const db = getFirestore(app);

// Initialize Google Auth Provider
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account'
});

export default app;