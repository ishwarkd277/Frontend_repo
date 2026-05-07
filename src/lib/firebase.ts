import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyC9VvC8DHnAAzBxblb6ptf7fqTO4oX0Y6Q",
  authDomain: "careeredge-42df5.firebaseapp.com",
  projectId: "careeredge-42df5",
  storageBucket: "careeredge-42df5.firebasestorage.app",
  messagingSenderId: "1036018594833",
  appId: "1:1036018594833:web:103b50258beecbf242edb0"
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);

// Export services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();

// Optional: Set custom parameters for Google provider
googleProvider.setCustomParameters({ prompt: 'select_account' });
