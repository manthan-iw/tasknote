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

// In-Memory Local Projects Store for resilient UI fallback
let localProjectsStore = [
  { id: "proj_1", name: "TaskPulse Core Suite", code: "PULSE", color: "#6366f1", description: "Enterprise Task & HRMS Core Web Application" },
  { id: "proj_2", name: "Mobile App Development", code: "MOB", color: "#06b6d4", description: "React Native iOS and Android Application" },
  { id: "proj_3", name: "Backend Infrastructure", code: "API", color: "#10b981", description: "Node.js & Firestore Cloud Services" },
];

export const addProject = async (projectData) => {
  const localObj = {
    id: `proj_${Date.now()}`,
    name: projectData.name,
    code: (projectData.code || projectData.name.slice(0, 4)).toUpperCase(),
    description: projectData.description || "",
    color: projectData.color || "#6366f1",
  };

  localProjectsStore = [localObj, ...localProjectsStore];

  try {
    const ref = await addDoc(collection(db, PROJECTS_COLLECTION), {
      name: projectData.name,
      code: (projectData.code || projectData.name.slice(0, 4)).toUpperCase(),
      description: projectData.description || "",
      color: projectData.color || "#6366f1",
      createdAt: serverTimestamp(),
    });
    return ref.id;
  } catch (err) {
    console.warn("Firestore addProject fallback:", err.message);
    return localObj.id;
  }
};

export const subscribeToProjects = (callback) => {
  callback([...localProjectsStore]);

  return onSnapshot(
    collection(db, PROJECTS_COLLECTION),
    (snapshot) => {
      const firestoreItems = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      }));

      const map = new Map();
      localProjectsStore.forEach((p) => map.set(p.id, p));
      firestoreItems.forEach((p) => map.set(p.id, p));

      const combined = Array.from(map.values());
      callback(combined);
    },
    (err) => {
      console.warn("Projects subscription warning:", err.message);
      callback([...localProjectsStore]);
    }
  );
};

export const deleteProject = async (projectId) => {
  localProjectsStore = localProjectsStore.filter((p) => p.id !== projectId);
  try {
    if (!projectId.startsWith("proj_1") && !projectId.startsWith("proj_2") && !projectId.startsWith("proj_3") && !projectId.startsWith("proj_")) {
      await deleteDoc(doc(db, PROJECTS_COLLECTION, projectId));
    }
  } catch (err) {
    console.warn("Delete project warning:", err.message);
  }
};
