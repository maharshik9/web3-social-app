// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCvqA7LScP8JKsQKWkUKDQelqW-8bi9V7M",
  authDomain: "web3-social-9fa7d.firebaseapp.com",
  projectId: "web3-social-9fa7d",
  storageBucket: "web3-social-9fa7d.firebasestorage.app",
  messagingSenderId: "701551778396",
  appId: "1:701551778396:web:eeac068ad33113d0ffa499",
  measurementId: "G-NCDMDX5QLM"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
export const db = getFirestore(app);