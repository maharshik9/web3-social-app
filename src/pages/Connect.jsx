import { useContext, useEffect } from "react";
import { AuthContext } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function Connect() {
  const { wallet, connectWallet } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    console.log("Connect component mounted, wallet:", wallet);
    if (wallet) navigate("/home");
  }, [wallet]);

  return (
    <div style={{ textAlign: "center", marginTop: "100px" }}>
      <h2>Connect to MetaMask</h2>
      <button onClick={() => {
        console.log("Connect Wallet button clicked");
        connectWallet();
      }}>Connect Wallet</button>
    </div>
  );
}
