import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { 
  LayoutDashboard, 
  CheckCircle2, 
  Clock, 
  Users, 
  Plus, 
  Search, 
  Filter, 
  MoreVertical,
  Trash2,
  Eye,
  EyeOff,
  RefreshCw,
  Award,
  BarChart3,
  PieChart as PieIcon,
  ChevronDown,
  X
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
  PieChart, Pie, Cell 
} from "recharts";
import API from "../services/api";
import clsx from "clsx";

export default function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [analytics, setAnalytics] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, completed: 0 });
  
  // States for Modals
  const [openTaskModal, setOpenTaskModal] = useState(false);
  const [openCatModal, setOpenCatModal] = useState(false);
  
  // Form States
  const [taskForm, setTaskForm] = useState({ title: "", categoryId: "", assignedTo: "", dueDate: "" });
  const [catName, setCatName] = useState("");
  
  // Filter States
  const [filters, setFilters] = useState({ categoryId: "", assignedTo: "", status: "" });
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [uRes, cRes, tRes, aRes] = await Promise.all([
        API.get("/users"),
        API.get("/categories"),
        API.get("/tasks"),
        API.get("/tasks/analytics/stats")
      ]);
      setUsers(uRes.data);
      setCategories(cRes.data);
      setTasks(tRes.data);
      setAnalytics(aRes.data);
      calculateStats(tRes.data);
    } catch (err) {
      console.error("Fetch Error:", err);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (allTasks) => {
    const total = allTasks.length;
    const pending = allTasks.filter(t => t.status === "pending").length;
    const completed = allTasks.filter(t => t.status === "completed").length;
    setStats({ total, pending, completed });
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateCategory = async () => {
    try {
      await API.post("/categories", { name: catName });
      setCatName("");
      setOpenCatModal(false);
      fetchData();
    } catch (err) { alert(err.response?.data?.message || "Error"); }
  };

  const handleCreateTask = async () => {
    try {
      await API.post("/tasks", taskForm);
      setTaskForm({ title: "", categoryId: "", assignedTo: "", dueDate: "" });
      setOpenTaskModal(false);
      fetchData();
    } catch (err) { alert(err.response?.data?.message || "Error"); }
  };

  const handleDeleteTask = async (id) => {
    if (window.confirm("Delete this task?")) {
      await API.delete(`/tasks/${id}`);
      fetchData();
    }
  };

  const handleToggleHide = async (id) => {
    await API.patch(`/tasks/${id}/hide`);
    fetchData();
  };

  const applyFilters = async () => {
    const params = new URLSearchParams(filters).toString();
    const res = await API.get(`/tasks?${params}`);
    setTasks(res.data);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  return (
    <div className="font-outfit">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Admin Dashboard 👑</h1>
          <p className="text-slate-500">Manage tasks, categories and track performance</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={fetchData}
            className="p-2.5 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors text-slate-600 shadow-sm"
          >
            <RefreshCw size={20} className={clsx(loading && "animate-spin")} />
          </button>
          <button 
            onClick={() => setOpenCatModal(true)}
            className="px-5 py-2.5 bg-white border border-primary text-primary font-semibold rounded-xl hover:bg-primary/5 transition-all shadow-sm flex items-center gap-2"
          >
            <Plus size={20} />
            Category
          </button>
          <button 
            onClick={() => setOpenTaskModal(true)}
            className="px-5 py-2.5 bg-primary text-white font-semibold rounded-xl hover:bg-primary-dark transition-all shadow-lg shadow-primary/20 flex items-center gap-2"
          >
            <Award size={20} />
            New Task
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8"
      >
        <motion.div variants={itemVariants} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-primary/10 text-primary rounded-2xl">
              <LayoutDashboard size={24} />
            </div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Tasks</span>
          </div>
          <h2 className="text-4xl font-bold text-slate-900">{stats.total}</h2>
        </motion.div>

        <motion.div variants={itemVariants} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-amber-100 text-amber-600 rounded-2xl">
              <Clock size={24} />
            </div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Pending</span>
          </div>
          <h2 className="text-4xl font-bold text-slate-900">{stats.pending}</h2>
        </motion.div>

        <motion.div variants={itemVariants} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-emerald-100 text-emerald-600 rounded-2xl">
              <CheckCircle2 size={24} />
            </div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Completed</span>
          </div>
          <h2 className="text-4xl font-bold text-slate-900">{stats.completed}</h2>
        </motion.div>
      </motion.div>

      {/* Analytics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2 mb-6">
            <BarChart3 className="text-primary" />
            <h3 className="text-lg font-bold text-slate-900">User Performance</h3>
          </div>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="userName" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Legend iconType="circle" />
                <Bar dataKey="completedTasks" fill="#10b981" radius={[4, 4, 0, 0]} name="Completed" />
                <Bar dataKey="pendingTasks" fill="#f59e0b" radius={[4, 4, 0, 0]} name="Pending" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2 mb-6">
            <PieIcon className="text-secondary" />
            <h3 className="text-lg font-bold text-slate-900">Task Overview</h3>
          </div>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={[
                    { name: 'Completed', value: stats.completed },
                    { name: 'Pending', value: stats.pending },
                  ]}
                  innerRadius={80}
                  outerRadius={100}
                  paddingAngle={8}
                  dataKey="value"
                >
                  <Cell fill="#10b981" />
                  <Cell fill="#f59e0b" />
                </Pie>
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Legend iconType="circle" verticalAlign="bottom" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Filters & Tasks Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-bottom border-slate-100 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4 flex-wrap">
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <select 
                className="pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 outline-none transition-all appearance-none cursor-pointer min-w-[140px]"
                value={filters.categoryId} onChange={(e) => setFilters({ ...filters, categoryId: e.target.value })}
              >
                <option value="">Categories</option>
                {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </div>
            
            <select 
              className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 outline-none transition-all appearance-none cursor-pointer min-w-[140px]"
              value={filters.assignedTo} onChange={(e) => setFilters({ ...filters, assignedTo: e.target.value })}
            >
              <option value="">Assignees</option>
              {users.map(u => <option key={u._id} value={u._id}>{u.name}</option>)}
            </select>

            <select 
              className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 outline-none transition-all appearance-none cursor-pointer min-w-[140px]"
              value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            >
              <option value="">Status</option>
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
            </select>

            <button onClick={applyFilters} className="px-4 py-2 bg-slate-900 text-white text-sm font-semibold rounded-xl hover:bg-slate-800 transition-colors">
              Filter
            </button>
            <button onClick={() => { setFilters({ categoryId: "", assignedTo: "", status: "" }); fetchData(); }} className="px-4 py-2 text-slate-500 text-sm font-semibold hover:text-slate-900 transition-colors">
              Reset
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50/50 text-slate-500 text-xs uppercase tracking-wider font-bold">
              <tr>
                <th className="px-6 py-4">Task Information</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Assigned To</th>
                <th className="px-6 py-4">Due Date</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {tasks.map((task) => (
                <tr key={task._id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-6 py-4">
                    <span className="text-sm font-semibold text-slate-900">{task.title}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-bold ring-1 ring-inset ring-slate-200">
                      {task.categoryId?.name}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold border border-primary/20">
                        {task.assignedTo?.name?.charAt(0)}
                      </div>
                      <span className="text-sm text-slate-600">{task.assignedTo?.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-500">
                    {new Date(task.dueDate).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4">
                    <span className={clsx(
                      "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold",
                      task.status === "completed" ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"
                    )}>
                      <span className={clsx("w-1.5 h-1.5 rounded-full", task.status === "completed" ? "bg-emerald-500" : "bg-amber-500")} />
                      {task.status.toUpperCase()}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => handleToggleHide(task._id)}
                        className="p-2 text-slate-400 hover:text-primary hover:bg-primary/5 rounded-lg transition-all"
                        title={task.isHidden ? "Unhide" : "Hide"}
                      >
                        {task.isHidden ? <Eye size={18} /> : <EyeOff size={18} />}
                      </button>
                      <button 
                        onClick={() => handleDeleteTask(task._id)}
                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {tasks.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                    <div className="flex flex-col items-center gap-2">
                      <Search size={40} className="text-slate-200" />
                      <p>No tasks matched your search</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {openCatModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setOpenCatModal(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-md relative z-10 border border-slate-200"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-slate-900">Add New Category</h3>
                <button onClick={() => setOpenCatModal(false)} className="text-slate-400 hover:text-slate-600 p-2 hover:bg-slate-50 rounded-xl">
                  <X size={20} />
                </button>
              </div>
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-sm font-semibold text-slate-600">Category Name</label>
                  <input 
                    autoFocus
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 outline-none"
                    placeholder="E.g. Marketing, Development"
                    value={catName} onChange={(e) => setCatName(e.target.value)}
                  />
                </div>
                <button onClick={handleCreateCategory} className="w-full py-3 bg-primary text-white font-bold rounded-2xl hover:bg-primary-dark transition-all">
                  Create Category
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {openTaskModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setOpenTaskModal(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-lg relative z-10 border border-slate-200"
            >
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Assign New Task</h3>
                  <p className="text-sm text-slate-500">Fill details to assign a task to your team</p>
                </div>
                <button onClick={() => setOpenTaskModal(false)} className="text-slate-400 hover:text-slate-600 p-2 hover:bg-slate-50 rounded-xl">
                  <X size={20} />
                </button>
              </div>
              
              <div className="space-y-5">
                <div className="space-y-1">
                  <label className="text-sm font-semibold text-slate-600">Task Title</label>
                  <input 
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 outline-none"
                    placeholder="Enter what needs to be done"
                    value={taskForm.title} onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-sm font-semibold text-slate-600">Category</label>
                    <select 
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 outline-none appearance-none cursor-pointer"
                      value={taskForm.categoryId} onChange={(e) => setTaskForm({ ...taskForm, categoryId: e.target.value })}
                    >
                      <option value="">Select Category</option>
                      {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-semibold text-slate-600">Due Date</label>
                    <input 
                      type="date"
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 outline-none"
                      value={taskForm.dueDate} onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-sm font-semibold text-slate-600">Assign To</label>
                  <select 
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 outline-none appearance-none cursor-pointer"
                    value={taskForm.assignedTo} onChange={(e) => setTaskForm({ ...taskForm, assignedTo: e.target.value })}
                  >
                    <option value="">Select User</option>
                    {users.map(u => <option key={u._id} value={u._id}>{u.name}</option>)}
                  </select>
                </div>

                <button onClick={handleCreateTask} className="w-full py-4 bg-primary text-white font-bold rounded-2xl hover:bg-primary-dark shadow-lg shadow-primary/20 transition-all mt-4">
                  Confirm Assignment
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

