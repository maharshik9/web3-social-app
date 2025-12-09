import { createContext, useState, useEffect } from "react";
import { ethers } from "ethers";
import { db } from "../firebase/config";
import { doc, setDoc, getDoc } from "firebase/firestore";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [wallet, setWallet] = useState(null);

  // Load wallet from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("wallet");
    if (saved) setWallet(saved);

    // Optional: auto-connect if MetaMask already approved
    const checkWallet = async () => {
      if (!window.ethereum) return;
      const accounts = await window.ethereum.request({ method: "eth_accounts" });
      if (accounts.length > 0) {
        const address = ethers.getAddress(accounts[0]);
        setWallet(address);
        localStorage.setItem("wallet", address);
      }
    };
    checkWallet();
  }, []);

  const connectWallet = async () => {
    try {
      if (!window.ethereum) {
        alert("MetaMask not found");
        return;
      }

      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });

      const address = ethers.getAddress(accounts[0]);
      setWallet(address);
      localStorage.setItem("wallet", address);

      // Store user in Firebase
      const userRef = doc(db, "users", address);
      const userSnap = await getDoc(userRef);

      if (!userSnap.exists()) {
        await setDoc(userRef, {
          wallet: address,
          friends: [],
          bio: "",
        });
      }
    } catch (error) {
      console.error("Error connecting wallet:", error);
      alert("Failed to connect wallet: " + error.message);
    }
  };

  return (
    <AuthContext.Provider value={{ wallet, setWallet, connectWallet }}>
      {children}
    </AuthContext.Provider>
  );
};
