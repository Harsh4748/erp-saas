import React, { useEffect, useState } from "react";
import { 
  Users, 
  Search, 
  Plus, 
  Trash2, 
  Database,
  X,
  Edit2
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import clsx from "clsx";
import API from "../services/api";

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [openModal, setOpenModal] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", role: "user", password: "" });
  const [editingId, setEditingId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  const fetchUsers = async () => {
    try {
      const res = await API.get("/users");
      setUsers(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        const { name, email, role } = formData;
        await API.patch(`/users/${editingId}`, { name, email, role });
      } else {
        await API.post("/users", formData);
      }
      setOpenModal(false);
      setEditingId(null);
      setFormData({ name: "", email: "", role: "user", password: "" });
      fetchUsers();
    } catch (err) {
      alert(err.response?.data?.message || "Error saving user");
    }
  };

  const deleteUser = async (id) => {
    if (window.confirm("Are you sure?")) {
      await API.delete(`/users/${id}`);
      fetchUsers();
    }
  };

  return (
    <div className="font-outfit">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div className="flex items-center gap-5">
           <div className="w-14 h-14 bg-primary/10 text-primary rounded-2xl flex items-center justify-center shadow-lg shadow-primary/5">
              <Users size={30} />
           </div>
           <div>
              <h1 className="text-4xl font-bold text-slate-900 tracking-tight">User Management</h1>
              <p className="text-slate-500 font-medium mt-1">Manage team members and their permission levels</p>
           </div>
        </div>
        <button 
          onClick={() => { setEditingId(null); setFormData({ name: "", email: "", role: "user", password: "" }); setOpenModal(true); }}
          className="flex items-center gap-2 px-8 py-4 bg-primary text-white font-bold rounded-2xl hover:bg-primary-dark transition-all shadow-lg shadow-primary/20 active:scale-95"
        >
          <Plus size={20} />
          Create User
        </button>
      </div>

      <div className="bg-white rounded-[40px] border border-slate-100 shadow-premium overflow-hidden">
        <div className="p-8 border-b border-slate-50 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="relative w-full md:w-96">
                <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                <input 
                    type="text" 
                    placeholder="Search by name or email..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-14 pr-6 py-4 bg-slate-50/50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
                />
            </div>
            <div className="flex items-center gap-3 text-slate-400 font-bold text-sm uppercase tracking-widest">
                <span className="text-slate-900">{users.length} Members</span>
                <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center">
                    <Database size={18} />
                </div>
            </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50/30 text-slate-400 text-xs uppercase tracking-widest font-black">
              <tr>
                <th className="px-8 py-6">Full Name & Identification</th>
                <th className="px-8 py-6 text-center">Assigned Role</th>
                <th className="px-8 py-6 text-center">Status</th>
                <th className="px-8 py-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {users.filter((u) => {
                if (!searchQuery.trim()) return true;
                const q = searchQuery.toLowerCase();
                return (
                  (u.name || "").toLowerCase().includes(q) ||
                  (u.email || "").toLowerCase().includes(q)
                );
              }).map((u) => (
                <tr key={u._id} className="hover:bg-slate-50/30 transition-colors group">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-slate-100 to-slate-200 text-slate-600 rounded-xl flex items-center justify-center font-bold shadow-sm">
                        {u.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-slate-900 font-bold">{u.name}</p>
                        <p className="text-slate-400 text-sm font-medium">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6 text-center">
                    <div className={clsx(
                        "inline-flex items-center px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider ring-1 ring-inset",
                        u.role === 'admin' ? "bg-indigo-50 text-indigo-600 ring-indigo-200" : "bg-slate-50 text-slate-600 ring-slate-200"
                    )}>
                        {u.role}
                    </div>
                  </td>
                  <td className="px-8 py-6 text-center">
                    <span className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-600 rounded-xl text-xs font-black uppercase tracking-wider">
                        <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                        Active
                    </span>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all transform translate-x-4 group-hover:translate-x-0">
                      <button 
                        onClick={() => { setEditingId(u._id); setFormData({ name: u.name, email: u.email, role: u.role, password: "" }); setOpenModal(true); }}
                        className="p-3 text-slate-400 hover:text-primary hover:bg-primary/5 rounded-xl transition-all"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button 
                        onClick={() => deleteUser(u._id)}
                        className="p-3 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-8 py-20 text-center">
                        <div className="max-w-xs mx-auto">
                            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
                                <Search size={40} className="text-slate-200" />
                            </div>
                            <h3 className="text-xl font-bold text-slate-900 mb-2">No users found</h3>
                            <p className="text-slate-400 font-medium">Start by adding your first team member to the organization.</p>
                        </div>
                    </td>
                  </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {openModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setOpenModal(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-md"
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="bg-white rounded-[40px] shadow-2xl p-10 w-full max-w-lg relative z-10 border border-slate-100"
            >
              <div className="flex items-center justify-between mb-10">
                <div>
                    <h2 className="text-3xl font-bold text-slate-900">{editingId ? "Update User" : "Add Team Member"}</h2>
                    <p className="text-slate-500 font-medium mt-1">Configure profile and access levels</p>
                </div>
                <button onClick={() => setOpenModal(false)} className="p-3 text-slate-400 hover:text-slate-900 hover:bg-slate-50 rounded-2xl transition-all">
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 ml-1">Display Name</label>
                  <input 
                    className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
                    placeholder="e.g. John Doe"
                    value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 ml-1">Work Email</label>
                  <input 
                    type="email"
                    className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
                    placeholder="john@company.com"
                    value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                  />
                </div>
                {!editingId && (
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 ml-1">Access Password</label>
                    <input 
                      type="password"
                      className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
                      placeholder="••••••••"
                      value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      required
                    />
                  </div>
                )}
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 ml-1">Organization Role</label>
                  <select 
                    className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-bold appearance-none"
                    value={formData.role} onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  >
                    <option value="user">Standard User</option>
                    <option value="employee">Employee</option>
                    <option value="admin">Administrator</option>
                  </select>
                </div>
                <button type="submit" className="w-full py-5 bg-slate-900 text-white font-bold rounded-2xl hover:bg-black transition-all shadow-xl mt-4">
                  {editingId ? "Apply Changes" : "Create Account"}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
