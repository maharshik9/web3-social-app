import { useEffect, useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { db } from "../firebase/config";
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  updateDoc,
  arrayUnion,
  deleteDoc,
} from "firebase/firestore";

export default function Requests() {
  const { wallet } = useContext(AuthContext);
  const [incoming, setIncoming] = useState([]);
  const [sent, setSent] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchRequests = async () => {
    setLoading(true);

    const incomingQ = query(collection(db, "requests"), where("to", "==", wallet));
    const incomingSnap = await getDocs(incomingQ);
    const incomingData = incomingSnap.docs.map((d) => ({ id: d.id, ...d.data() }));

    const sentQ = query(collection(db, "requests"), where("from", "==", wallet));
    const sentSnap = await getDocs(sentQ);
    const sentData = sentSnap.docs.map((d) => ({ id: d.id, ...d.data() }));

    setIncoming(incomingData);
    setSent(sentData);
    setLoading(false);
  };

  useEffect(() => {
    if (wallet) fetchRequests();
  }, [wallet]);

  const acceptRequest = async (req) => {
    const userRef = doc(db, "users", wallet);
    const otherRef = doc(db, "users", req.from);

    await updateDoc(userRef, { friends: arrayUnion(req.from) });
    await updateDoc(otherRef, { friends: arrayUnion(wallet) });

    await deleteDoc(doc(db, "requests", req.id));
    fetchRequests();
  };

  const declineRequest = async (id) => {
    await deleteDoc(doc(db, "requests", id));
    fetchRequests();
  };

  const cancelSentRequest = async (id) => {
    await deleteDoc(doc(db, "requests", id));
    fetchRequests();
  };

  if (loading) {
    return (
      <div style={{ textAlign: "center", marginTop: 50 }}>
        <h3>Loading requests...</h3>
        <div style={spinnerStyle}></div>
      </div>
    );
  }

  return (
    <div style={pageStyle}>
      <h1 style={titleStyle}>Friend Requests</h1>

      <section style={sectionStyle}>
        <h2 style={subTitleStyle}>Incoming Requests</h2>
        {incoming.length === 0 && <p>No incoming requests.</p>}

        {incoming.map((req) => (
          <div key={req.id} style={cardStyle} className="card">
            <p style={walletStyle}>{req.from}</p>

            <div style={buttonRow}>
              <button style={{ ...actionButton, background: "#2ecc71" }} onClick={() => acceptRequest(req)}>Accept</button>
              <button style={{ ...actionButton, background: "#e74c3c" }} onClick={() => declineRequest(req.id)}>Decline</button>
            </div>
          </div>
        ))}
      </section>

      <section style={sectionStyle}>
        <h2 style={subTitleStyle}>Sent Requests</h2>
        {sent.length === 0 && <p>No sent requests.</p>}

        {sent.map((req) => (
          <div key={req.id} style={cardStyle}>
            <p style={walletStyle}>{req.to}</p>
            <button style={{ ...actionButton, background: "#e67e22" }} onClick={() => cancelSentRequest(req.id)}>
              Cancel
            </button>
          </div>
        ))}
      </section>

      <style>{hoverCSS}</style>
    </div>
  );
}

// Styles
const pageStyle = { padding: 30, maxWidth: 800, margin: "0 auto", fontFamily: "'Segoe UI', sans-serif" };
const titleStyle = { textAlign: "center", marginBottom: 20 };
const subTitleStyle = { marginBottom: 10 };
const sectionStyle = { marginBottom: 35 };
const walletStyle = { margin: 0, fontWeight: "bold", fontSize: "14px" };

const cardStyle = {
  padding: 15,
  borderRadius: 12,
  border: "1px solid #ddd",
  marginBottom: 12,
  background: "#fff",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  boxShadow: "0 2px 5px rgba(0,0,0,0.1)",
  transition: "0.2s",
};

const buttonRow = { display: "flex", gap: 10 };

const actionButton = {
  border: "none",
  padding: "7px 12px",
  borderRadius: 6,
  color: "#fff",
  cursor: "pointer",
  fontWeight: "bold",
};

const spinnerStyle = {
  border: "4px solid #f3f3f3",
  borderTop: "4px solid #3498db",
  borderRadius: "50%",
  width: 40,
  height: 40,
  margin: "15px auto",
  animation: "spin 1s linear infinite",
};

const hoverCSS = `
.card:hover {
  transform: scale(1.02);
}
@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
`;
