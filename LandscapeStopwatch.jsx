import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";

export default function LandscapeStopwatch() {
  const [time, setTime] = useState(0);
  const [running, setRunning] = useState(false);
  const [laps, setLaps] = useState(() => {
    const saved = localStorage.getItem("laps");
    return saved ? JSON.parse(saved) : [];
  });
  const intervalRef = useRef(null);

  // Load saved time & running state
  useEffect(() => {
    const savedTime = localStorage.getItem("time");
    const savedRunning = localStorage.getItem("running") === "true";
    if (savedTime) setTime(parseInt(savedTime));
    if (savedRunning) handleStart();
  }, []);

  // Save state
  useEffect(() => {
    localStorage.setItem("time", time);
    localStorage.setItem("running", running);
    localStorage.setItem("laps", JSON.stringify(laps));
  }, [time, running, laps]);

  // Timer
  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => setTime((t) => t + 10), 10);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [running]);

  const formatTime = (ms) => {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    const milliseconds = Math.floor((ms % 1000) / 10);
    return `${minutes.toString().padStart(2, "0")}:${seconds
      .toString()
      .padStart(2, "0")}.${milliseconds.toString().padStart(2, "0")}`;
  };

  const handleStart = () => setRunning(true);
  const handlePause = () => setRunning(false);
  const handleReset = () => {
    setRunning(false);
    setTime(0);
    setLaps([]);
    localStorage.clear();
  };
  const handleLap = () => {
    if (running) setLaps([...laps, time]);
  };

  // Export laps as CSV
  const handleExport = () => {
    const csv = laps.map((lap, i) => `Lap ${i + 1},${formatTime(lap)}`).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "laps.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gradient-to-r from-indigo-500 to-blue-600 text-white">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="text-6xl font-mono tracking-widest"
      >
        {formatTime(time)}
      </motion.div>

      <div className="mt-8 flex space-x-4">
        {!running ? (
          <button onClick={handleStart} className="px-6 py-3 bg-green-500 rounded-2xl shadow">
            Start
          </button>
        ) : (
          <button onClick={handlePause} className="px-6 py-3 bg-yellow-500 rounded-2xl shadow">
            Pause
          </button>
        )}
        <button onClick={handleLap} disabled={!running} className="px-6 py-3 bg-purple-500 rounded-2xl shadow disabled:opacity-50">
          Lap
        </button>
        <button onClick={handleReset} className="px-6 py-3 bg-red-500 rounded-2xl shadow">
          Reset
        </button>
      </div>

      {laps.length > 0 && (
        <div className="mt-6 w-2/3 bg-white/20 backdrop-blur-md rounded-xl p-4 overflow-y-auto max-h-60">
          <h2 className="text-lg mb-2 font-semibold">Laps</h2>
          <ul className="space-y-1">
            {laps.map((lap, i) => (
              <li key={i} className="flex justify-between border-b border-white/30 pb-1">
                <span>Lap {i + 1}</span>
                <span>{formatTime(lap)}</span>
              </li>
            ))}
          </ul>
          <button onClick={handleExport} className="mt-3 px-4 py-2 bg-blue-700 rounded-lg">
            Export CSV
          </button>
        </div>
      )}
    </div>
  );
}
