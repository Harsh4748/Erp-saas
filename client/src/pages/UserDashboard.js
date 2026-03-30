import React, { useState, useEffect } from "react";
import { 
  CheckCircle2, 
  Circle, 
  EyeOff, 
  RefreshCw, 
  Clock, 
  Calendar,
  AlertCircle,
  Trophy,
  Loader2,
  Layout
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import API from "../services/api";
import { getUser } from "../services/auth";
import clsx from "clsx";

export default function UserDashboard() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const user = getUser() || {};

  const fetchTasks = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await API.get("/tasks");
      setTasks(res.data);
    } catch (err) {
      setError("Failed to sync tasks with server");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleMarkComplete = async (id) => {
    try {
      await API.patch(`/tasks/${id}`, { status: "completed" });
      fetchTasks();
    } catch (err) { alert("Error updating task"); }
  };

  const handleHideTask = async (id) => {
    try {
      await API.patch(`/tasks/${id}/hide`);
      fetchTasks();
    } catch (err) { alert("Error hiding task"); }
  };

  const stats = {
    pending: tasks.filter(t => t.status === "pending").length,
    completed: tasks.filter(t => t.status === "completed").length
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const cardVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  return (
    <div className="font-outfit">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">My Tasks 👋</h1>
          <p className="text-slate-500">Welcome back, <span className="font-bold text-primary">{user.name}</span>! Ready for a productive day?</p>
        </div>
        <button 
          onClick={fetchTasks}
          className="flex items-center justify-center gap-2 px-6 py-3 bg-white border border-slate-200 text-slate-600 font-semibold rounded-2xl hover:bg-slate-50 transition-all shadow-sm group"
        >
          <RefreshCw size={18} className={clsx(loading && "animate-spin")} />
          Sync Tasks
        </button>
      </div>

      {/* Stats Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
        <div className="bg-gradient-to-br from-amber-400 to-orange-500 p-8 rounded-[2.5rem] text-white shadow-xl shadow-amber-200">
          <div className="flex items-center gap-4 mb-6">
            <div className="p-3 bg-white/20 backdrop-blur-md rounded-2xl">
              <Clock size={28} />
            </div>
            <p className="text-lg font-medium opacity-90">Attention Needed</p>
          </div>
          <div className="flex items-baseline gap-2">
            <h2 className="text-5xl font-bold">{stats.pending}</h2>
            <p className="text-xl opacity-75 font-medium">Pending Tasks</p>
          </div>
        </div>

        <div className="bg-gradient-to-br from-emerald-400 to-teal-500 p-8 rounded-[2.5rem] text-white shadow-xl shadow-emerald-200">
          <div className="flex items-center gap-4 mb-6">
            <div className="p-3 bg-white/20 backdrop-blur-md rounded-2xl">
              <Trophy size={28} />
            </div>
            <p className="text-lg font-medium opacity-90">Daily Progress</p>
          </div>
          <div className="flex items-baseline gap-2">
            <h2 className="text-5xl font-bold">{stats.completed}</h2>
            <p className="text-xl opacity-75 font-medium">Tasks Completed</p>
          </div>
        </div>
      </div>

      {error && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-6 p-4 bg-red-50 border border-red-100 text-red-600 rounded-2xl flex items-center gap-3 font-medium">
          <AlertCircle size={20} />
          {error}
        </motion.div>
      )}

      {/* Task List Section */}
      <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden min-h-[400px]">
        <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-xl font-bold text-slate-800">Assigned Tasks</h3>
          <div className="p-2 bg-slate-50 text-slate-400 rounded-xl">
            <Layout size={20} />
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <Loader2 className="animate-spin text-primary" size={48} />
            <p className="text-slate-400 font-medium">Gathering your tasks...</p>
          </div>
        ) : (
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="p-4 md:p-8"
          >
            <div className="space-y-4">
              {tasks.map((task) => (
                <motion.div 
                  key={task._id}
                  variants={cardVariants}
                  className={clsx(
                    "group flex flex-col md:flex-row md:items-center justify-between p-6 rounded-3xl border transition-all duration-300",
                    task.status === "completed" 
                      ? "bg-slate-50/50 border-slate-100" 
                      : "bg-white border-slate-200 hover:border-primary/30 hover:shadow-lg hover:shadow-slate-100"
                  )}
                >
                  <div className="flex items-center gap-4 mb-4 md:mb-0">
                    <button 
                      onClick={() => task.status === 'pending' && handleMarkComplete(task._id)}
                      className={clsx(
                        "p-2 rounded-xl transition-all",
                        task.status === 'completed' 
                          ? "bg-emerald-100 text-emerald-600" 
                          : "bg-slate-100 text-slate-400 hover:bg-emerald-50 hover:text-emerald-500"
                      )}
                    >
                      {task.status === 'completed' ? <CheckCircle2 size={24} /> : <Circle size={24} />}
                    </button>
                    <div>
                      <h4 className={clsx(
                        "font-bold text-lg transition-all",
                        task.status === 'completed' ? "text-slate-400 line-through" : "text-slate-800"
                      )}>
                        {task.title}
                      </h4>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-xs font-bold text-primary uppercase tracking-wider bg-primary/10 px-2 py-0.5 rounded-lg">
                          {task.categoryId?.name}
                        </span>
                        <div className="flex items-center gap-1 text-slate-400 text-xs font-semibold">
                          <Calendar size={12} />
                          {new Date(task.dueDate).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-3">
                    <div className={clsx(
                      "px-4 py-1.5 rounded-full text-xs font-bold ring-1 ring-inset",
                      task.status === 'completed' 
                        ? "bg-emerald-50 text-emerald-600 ring-emerald-200" 
                        : "bg-amber-50 text-amber-600 ring-amber-200"
                    )}>
                      {task.status.toUpperCase()}
                    </div>
                    <button 
                      onClick={() => handleHideTask(task._id)}
                      className="p-2.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-all"
                      title="Hide from dashboard"
                    >
                      <EyeOff size={20} />
                    </button>
                  </div>
                </motion.div>
              ))}

              {tasks.length === 0 && (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                  <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mb-6">
                    <CheckCircle2 size={48} className="text-slate-200" />
                  </div>
                  <h4 className="text-xl font-bold text-slate-800 mb-2">You're All Caught Up! 🏝️</h4>
                  <p className="text-slate-400 max-w-xs">No tasks are currently assigned to you. Take a break or enjoy your day!</p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
