// GitHub Integration Service Simulation & Store

export const INITIAL_REPOS = [
  { id: "repo-1", name: "intelliworkz/taskpulse-web", stars: 128, branch: "main", language: "JavaScript / React" },
  { id: "repo-2", name: "intelliworkz/taskpulse-api", stars: 84, branch: "main", language: "Node.js / Express" },
];

export const INITIAL_PRS = [
  {
    id: "pr-101",
    number: 101,
    title: "feat: Add Google OAuth and User Persistence",
    repo: "intelliworkz/taskpulse-web",
    author: "Manthan Panchal",
    branch: "feature/oauth-integration",
    status: "merged", // open | merged | closed
    comments: 4,
    createdAt: "2026-08-19",
  },
  {
    id: "pr-102",
    number: 102,
    title: "fix: Firestore permission handlers and drag & drop kanban",
    repo: "intelliworkz/taskpulse-web",
    author: "Manthan Panchal",
    branch: "fix/firestore-rules",
    status: "open",
    comments: 2,
    createdAt: "2026-08-19",
  },
  {
    id: "pr-103",
    number: 103,
    title: "feat: HRMS Live Punch In / Out Stopwatch Timer Widget",
    repo: "intelliworkz/taskpulse-api",
    author: "Team Lead",
    branch: "feature/hrms-stopwatch",
    status: "open",
    comments: 1,
    createdAt: "2026-08-18",
  },
];

let localPrs = [...INITIAL_PRS];

export const getPullRequests = () => {
  return localPrs;
};

export const createPullRequest = (prData) => {
  const newPr = {
    id: `pr-${Date.now()}`,
    number: localPrs.length + 104,
    title: prData.title,
    repo: prData.repo || "intelliworkz/taskpulse-web",
    author: prData.author || "Developer",
    branch: prData.branch || "feature/new-branch",
    status: "open",
    comments: 0,
    createdAt: new Date().toISOString().split("T")[0],
  };
  localPrs = [newPr, ...localPrs];
  return newPr;
};

export const deletePullRequest = (prId) => {
  localPrs = localPrs.filter((p) => p.id !== prId);
  return localPrs;
};
