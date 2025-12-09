import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import { db } from "../firebase/config";
import { doc, getDoc } from "firebase/firestore";

export default function Profile() {
  const { wallet } = useContext(AuthContext);
  const [user, setUser] = useState(null);

  const fetchUser = async () => {
    const ref = doc(db, "users", wallet);
    const snap = await getDoc(ref);
    if (snap.exists()) setUser(snap.data());
  };

  useEffect(() => {
    if (wallet) fetchUser();
  }, [wallet]);

  if (!user) return <h3>Loading profile...</h3>;

  return (
    <div style={pageStyle}>
      <h1 style={titleStyle}>My Profile</h1>

      <div style={profileCard}>
        <p style={walletStyle}>{wallet}</p>
        <p style={bioStyle}>{user.bio || "No bio set."}</p>

        <h3 style={{ marginTop: 20 }}>Friends</h3>

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {user.friends?.map((f) => (
            <div key={f} style={friendCard} className="card">
              {f}
            </div>
          ))}
        </div>
      </div>

      <style>{hoverCSS}</style>
    </div>
  );
}

// Styles
const pageStyle = { padding: 30, maxWidth: 700, margin: "0 auto", fontFamily: "'Segoe UI', sans-serif" };
const titleStyle = { textAlign: "center", marginBottom: 25 };

const profileCard = {
  padding: 25,
  borderRadius: 15,
  border: "1px solid #ccc",
  background: "#fff",
  boxShadow: "0 3px 8px rgba(0,0,0,0.1)",
};

const walletStyle = { fontWeight: "bold", fontSize: 16 };
const bioStyle = { fontStyle: "italic", color: "#666", marginTop: 5 };

const friendCard = {
  padding: 12,
  background: "#f8f8ff",
  borderRadius: 10,
  boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
  border: "1px solid #ddd",
};

const hoverCSS = `
.card:hover {
  transform: scale(1.02);
}
`;
