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

// Fallback local memory storage for instant UI response
const localMessages = {
  "general": [
    { id: "m1", channel: "general", senderId: "system", senderName: "TaskPulse Bot", text: "Welcome to #general chat! Send messages to communicate with your team in real time. 🚀", createdAt: new Date() }
  ],
  "dev-team": [
    { id: "m2", channel: "dev-team", senderId: "system", senderName: "Engineering Bot", text: "Welcome to #dev-team. Share pull requests, code reviews, and architecture updates here.", createdAt: new Date() }
  ],
  "bugs-and-fixes": [
    { id: "m3", channel: "bugs-and-fixes", senderId: "system", senderName: "QA Bot", text: "Report urgent bugs or regression issues in this channel.", createdAt: new Date() }
  ],
  "random": [
    { id: "m4", channel: "random", senderId: "system", senderName: "Watercooler", text: "Coffee breaks, casual chats, and team banter ☕", createdAt: new Date() }
  ]
};

export const sendMessage = async (channel, sender, text) => {
  if (!text || !text.trim()) return;

  const msgObj = {
    id: `local_${Date.now()}`,
    channel,
    senderId: sender.uid,
    senderName: sender.displayName || sender.email?.split("@")[0] || "Team Member",
    senderPhoto: sender.photoURL || null,
    text: text.trim(),
    createdAt: new Date(),
  };

  if (!localMessages[channel]) localMessages[channel] = [];
  localMessages[channel].push(msgObj);

  try {
    await addDoc(collection(db, MESSAGES_COLLECTION), {
      channel,
      senderId: sender.uid,
      senderName: sender.displayName || sender.email?.split("@")[0] || "Team Member",
      senderPhoto: sender.photoURL || null,
      text: text.trim(),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn("Firestore message save warning:", err.message);
  }

  return msgObj;
};

export const deleteMessage = async (channel, messageId) => {
  if (localMessages[channel]) {
    localMessages[channel] = localMessages[channel].filter((m) => m.id !== messageId);
  }
  try {
    if (!messageId.startsWith("local_")) {
      await deleteDoc(doc(db, MESSAGES_COLLECTION, messageId));
    }
  } catch (err) {
    console.warn("Delete message warning:", err.message);
  }
};

export const subscribeToChannelMessages = (channel, callback) => {
  const initial = localMessages[channel] || [];
  callback([...initial]);

  const q = query(
    collection(db, MESSAGES_COLLECTION),
    where("channel", "==", channel)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const firestoreMsgs = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        createdAt: d.data().createdAt?.toDate?.() || new Date(),
      }));

      const map = new Map();
      (localMessages[channel] || []).forEach((m) => map.set(m.id, m));
      firestoreMsgs.forEach((m) => map.set(m.id, m));

      const combined = Array.from(map.values());
      combined.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
      callback(combined);
    },
    (err) => {
      console.warn("Chat subscription warning:", err.message);
      callback([...(localMessages[channel] || [])]);
    }
  );
};

