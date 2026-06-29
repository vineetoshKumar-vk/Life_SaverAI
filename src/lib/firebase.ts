import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCkdoegieOzH7oE79w8M-5Huf2cH8JwUlQ",
  authDomain: "gen-lang-client-0984519305.firebaseapp.com",
  projectId: "gen-lang-client-0984519305",
  storageBucket: "gen-lang-client-0984519305.firebasestorage.app",
  messagingSenderId: "840564010534",
  appId: "1:840564010534:web:a5144799ff9e71642b40e7"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication and Firestore
export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;
