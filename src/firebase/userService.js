import {
  doc,
  setDoc,
  getDoc,
  collection,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "./config";

const USERS_COLLECTION = "users";

// Save or update user profile in Firestore
export const saveUserProfile = async (user) => {
  if (!user || !user.uid) return;
  try {
    const ref = doc(db, USERS_COLLECTION, user.uid);
    let snapExists = false;
    try {
      const snap = await getDoc(ref);
      snapExists = snap.exists();
    } catch (_) {}

    const displayName = user.displayName || (user.email ? user.email.split("@")[0] : "Team Member");
    const data = {
      uid: user.uid,
      displayName,
      email: user.email || "",
      photoURL: user.photoURL || null,
      role: "Engineering / Team Member",
      lastSeen: serverTimestamp(),
    };
    if (!snapExists) {
      data.joinedAt = serverTimestamp();
    }
    await setDoc(ref, data, { merge: true });
  } catch (err) {
    console.warn("User profile update warning:", err.message);
  }
};

// Subscribe to all team members (real-time)
export const subscribeToTeamMembers = (callback) => {
  return onSnapshot(
    collection(db, USERS_COLLECTION),
    (snapshot) => {
      const members = snapshot.docs.map((d) => ({
        uid: d.id,
        ...d.data(),
        joinedAt: d.data().joinedAt?.toDate?.() || null,
        lastSeen: d.data().lastSeen?.toDate?.() || null,
      }));
      callback(members);
    },
    (err) => {
      console.warn("Firestore team members subscription warning:", err.message);
      callback([]);
    }
  );
};
