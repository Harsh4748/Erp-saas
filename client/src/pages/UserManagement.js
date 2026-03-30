import React, { useEffect, useState } from "react";
import { 
  Users as UsersIcon, 
  Search, 
  Plus, 
  Trash2, 
  Shield, 
  Mail, 
  User, 
  Loader2, 
  Filter,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  Database,
  X
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import API from "../services/api";
import Layout from "../components/Layout";
import clsx from "clsx";

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const usersPerPage = 5;

  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", password: "", role: "employee" });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await API.get("/users");
      setUsers(res.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this user?")) {
      await API.delete(`/users/${id}`);
      fetchUsers();
    }
  };

  const handleRoleChange = async (id, newRole) => {
    try {
      await API.patch(`/users/${id}`, { role: newRole });
      fetchUsers();
    } catch (err) { alert("Failed to update role"); }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      await API.post("/users", formData);
      setOpen(false);
      setFormData({ name: "", email: "", password: "", role: "employee" });
      fetchUsers();
    } catch (err) { alert(err.response?.data?.message || "Creation failed"); }
  };

  // Filters
  const filteredUsers = users.filter(u =>
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  );

  const totalPages = Math.ceil(filteredUsers.length / usersPerPage);
  const indexOfLast = page * usersPerPage;
  const indexOfFirst = indexOfLast - usersPerPage;
  const currentUsers = filteredUsers.slice(indexOfFirst, indexOfLast);

  return (
    <Layout>
      <div className="space-y-8 font-outfit">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
              <UsersIcon className="text-primary" size={32} />
              User Management
            </h1>
            <p className="text-slate-500 mt-1">Manage team members and their permission levels</p>
          </div>
          <button 
            onClick={() => setOpen(true)}
            className="px-6 py-3 bg-primary text-white font-bold rounded-2xl hover:bg-primary-dark shadow-lg shadow-primary/20 transition-all flex items-center justify-center gap-2"
          >
            <Plus size={20} />
            Create User
          </button>
        </div>

        {/* Filters & Content */}
        <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
          <div className="p-8 border-b border-slate-50 bg-slate-50/30 flex flex-wrap items-center justify-between gap-6">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
              <input 
                type="text"
                placeholder="Search by name or email..."
                className="w-full pl-12 pr-4 py-3.5 bg-white border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all shadow-sm outline-none"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="flex items-center gap-3">
              <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">{filteredUsers.length} MEMBERS</span>
              <div className="w-10 h-10 bg-slate-100 text-slate-400 rounded-xl flex items-center justify-center">
                <Database size={20} />
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50/50 text-slate-400 text-[11px] font-black uppercase tracking-[0.2em]">
                  <th className="px-8 py-5">Full Name & Identification</th>
                  <th className="px-8 py-5 text-center">Assigned Role</th>
                  <th className="px-8 py-5">Status</th>
                  <th className="px-8 py-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {loading ? (
                  <tr>
                    <td colSpan={4} className="py-20 text-center">
                      <Loader2 className="animate-spin mx-auto text-primary" size={40} />
                    </td>
                  </tr>
                ) : currentUsers.map((user) => (
                  <tr key={user._id} className="hover:bg-slate-50/40 transition-colors group">
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-[1rem] bg-gradient-to-br from-primary/10 to-secondary/10 text-primary flex items-center justify-center font-bold text-lg border border-primary/10">
                          {user.name?.charAt(0)}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900">{user.name}</p>
                          <p className="text-sm text-slate-500 flex items-center gap-1.5"><Mail size={12} />{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex justify-center">
                        <select 
                          value={user.role}
                          onChange={(e) => handleRoleChange(user._id, e.target.value)}
                          className="px-4 py-2 bg-slate-100 border-none rounded-xl text-sm font-bold text-slate-700 focus:ring-2 focus:ring-primary/20 cursor-pointer hover:bg-slate-200 transition-colors appearance-none text-center min-w-[120px]"
                        >
                          <option value="admin">Admin</option>
                          <option value="employee">Employee</option>
                          <option value="viewer">Viewer</option>
                        </select>
                      </div>
                    </td>
                    <td className="px-8 py-6 text-sm">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full font-bold text-[10px] ring-1 ring-emerald-200 uppercase">
                        Active
                      </span>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <button 
                        onClick={() => handleDelete(user._id)}
                        className="p-3 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-2xl transition-all"
                      >
                        <Trash2 size={20} />
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredUsers.length === 0 && !loading && (
                    <tr>
                         <td colSpan={4} className="py-20 text-center">
                            <div className="max-w-xs mx-auto text-slate-400">
                                <Search size={48} className="mx-auto mb-4 opacity-10" />
                                <p className="font-bold text-slate-900">No users found</p>
                                <p className="text-sm mt-1">Try searching for a different name or email</p>
                            </div>
                        </td>
                    </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="px-8 py-6 border-t border-slate-50 flex items-center justify-between bg-slate-50/20">
              <p className="text-sm font-medium text-slate-500">
                Found <span className="text-slate-900 font-bold">{filteredUsers.length}</span> members
              </p>
              <div className="flex items-center gap-2">
                <button 
                  disabled={page === 1}
                  onClick={() => setPage(p => p - 1)}
                  className="p-2 bg-white border border-slate-200 rounded-xl disabled:opacity-30 hover:bg-slate-50 transition-colors"
                >
                  <ChevronLeft size={20} />
                </button>
                <div className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-600">
                  {page} / {totalPages}
                </div>
                <button 
                  disabled={page === totalPages}
                  onClick={() => setPage(p => p + 1)}
                  className="p-2 bg-white border border-slate-200 rounded-xl disabled:opacity-30 hover:bg-slate-50 transition-colors"
                >
                  <ChevronRight size={20} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Create Dialog */}
      <AnimatePresence>
        {open && (
             <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                <motion.div 
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    onClick={() => setOpen(false)}
                    className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
                />
                <motion.div 
                    initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
                    className="bg-white rounded-[2.5rem] shadow-2xl p-10 w-full max-w-lg relative z-10 border border-slate-200"
                >
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h3 className="text-2xl font-bold text-slate-900">Create New Member</h3>
                            <p className="text-slate-500 text-sm mt-1">Onboard a new member to the organization</p>
                        </div>
                        <button onClick={() => setOpen(false)} className="text-slate-400 hover:text-slate-900 p-2 hover:bg-slate-50 rounded-2xl transition-all">
                            <X size={24} />
                        </button>
                    </div>

                    <form onSubmit={handleCreateUser} className="space-y-5">
                        <div className="space-y-1">
                            <label className="text-sm font-bold text-slate-600 px-1">Full Name</label>
                            <div className="relative">
                                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <input 
                                    required
                                    className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none"
                                    placeholder="Enter member's name"
                                    value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="text-sm font-bold text-slate-600 px-1">Email Address</label>
                            <div className="relative">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <input 
                                    required type="email"
                                    className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none"
                                    placeholder="member@company.com"
                                    value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="text-sm font-bold text-slate-600 px-1">Security Key (Password)</label>
                            <div className="relative">
                                <Shield className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <input 
                                    required type="password"
                                    className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none"
                                    placeholder="••••••••"
                                    value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="text-sm font-bold text-slate-600 px-1">Initial Role</label>
                            <select 
                                className="w-full px-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none appearance-none font-bold"
                                value={formData.role} onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                            >
                                <option value="admin">Administrator</option>
                                <option value="employee">Regular Employee</option>
                                <option value="viewer">Viewer Mode</option>
                            </select>
                        </div>

                        <button type="submit" className="w-full py-4 bg-primary text-white font-black rounded-2xl hover:bg-primary-dark shadow-xl shadow-primary/30 transition-all mt-4 tracking-widest uppercase text-sm">
                            Create Member Account
                        </button>
                    </form>
                </motion.div>
             </div>
        )}
      </AnimatePresence>
    </Layout>
  );
}