import {
  collection,
  addDoc,
  query,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "./config";

const NOTIFICATIONS_COLLECTION = "notifications";

export const INITIAL_NOTIFICATIONS = [
  { id: "n1", title: "New Task Assigned", body: "Senior Engineering Lead assigned 'Setup OAuth' to you.", time: "10 mins ago", read: false },
  { id: "n2", title: "Team Chat Message", body: "Ashay Shah posted in #general channel.", time: "25 mins ago", read: false },
  { id: "n3", title: "Shift Punch Recorded", body: "Shift punch in started at 09:00 AM.", time: "1 hour ago", read: true },
];

export const createNotification = async (notifData) => {
  try {
    await addDoc(collection(db, NOTIFICATIONS_COLLECTION), {
      title: notifData.title,
      body: notifData.body,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn("Notification save warning:", err.message);
  }
};

export const subscribeToNotifications = (callback) => {
  return onSnapshot(
    collection(db, NOTIFICATIONS_COLLECTION),
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        time: "Just now",
        read: false,
      }));
      if (items.length === 0) {
        callback(INITIAL_NOTIFICATIONS);
      } else {
        callback([...items, ...INITIAL_NOTIFICATIONS]);
      }
    },
    () => {
      callback(INITIAL_NOTIFICATIONS);
    }
  );
};
