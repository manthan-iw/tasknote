import React, { createContext, useContext, useState, useEffect } from "react";
import toast from "react-hot-toast";

const HrmsContext = createContext(null);

export const useHrms = () => {
  const context = useContext(HrmsContext);
  if (!context) throw new Error("useHrms must be used within HrmsProvider");
  return context;
};

export const HrmsProvider = ({ children }) => {
  const [isPunchedIn, setIsPunchedIn] = useState(() => {
    return localStorage.getItem("taskpulse_punched_in") === "true";
  });
  
  const [punchInTime, setPunchInTime] = useState(() => {
    return localStorage.getItem("taskpulse_punch_time") || null;
  });

  const [shiftSeconds, setShiftSeconds] = useState(() => {
    return parseInt(localStorage.getItem("taskpulse_shift_seconds") || "0", 10);
  });

  // Shift Timer ticker
  useEffect(() => {
    let interval = null;
    if (isPunchedIn) {
      interval = setInterval(() => {
        setShiftSeconds((prev) => {
          const next = prev + 1;
          localStorage.setItem("taskpulse_shift_seconds", next.toString());
          return next;
        });
      }, 1000);
    } else if (interval) {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isPunchedIn]);

  const togglePunch = () => {
    if (!isPunchedIn) {
      const now = new Date().toISOString();
      setIsPunchedIn(true);
      setPunchInTime(now);
      localStorage.setItem("taskpulse_punched_in", "true");
      localStorage.setItem("taskpulse_punch_time", now);
      toast.success("Punched In! Shift timer active ⏱️");
    } else {
      setIsPunchedIn(false);
      localStorage.setItem("taskpulse_punched_in", "false");
      toast.success("Punched Out! Shift ended 🏁");
    }
  };

  const formatTime = (totalSeconds) => {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    return `${hrs.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const value = {
    isPunchedIn,
    punchInTime,
    shiftSeconds,
    shiftFormatted: formatTime(shiftSeconds),
    togglePunch,
    formatTime,
  };

  return <HrmsContext.Provider value={value}>{children}</HrmsContext.Provider>;
};
