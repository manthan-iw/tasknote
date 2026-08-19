import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "./config";

const TASKS_COLLECTION = "tasks";

// Add a new task with Jira, HRMS & Git attributes
export const addTask = async (userId, taskData) => {
  const docRef = await addDoc(collection(db, TASKS_COLLECTION), {
    userId,
    assigneeId: taskData.assigneeId || userId,
    assigneeName: taskData.assigneeName || "Unassigned",
    assigneeEmail: taskData.assigneeEmail || "",
    assigneePhoto: taskData.assigneePhoto || null,
    projectId: taskData.projectId || "proj_1",
    projectName: taskData.projectName || "TaskPulse Core Suite",
    gitBranch: taskData.gitBranch || "",
    prNumber: taskData.prNumber || null,
    title: taskData.title,
    description: taskData.description || "",
    type: taskData.type || "task", // feature | bug | task | improvement
    priority: taskData.priority || "medium", // urgent | high | medium | low
    category: taskData.category || "General",
    status: taskData.status || "todo", // todo | in_progress | in_review | completed
    estimatedHours: parseFloat(taskData.estimatedHours) || 0,
    spentHours: parseFloat(taskData.spentHours) || 0,
    dueDate: taskData.dueDate || null,
    taskDate: taskData.taskDate || new Date().toISOString().split("T")[0],
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    completedAt: null,
    tags: taskData.tags || [],
  });
  return docRef.id;
};

// Update task status (e.g. Kanban drag and drop)
export const updateTaskStatus = async (taskId, status) => {
  const taskRef = doc(db, TASKS_COLLECTION, taskId);
  await updateDoc(taskRef, {
    status,
    completedAt: status === "completed" ? serverTimestamp() : null,
    updatedAt: serverTimestamp(),
  });
};

// Update full task attributes
export const updateTask = async (taskId, taskData) => {
  const taskRef = doc(db, TASKS_COLLECTION, taskId);
  await updateDoc(taskRef, { ...taskData, updatedAt: serverTimestamp() });
};

// Log time spent on task
export const logTaskTime = async (taskId, currentSpentHours, additionalHours) => {
  const taskRef = doc(db, TASKS_COLLECTION, taskId);
  const newSpent = (parseFloat(currentSpentHours) || 0) + (parseFloat(additionalHours) || 0);
  await updateDoc(taskRef, {
    spentHours: newSpent,
    updatedAt: serverTimestamp(),
  });
};

// Delete a task
export const deleteTask = async (taskId) => {
  await deleteDoc(doc(db, TASKS_COLLECTION, taskId));
};

// Subscribe to all tasks across organization
export const subscribeToAllTasks = (callback) => {
  return onSnapshot(
    collection(db, TASKS_COLLECTION),
    (snapshot) => {
      const tasks = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        createdAt: d.data().createdAt?.toDate?.() || new Date(),
        completedAt: d.data().completedAt?.toDate?.() || null,
      }));
      tasks.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      callback(tasks);
    },
    (err) => {
      console.warn("Firestore all tasks subscription warning:", err.message);
      callback([]);
    }
  );
};
