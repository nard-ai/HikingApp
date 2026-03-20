import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBqnKS0XZwq84v5NVVW_NzayIwvuN2NxUc",
  authDomain: "hikeup-d886d.firebaseapp.com",
  projectId: "hikeup-d886d",
  storageBucket: "hikeup-d886d.firebasestorage.app",
  messagingSenderId: "669781186480",
  appId: "1:669781186480:web:33eb4946cb8e031a78e875",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
