import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { 
  Users, 
  LayoutDashboard, 
  Bell, 
  LogOut, 
  BarChart3, 
  CheckSquare, 
  Layers,
  ChevronLeft,
  ChevronRight,
  Menu as MenuIcon,
  X,
  CreditCard,
  History
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { io } from "socket.io-client";
import API from "../services/api";
import { getUser } from "../services/auth";
import clsx from "clsx";

export default function Layout({ children }) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  
  const location = useLocation();
  const navigate = useNavigate();
  const user = getUser() || {};
  const role = user?.role;

  // Socket Logic
  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await API.get("/activity");
        setNotifications(res.data);
      } catch (err) { console.error(err); }
    };

    fetchNotifications();
    const s = io("http://localhost:5000");

    if (user.tenantId) {
      s.emit("joinTenant", user.tenantId);
    }

    s.on("activity", (act) => {
      setNotifications((prev) => [act, ...prev]);
    });

    return () => s.disconnect();
  }, [user.tenantId]);

  const navLinks = [
    { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { name: "User Tasks", path: "/user/dashboard", icon: CheckSquare },
    { name: "User Management", path: "/users", icon: Users, hide: role !== 'admin' },
    { name: "Analytics", path: "/analytics", icon: BarChart3, hide: role !== 'admin' },
    { name: "Plans", path: "/plans", icon: Layers },
    { name: "Billing", path: "/billing", icon: CreditCard },
    { name: "Audit Logs", path: "/audit", icon: History, hide: role !== 'admin' },
  ].filter(link => !link.hide);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  const markAsRead = async (id) => {
    await API.patch(`/activity/${id}`);
    setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-white border-r border-slate-100 font-outfit">
      {/* Sidebar Header */}
      <div className="p-6 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-2xl flex items-center justify-center text-white shadow-lg shadow-primary/30">
            <CheckSquare size={24} />
          </div>
          <AnimatePresence>
            {!isCollapsed && (
              <motion.span 
                initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}
                className="text-xl font-bold text-slate-800"
              >
                TaskFlow <span className="text-primary italic">Pro</span>
              </motion.span>
            )}
          </AnimatePresence>
        </Link>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
        {navLinks.map((link) => (
          <Link
            key={link.path}
            to={link.path}
            className={clsx(
              "flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all group relative",
              location.pathname === link.path 
                ? "bg-primary text-white shadow-lg shadow-primary/30" 
                : "text-slate-500 hover:bg-slate-50 hover:text-primary"
            )}
          >
            <link.icon size={22} className={clsx(location.pathname === link.path ? "text-white" : "group-hover:scale-110 transition-transform")} />
            <AnimatePresence>
              {!isCollapsed && (
                <motion.span 
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="font-bold text-sm"
                >
                  {link.name}
                </motion.span>
              )}
            </AnimatePresence>
            {location.pathname === link.path && !isCollapsed && (
                <motion.div layoutId="activeNav" className="absolute left-0 w-1.5 h-6 bg-white rounded-r-full" />
            )}
          </Link>
        ))}
      </div>

      {/* Sidebar Footer */}
      <div className="p-4 mt-auto">
        <button 
          onClick={handleLogout}
          className="w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl text-red-500 font-bold hover:bg-red-50 transition-all group"
        >
          <LogOut size={22} className="group-hover:-translate-x-1 transition-transform" />
          {!isCollapsed && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50 font-outfit pt-[72px]">
        {/* Mobile Navbar Toggle */}
        <div className="fixed top-0 left-0 right-0 h-[72px] bg-white/70 backdrop-blur-xl border-b border-slate-100 z-50 flex items-center justify-between px-6 md:hidden">
            <Link to="/" className="flex items-center gap-2">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white">
                    <CheckSquare size={20} />
                </div>
                <span className="font-bold text-slate-900">TaskFlow</span>
            </Link>
            <button onClick={() => setIsMobileOpen(!isMobileOpen)} className="p-2 bg-slate-50 text-slate-600 rounded-xl">
                {isMobileOpen ? <X size={24} /> : <MenuIcon size={24} />}
            </button>
        </div>

      {/* Desktop Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: isCollapsed ? 100 : 280 }}
        className="hidden md:block fixed left-0 top-0 bottom-0 z-40"
      >
        <SidebarContent />
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -right-3 top-24 w-6 h-6 bg-white border border-slate-100 rounded-full flex items-center justify-center shadow-md hover:scale-110 transition-transform"
        >
          {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>
      </motion.aside>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {isMobileOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setIsMobileOpen(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 md:hidden"
            />
            <motion.aside 
              initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed left-0 top-0 bottom-0 w-[280px] z-50 md:hidden"
            >
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Notification Area (Global Header extension) */}
      <div className="fixed top-0 left-0 right-0 h-[72px] bg-white/70 backdrop-blur-xl border-b border-slate-100 z-[45] hidden md:flex items-center justify-end px-8">
        <div className="flex items-center gap-6">
            <div className="relative">
                <button 
                    onClick={() => setShowNotifications(!showNotifications)}
                    className="p-3 text-slate-400 hover:text-primary transition-all relative group"
                >
                    <Bell size={22} className="group-hover:rotate-12 transition-transform" />
                    {unreadCount > 0 && (
                        <span className="absolute top-2 right-2 w-5 h-5 bg-red-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full border-2 border-white animate-bounce-subtle">
                            {unreadCount}
                        </span>
                    )}
                </button>
                
                <AnimatePresence>
                    {showNotifications && (
                        <>
                            <div className="fixed inset-0 z-10" onClick={() => setShowNotifications(false)} />
                            <motion.div 
                                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                className="absolute right-0 mt-3 w-80 bg-white rounded-3xl shadow-2xl shadow-slate-200 border border-slate-100 py-4 z-20 max-h-[500px] overflow-y-auto"
                            >
                                <div className="px-6 py-2 border-b border-slate-50 mb-3 flex items-center justify-between">
                                    <h4 className="font-bold text-slate-900">Notifications</h4>
                                    <span className="text-xs font-bold text-primary px-2 py-0.5 bg-primary/10 rounded-lg">{unreadCount} New</span>
                                </div>
                                {notifications.length === 0 ? (
                                    <div className="p-10 text-center text-slate-400">
                                        <Bell size={32} className="mx-auto mb-2 opacity-20" />
                                        <p className="text-sm">No new updates</p>
                                    </div>
                                ) : (
                                    <div className="space-y-1">
                                        {notifications.map((notif) => (
                                            <button 
                                                key={notif._id}
                                                onClick={() => markAsRead(notif._id)}
                                                className={clsx(
                                                    "w-full px-6 py-4 text-left transition-colors flex gap-3",
                                                    notif.isRead ? "hover:bg-slate-50" : "bg-primary/5 hover:bg-primary/10 border-l-4 border-primary"
                                                )}
                                            >
                                                <div className="p-2 bg-white rounded-xl shadow-sm h-fit">
                                                    <Layers size={16} className="text-primary" />
                                                </div>
                                                <div>
                                                    <p className={clsx("text-sm leading-snug", notif.isRead ? "text-slate-600" : "text-slate-900 font-bold")}>
                                                        {notif.action}
                                                    </p>
                                                    <p className="text-[10px] text-slate-400 mt-1 font-medium italic">
                                                        {new Date(notif.createdAt).toLocaleTimeString()}
                                                    </p>
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </motion.div>
                        </>
                    )}
                </AnimatePresence>
            </div>

            <div className="flex items-center gap-4 bg-slate-50 p-1.5 pr-4 rounded-2xl border border-slate-100">
                <div className="w-9 h-9 bg-primary/10 text-primary rounded-xl flex items-center justify-center font-bold">
                    {user.name?.charAt(0)}
                </div>
                <div>
                    <h4 className="text-sm font-bold text-slate-800 leading-tight">{user.name}</h4>
                    <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">{role}</span>
                </div>
            </div>
        </div>
      </div>

      {/* Main Content Area */}
      <motion.main
        initial={false}
        animate={{ paddingLeft: isCollapsed ? 124 : 304 }}
        className="flex-1 transition-all duration-300 w-full min-h-full md:pr-8 md:pb-8"
      >
        <div className="max-w-[1400px] mx-auto">
            {children}
        </div>
      </motion.main>
    </div>
  );
}