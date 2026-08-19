import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import AddTaskModal from "../Tasks/AddTaskModal";

export default function Layout() {
  const [showModal, setShowModal] = useState(false);

  return (
    <div className="app-layout">
      <Navbar onOpenNewTask={() => setShowModal(true)} />
      <div className="app-container">
        <Sidebar />
        <main className="main-content">
          <Outlet context={{ onOpenNewTask: () => setShowModal(true) }} />
        </main>
      </div>
      {showModal && <AddTaskModal onClose={() => setShowModal(false)} />}
    </div>
  );
}
