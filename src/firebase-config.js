
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyAjsVMbMSBkosbrbbLU7NkFy8a_K0znsnw",
  authDomain: "sharebite-e1002.firebaseapp.com",
  projectId: "sharebite-e1002",
  storageBucket: "sharebite-e1002.firebasestorage.app",
  messagingSenderId: "38223348536",
  appId: "1:38223348536:web:3c0c9ca3c0b092f6ab37cd"
};

const app = initializeApp(firebaseConfig);

const db = getFirestore(app);
const auth = getAuth(app);

export { db, auth };
