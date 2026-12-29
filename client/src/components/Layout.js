import React, { useState, useEffect, useContext } from "react";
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
  History,
  Boxes,
  FileBarChart,
  LayoutTemplate,
  Activity as ActivityIcon,
  Shield,
  Settings,
  Sun,
  Moon
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { io } from "socket.io-client";
import API from "../services/api";
import { getUser } from "../services/auth";
import { ColorModeContext } from "../App";
import clsx from "clsx";

export default function Layout({ children }) {
  const [isCollapsed, setIsCollapsed] = useState(
    localStorage.getItem("sidebarCollapsed") === "true"
  );

  useEffect(() => {
    localStorage.setItem("sidebarCollapsed", isCollapsed);
  }, [isCollapsed]);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  
  const location = useLocation();
  const navigate = useNavigate();
  const colorMode = useContext(ColorModeContext);
  const user = getUser() || {};
  const role = user?.role;
  const isAuthenticated = !!user.id;
  const [isDark, setIsDark] = useState(localStorage.getItem("theme") === "dark");

  const [activeToast, setActiveToast] = useState(null);

  const handleToggleTheme = () => {
    if (colorMode?.toggleColorMode) {
      colorMode.toggleColorMode();
      setIsDark((prev) => !prev);
    }
  };

  // Socket Logic
  useEffect(() => {
    if (!isAuthenticated) return;

    const fetchNotifications = async () => {
      try {
        const res = await API.get("/activity");
        setNotifications(res.data);
      } catch (err) { console.error(err); }
    };

    fetchNotifications();
    const rawApiUrl = process.env.REACT_APP_API_URL || "http://localhost:5000";
    const socketUrl = rawApiUrl.replace(/\/api\/?$/, "");
    const s = io(socketUrl, { withCredentials: true });

    if (user.tenantId) {
      s.emit("joinTenant", user.tenantId);
    }

    s.on("activity", (act) => {
      setNotifications((prev) => [act, ...prev]);
      setActiveToast(act);
      setTimeout(() => setActiveToast(null), 5000);
    });

    return () => s.disconnect();
  }, [user.tenantId, isAuthenticated]);

  const navLinks = [
    { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { name: "User Tasks", path: "/user/dashboard", icon: CheckSquare },
    { name: "Modules", path: "/modules", icon: Boxes },
    { name: "Templates", path: "/templates", icon: LayoutTemplate },
    { name: "Reports", path: "/reports", icon: FileBarChart, hide: role !== "admin" },
    { name: "User Management", path: "/users", icon: Users, hide: role !== "admin" },
    { name: "Analytics", path: "/analytics", icon: BarChart3, hide: role !== "admin" },
    { name: "Activity", path: "/activity", icon: ActivityIcon },
    { name: "Plans", path: "/plans", icon: Layers },
    { name: "Billing", path: "/billing", icon: CreditCard },
    { name: "Audit Logs", path: "/audit", icon: History, hide: role !== "admin" },
    { name: "Super Admin", path: "/superadmin", icon: Shield, hide: role !== "superadmin" },
    { name: "Settings", path: "/settings", icon: Settings },
  ].filter(link => !link.hide);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  const markAsRead = async (id) => {
    try {
      await API.patch(`/activity/${id}`);
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
    } catch (err) {
      console.error(err);
    }
  };

  const markAllAsRead = async () => {
    try {
      await API.patch("/activity/read-all");
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch (err) {
      console.error(err);
    }
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-white border-r border-slate-100 font-outfit overflow-hidden">
      {/* Sidebar Header */}
      <div className="p-6 mb-8 shrink-0">
        <Link to="/" className="flex items-center gap-4 group">
          <div className="w-12 h-12 shrink-0 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-500/30">
            <Layers size={26} />
          </div>
          <span className={clsx(
              "text-xl font-black text-slate-800 whitespace-nowrap transition-all duration-300",
              isCollapsed ? "opacity-0 w-0 translate-x-10" : "opacity-100 w-auto"
          )}>
            ERP <span className="text-primary italic">SaaS</span>
          </span>
        </Link>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 px-4 space-y-3 overflow-y-auto overflow-x-hidden custom-scrollbar">
        {navLinks.map((link) => (
          <Link
            key={link.path}
            to={link.path}
            className={clsx(
              "flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all group relative overflow-hidden",
              location.pathname === link.path 
                ? "bg-primary text-white shadow-lg shadow-primary/30" 
                : "text-slate-500 hover:bg-slate-50 hover:text-primary"
            )}
          >
            <div className="shrink-0 w-6 flex items-center justify-center">
                <link.icon size={22} className={clsx(location.pathname === link.path ? "text-white" : "group-hover:scale-110 transition-transform")} />
            </div>
            <span className={clsx(
                "font-bold text-sm whitespace-nowrap transition-all duration-300",
                isCollapsed ? "opacity-0 w-0 translate-x-10" : "opacity-100 w-auto"
            )}>
                {link.name}
            </span>
          </Link>
        ))}
      </div>

      {/* Sidebar Footer */}
      <div className="p-4 mt-auto border-t border-slate-50 shrink-0">
        <button 
          onClick={handleLogout}
          className="w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl text-red-500 font-bold hover:bg-red-50 transition-all group overflow-hidden"
        >
          <div className="shrink-0 w-6 flex items-center justify-center">
            <LogOut size={22} className="group-hover:-translate-x-1 transition-transform" />
          </div>
          <span className={clsx(
                "whitespace-nowrap transition-all duration-300",
                isCollapsed ? "opacity-0 w-0 translate-x-10" : "opacity-100 w-auto"
          )}>Logout</span>
        </button>
      </div>
    </div>
  );

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#f8fafc] font-outfit">
        {/* Public Header */}
        <header className="sticky top-0 h-[72px] bg-white/70 backdrop-blur-xl border-b border-slate-100 z-50 flex items-center justify-between px-8">
            <Link to="/" className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary rounded-2xl flex items-center justify-center text-white shadow-lg shadow-primary/20">
                    <Layers size={22} />
                </div>
                <span className="text-xl font-bold text-slate-900">ERP <span className="text-primary italic">SaaS</span></span>
            </Link>
            
            <div className="flex items-center gap-4">
                <Link to="/" className="text-sm font-bold text-slate-500 hover:text-primary transition-colors">
                    Back to Home
                </Link>
                <Link to="/login" className="btn-primary py-2 px-6 text-sm rounded-xl">
                    Login
                </Link>
            </div>
        </header>

        <main className="p-6 md:p-12">
          <div className="max-w-[1400px] mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700">
            {children}
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#f8fafc] font-outfit overflow-x-hidden">
        {/* Mobile Navbar Toggle */}
        <div className="fixed top-0 left-0 right-0 h-[72px] bg-white/70 backdrop-blur-xl border-b border-slate-100 z-50 flex items-center justify-between px-6 md:hidden">
            <Link to="/" className="flex items-center gap-2">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white">
                    <Layers size={20} />
                </div>
                <span className="font-bold text-slate-900">ERP SaaS</span>
            </Link>
            <button onClick={() => setIsMobileOpen(!isMobileOpen)} className="p-2 bg-slate-50 text-slate-600 rounded-xl">
                {isMobileOpen ? <X size={24} /> : <MenuIcon size={24} />}
            </button>
        </div>

      {/* Desktop Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: isCollapsed ? 96 : 280 }}
        className="hidden md:block fixed left-0 top-0 bottom-0 z-40 bg-white"
      >
        <SidebarContent />
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -right-4 top-24 w-8 h-8 bg-white border border-slate-100 rounded-full flex items-center justify-center shadow-premium hover:scale-110 transition-transform z-50 text-slate-400 hover:text-primary"
        >
          {isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </motion.aside>

      {/* Main Container */}
      <div 
        className={clsx(
          "flex-1 flex flex-col min-h-screen transition-all duration-300",
          !isMobileOpen && (isCollapsed ? "md:pl-[96px]" : "md:pl-[280px]")
        )}
      >
        {/* Top Header */}
        <header className="sticky top-0 h-[72px] bg-white/70 backdrop-blur-xl border-b border-slate-100 z-30 flex items-center justify-end px-8 shrink-0">
          <div className="flex items-center gap-6">
              <button
                  onClick={handleToggleTheme}
                  title="Toggle Theme"
                  className="p-3 text-slate-400 hover:text-primary transition-all rounded-xl hover:bg-slate-50"
              >
                  {isDark ? <Sun size={20} /> : <Moon size={20} />}
              </button>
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
                                  className="absolute right-0 mt-3 w-80 bg-white rounded-3xl shadow-2xl shadow-slate-200 border border-slate-100 py-4 z-20 max-h-[500px] overflow-y-auto custom-scrollbar"
                              >
                                  <div className="px-6 py-2 border-b border-slate-50 mb-3 flex items-center justify-between gap-2">
                                      <h4 className="font-bold text-slate-900">Notifications</h4>
                                      <div className="flex items-center gap-2">
                                          {unreadCount > 0 && (
                                              <button onClick={markAllAsRead} className="text-[11px] font-bold text-slate-500 hover:text-primary">
                                                  Mark all
                                              </button>
                                          )}
                                          <span className="text-xs font-bold text-primary px-2 py-0.5 bg-primary/10 rounded-lg">{unreadCount} New</span>
                                      </div>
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
                  <div className="hidden sm:block">
                      <h4 className="text-sm font-bold text-slate-800 leading-tight">{user.name}</h4>
                      <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">{role}</span>
                  </div>
              </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 p-6 md:p-8">
          <div className="max-w-[1400px] mx-auto">
              {children}
          </div>
        </main>
      </div>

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
              className="fixed left-0 top-0 bottom-0 w-[280px] z-50 md:hidden bg-white"
            >
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Toast Notification */}
      <AnimatePresence>
        {activeToast && (
          <motion.div
            initial={{ opacity: 0, x: 50, scale: 0.8 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="fixed bottom-6 right-6 bg-white p-4 rounded-2xl shadow-premium border border-slate-50 z-[100] flex items-center gap-3 min-w-[320px]"
          >
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary shrink-0">
              <Bell size={24} />
            </div>
            <div className="flex-1">
              <h4 className="font-bold text-slate-900 text-sm">{activeToast.action}</h4>
              <p className="text-xs text-slate-500 mt-0.5">{activeToast.message || "New activity logged"}</p>
            </div>
            <button onClick={() => setActiveToast(null)} className="text-slate-400 hover:text-slate-600 p-1">
              <X size={18} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}