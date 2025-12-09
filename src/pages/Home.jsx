import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { db } from "../firebase/config";
import {
  collection,
  getDocs,
  addDoc,
  query,
  where,
  doc,
  getDoc,
  updateDoc,
  arrayRemove,
} from "firebase/firestore";

export default function Home() {
  const { wallet } = useContext(AuthContext);
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [sentRequests, setSentRequests] = useState([]);
  const [friends, setFriends] = useState([]);
  const [bio, setBio] = useState("");
  const [loading, setLoading] = useState(true);

  if (!wallet) return <h3>Connecting wallet...</h3>;

  // Fetch all users
  const fetchUsers = async () => {
    const snap = await getDocs(collection(db, "users"));
    const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    setUsers(list);
  };

  // Fetch sent requests
  const fetchSentRequests = async () => {
    const q = query(collection(db, "requests"), where("from", "==", wallet));
    const res = await getDocs(q);
    setSentRequests(res.docs.map((d) => d.data().to));
  };

  // Fetch current user's data
  const fetchCurrentUser = async () => {
    const userRef = doc(db, "users", wallet);
    const userSnap = await getDoc(userRef);
    if (userSnap.exists()) {
      const data = userSnap.data();
      setFriends(data.friends || []);
      setBio(data.bio || "");
    }
  };

  useEffect(() => {
    if (wallet) {
      setLoading(true);
      Promise.all([fetchUsers(), fetchSentRequests(), fetchCurrentUser()]).finally(() =>
        setLoading(false)
      );
    }
  }, [wallet]);

  // Send friend request
  const sendRequest = async (to) => {
    if (to === wallet) return;

    await addDoc(collection(db, "requests"), {
      from: wallet,
      to: to,
    });

    alert("Request sent!");
    fetchSentRequests();
  };

  // Unfriend user
  const unfriend = async (friendWallet) => {
    try {
      const userRef = doc(db, "users", wallet);
      const friendRef = doc(db, "users", friendWallet);

      await updateDoc(userRef, { friends: arrayRemove(friendWallet) });
      await updateDoc(friendRef, { friends: arrayRemove(wallet) });

      alert(`You unfriended ${friendWallet}`);
      fetchCurrentUser();
    } catch (err) {
      console.error(err);
      alert("Failed to unfriend");
    }
  };

  // Save bio
  const saveBio = async () => {
    try {
      const userRef = doc(db, "users", wallet);
      await updateDoc(userRef, { bio });
      alert("Bio updated!");
    } catch (err) {
      console.error(err);
      alert("Failed to update bio");
    }
  };

  if (loading) return <h3>Loading users...</h3>;

  return (
    <div style={{ padding: 20 }}>
      <h2>All Users</h2>

      {/* Navigation Buttons */}
      <div style={{ marginBottom: 20, display: "flex", gap: 10 }}>
        <button
          onClick={() => navigate("/profile")}
          style={{
            padding: "8px 12px",
            borderRadius: 6,
            backgroundColor: "#3498db",
            color: "white",
            border: "none",
            cursor: "pointer",
          }}
        >
          My Profile
        </button>

        <button
          onClick={() => navigate("/requests")}
          style={{
            padding: "8px 12px",
            borderRadius: 6,
            backgroundColor: "#2ecc71",
            color: "white",
            border: "none",
            cursor: "pointer",
          }}
        >
          View Requests
        </button>
      </div>

      {/* Editable bio */}
      <div style={{ marginBottom: 20 }}>
        <input
          type="text"
          placeholder="Enter your bio/nickname"
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          style={{ padding: 6, width: 250, marginRight: 10 }}
        />
        <button onClick={saveBio} style={{ padding: "6px 10px" }}>
          Save Bio
        </button>
      </div>

      {/* Users List – stacked vertically */}
      <div style={{ display: "flex", flexDirection: "column", gap: 15 }}>
        {users.map((u) => {
          const isFriend = friends.includes(u.wallet);
          const mutualFriends = u.friends?.filter((f) => friends.includes(f)) || [];

          return (
            <div
              key={u.wallet}
              style={{
                border: "1px solid #ccc",
                borderRadius: 10,
                padding: 10,
              }}
            >
              <p><b>{u.wallet}</b></p>
              {u.bio && <p style={{ fontStyle: "italic" }}>{u.bio}</p>}

              {u.wallet === wallet ? (
                <span style={{ color: "green" }}>You</span>
              ) : isFriend ? (
                <>
                  <span style={{ color: "purple" }}>Friend</span>
                  <button
                    onClick={() => unfriend(u.wallet)}
                    style={{ marginLeft: 5 }}
                  >
                    Unfriend
                  </button>
                </>
              ) : sentRequests.includes(u.wallet) ? (
                <span style={{ color: "blue" }}>Request Sent</span>
              ) : (
                <button onClick={() => sendRequest(u.wallet)}>
                  Send Friend Request
                </button>
              )}

              {mutualFriends.length > 0 && (
                <p style={{ color: "#555", marginTop: 5 }}>
                  {mutualFriends.length} mutual friend{mutualFriends.length > 1 ? "s" : ""}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
