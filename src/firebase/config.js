


import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyB4ArEHXCQgJdAz_e4SklHl2djLOMjkpz0",
  authDomain: "kitchen-38a02.firebaseapp.com",
  projectId: "kitchen-38a02",
  storageBucket: "kitchen-38a02.firebasestorage.app",
  messagingSenderId: "867248405019",
  appId: "1:867248405019:web:ba51e1842b8aaee0e3d6be",
  measurementId: "G-LWQLD1V37L"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);
export const storage = getStorage(app);