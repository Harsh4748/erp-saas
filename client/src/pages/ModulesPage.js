import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";
import { getUser } from "../services/auth";
import {
  Boxes,
  Plus,
  Search,
  Trash2,
  ExternalLink,
  Share2,
  Layers,
  GitBranch
} from "lucide-react";

export default function ModulesPage() {
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const user = getUser() || {};
  const isAdmin = user.role === "admin";

  const fetchModules = async () => {
    setLoading(true);
    try {
      const res = await API.get("/modules");
      setModules(Array.isArray(res.data) ? res.data : []);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load modules");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchModules();
  }, []);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete module "${name}"?`)) return;
    try {
      await API.delete(`/modules/${id}`);
      setModules((prev) => prev.filter((m) => m._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete module");
    }
  };

  const handleExportTemplate = async (id, name) => {
    try {
      await API.post(`/templates/export/${id}`, {
        name: `${name} Template`,
        category: "Custom"
      });
      alert("Exported to Templates Marketplace!");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to export template");
    }
  };

  const filtered = modules.filter((m) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      (m.name || "").toLowerCase().includes(q) ||
      (m.description || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-8 font-outfit">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-primary/10 text-primary rounded-2xl flex items-center justify-center">
            <Boxes size={28} />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Modules</h1>
            <p className="text-slate-500 text-sm font-medium">
              Custom ERP modules for your organization ({modules.length})
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/templates"
            className="inline-flex items-center gap-2 px-5 py-3 bg-white border border-slate-200 text-slate-700 font-bold text-sm rounded-2xl hover:bg-slate-50 transition-all"
          >
            <Layers size={16} /> Browse Templates
          </Link>
          {isAdmin && (
            <button
              onClick={() => navigate("/modules/new")}
              className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-white font-bold text-sm rounded-2xl hover:bg-primary-dark shadow-lg shadow-primary/20 transition-all"
            >
              <Plus size={18} /> Create Module
            </button>
          )}
        </div>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search modules..."
          className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
      </div>

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-100 text-rose-600 rounded-2xl text-sm font-bold">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-[32px] border border-slate-100 p-16 text-center shadow-premium">
          <Boxes size={40} className="mx-auto mb-3 text-slate-300" />
          <h3 className="text-xl font-bold text-slate-800 mb-1">No modules yet</h3>
          <p className="text-slate-500 text-sm mb-6">
            Create a custom ERP module or install one from the Templates Marketplace.
          </p>
          <div className="flex items-center justify-center gap-3">
            {isAdmin && (
              <button
                onClick={() => navigate("/modules/new")}
                className="px-6 py-3 bg-primary text-white font-bold text-sm rounded-xl"
              >
                Create First Module
              </button>
            )}
            <Link
              to="/templates"
              className="px-6 py-3 bg-slate-100 text-slate-700 font-bold text-sm rounded-xl"
            >
              Explore Templates
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((mod) => (
            <div
              key={mod._id}
              className="bg-white rounded-[28px] border border-slate-100 p-6 shadow-premium hover:border-primary/30 transition-all flex flex-col justify-between gap-5"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center text-2xl">
                    {mod.icon || "📦"}
                  </div>
                  {mod.workflowEnabled && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-indigo-50 text-indigo-600 rounded-full text-[11px] font-bold">
                      <GitBranch size={12} /> Workflow
                    </span>
                  )}
                </div>
                <h3 className="text-lg font-bold text-slate-900">{mod.name}</h3>
                <p className="text-sm text-slate-500 mt-1 line-clamp-2">
                  {mod.description || "Custom dynamic ERP module"}
                </p>
                <div className="mt-4 flex items-center gap-3 text-xs font-bold text-slate-400">
                  <span>{mod.fields?.length || 0} fields</span>
                  {mod.workflowEnabled && (
                    <span>· {mod.workflowStages?.length || 0} stages</span>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-4 border-t border-slate-50">
                <Link
                  to={`/modules/${mod._id}`}
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline"
                >
                  Open Records <ExternalLink size={14} />
                </Link>
                {isAdmin && (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleExportTemplate(mod._id, mod.name)}
                      title="Export as template"
                      className="p-2 text-slate-400 hover:text-primary hover:bg-primary/5 rounded-lg transition-all"
                    >
                      <Share2 size={16} />
                    </button>
                    <button
                      onClick={() => handleDelete(mod._id, mod.name)}
                      title="Delete module"
                      className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
