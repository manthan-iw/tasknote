import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  query,
  where,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "./config";

const MESSAGES_COLLECTION = "messages";

export const CHANNELS = [
  { id: "general", name: "#general", desc: "Company-wide general discussion" },
  { id: "dev-team", name: "#dev-team", desc: "Engineering & feature development" },
  { id: "bugs-and-fixes", name: "#bugs-and-fixes", desc: "Urgent issue reporting and bug fixes" },
  { id: "random", name: "#random", desc: "Casual chats and watercooler talk" },
];

export const sendMessage = async (channel, sender, text) => {
  if (!text || !text.trim()) return;

  const docRef = await addDoc(collection(db, MESSAGES_COLLECTION), {
    channel,
    senderId: sender.uid,
    senderName: sender.displayName || sender.email?.split("@")[0] || "Team Member",
    senderPhoto: sender.photoURL || null,
    text: text.trim(),
    createdAt: serverTimestamp(),
  });
  return docRef.id;
};

export const deleteMessage = async (channel, messageId) => {
  await deleteDoc(doc(db, MESSAGES_COLLECTION, messageId));
};

export const subscribeToChannelMessages = (channel, callback) => {
  const q = query(
    collection(db, MESSAGES_COLLECTION),
    where("channel", "==", channel)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const messages = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        createdAt: d.data().createdAt?.toDate?.() || new Date(),
      }));
      messages.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
      callback(messages);
    },
    (err) => {
      console.warn("Chat Firestore subscription warning:", err.message);
      callback([]);
    }
  );
};
