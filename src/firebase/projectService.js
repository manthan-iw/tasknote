import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "./config";

const PROJECTS_COLLECTION = "projects";

// Default Initial Projects if collection is empty in Firestore
export const DEFAULT_PROJECTS = [
  { id: "proj_1", name: "TaskPulse Core Suite", code: "PULSE", color: "#6366f1", description: "Enterprise Task & HRMS Core Web Application" },
  { id: "proj_2", name: "Mobile App Development", code: "MOB", color: "#06b6d4", description: "React Native iOS and Android Application" },
  { id: "proj_3", name: "Backend Infrastructure", code: "API", color: "#10b981", description: "Node.js & Firestore Cloud Services" },
];

export const addProject = async (projectData) => {
  const docRef = await addDoc(collection(db, PROJECTS_COLLECTION), {
    name: projectData.name,
    code: (projectData.code || projectData.name.slice(0, 4)).toUpperCase(),
    description: projectData.description || "",
    color: projectData.color || "#6366f1",
    createdAt: serverTimestamp(),
  });
  return docRef.id;
};

export const deleteProject = async (projectId) => {
  await deleteDoc(doc(db, PROJECTS_COLLECTION, projectId));
};

export const subscribeToProjects = (callback) => {
  return onSnapshot(
    collection(db, PROJECTS_COLLECTION),
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        createdAt: d.data().createdAt?.toDate?.() || new Date(),
      }));

      if (items.length === 0) {
        callback(DEFAULT_PROJECTS);
      } else {
        items.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        callback(items);
      }
    },
    (err) => {
      console.warn("Projects Firestore subscription warning:", err.message);
      callback(DEFAULT_PROJECTS);
    }
  );
};
