import {
  collection,
  setDoc,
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

const INITIAL_MESSAGES = {
  "general": [
    { id: "m1", channel: "general", senderId: "system", senderName: "TaskPulse Bot", text: "Welcome to #general chat! Send messages to communicate with your team in real time. 🚀", createdAt: new Date().toISOString() }
  ],
  "dev-team": [
    { id: "m2", channel: "dev-team", senderId: "system", senderName: "Engineering Bot", text: "Welcome to #dev-team. Share pull requests, code reviews, and architecture updates here.", createdAt: new Date().toISOString() }
  ],
  "bugs-and-fixes": [
    { id: "m3", channel: "bugs-and-fixes", senderId: "system", senderName: "QA Bot", text: "Report urgent bugs or regression issues in this channel.", createdAt: new Date().toISOString() }
  ],
  "random": [
    { id: "m4", channel: "random", senderId: "system", senderName: "Watercooler", text: "Coffee breaks, casual chats, and team banter ☕", createdAt: new Date().toISOString() }
  ]
};

const getLocalMessagesStore = () => {
  try {
    const saved = localStorage.getItem("taskpulse_chat_messages");
    if (saved) return JSON.parse(saved);
  } catch (err) {
    console.warn("Failed to load local chat messages:", err);
  }
  return { ...INITIAL_MESSAGES };
};

const saveLocalMessagesStore = (store) => {
  try {
    localStorage.setItem("taskpulse_chat_messages", JSON.stringify(store));
  } catch (err) {
    console.warn("Failed to save local chat messages:", err);
  }
};

let localMessages = getLocalMessagesStore();

export const sendMessage = async (channel, sender, text) => {
  if (!text || !text.trim()) return;

  const docRef = doc(collection(db, MESSAGES_COLLECTION));
  const messageId = docRef.id;

  const msgObj = {
    id: messageId,
    channel,
    senderId: sender?.uid || "anonymous",
    senderName: sender?.displayName || sender?.email?.split("@")[0] || "Team Member",
    senderPhoto: sender?.photoURL || null,
    text: text.trim(),
    createdAt: new Date().toISOString(),
  };

  if (!localMessages[channel]) localMessages[channel] = [];
  localMessages[channel].push(msgObj);
  saveLocalMessagesStore(localMessages);

  try {
    await setDoc(docRef, {
      channel,
      senderId: sender?.uid || "anonymous",
      senderName: sender?.displayName || sender?.email?.split("@")[0] || "Team Member",
      senderPhoto: sender?.photoURL || null,
      text: text.trim(),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn("Firestore message save warning (falling back to local storage):", err.message);
  }

  return msgObj;
};

export const deleteMessage = async (channel, messageId) => {
  if (localMessages[channel]) {
    localMessages[channel] = localMessages[channel].filter((m) => m.id !== messageId);
    saveLocalMessagesStore(localMessages);
  }
  try {
    await deleteDoc(doc(db, MESSAGES_COLLECTION, messageId));
  } catch (err) {
    console.warn("Delete message warning:", err.message);
  }
};

export const subscribeToChannelMessages = (channel, callback) => {
  const initial = (localMessages[channel] || []).map((m) => ({
    ...m,
    createdAt: new Date(m.createdAt),
  }));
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
      (localMessages[channel] || []).forEach((lm) => {
        const lmTime = new Date(lm.createdAt).getTime();
        const isDuplicate = firestoreMsgs.some((fm) => {
          if (fm.id === lm.id) return true;
          const fmTime = fm.createdAt instanceof Date ? fm.createdAt.getTime() : new Date(fm.createdAt).getTime();
          return (
            fm.channel === lm.channel &&
            fm.senderId === lm.senderId &&
            fm.text === lm.text &&
            Math.abs(fmTime - lmTime) < 60000
          );
        });

        if (!isDuplicate) {
          map.set(lm.id, { ...lm, createdAt: new Date(lm.createdAt) });
        }
      });

      firestoreMsgs.forEach((m) => map.set(m.id, m));

      const combined = Array.from(map.values());
      combined.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
      callback(combined);
    },
    (err) => {
      console.warn("Chat Firestore subscription warning:", err.message);
      const fallback = (localMessages[channel] || []).map((m) => ({
        ...m,
        createdAt: new Date(m.createdAt),
      }));
      callback(fallback);
    }
  );
};

