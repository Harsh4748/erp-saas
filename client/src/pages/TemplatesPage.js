import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import {
  LayoutTemplate,
  Search,
  Download,
  Trash2,
  GitBranch,
  Layers
} from "lucide-react";
import clsx from "clsx";

export default function TemplatesPage() {
  const [templates, setTemplates] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [installingId, setInstallingId] = useState(null);
  const navigate = useNavigate();

  const fetchTemplates = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedCategory) params.append("category", selectedCategory);
      if (search.trim()) params.append("search", search.trim());
      const [tplRes, catRes] = await Promise.all([
        API.get(`/templates?${params}`),
        API.get("/templates/categories")
      ]);
      setTemplates(tplRes.data?.templates || (Array.isArray(tplRes.data) ? tplRes.data : []));
      setCategories(Array.isArray(catRes.data) ? catRes.data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTemplates();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCategory]);

  const handleInstall = async (template) => {
    setInstallingId(template._id);
    try {
      const res = await API.post(`/templates/${template._id}/install`, {
        name: template.name
      });
      const newModuleId = res.data?.module?._id || res.data?._id;
      if (newModuleId) {
        navigate(`/modules/${newModuleId}`);
      } else {
        navigate("/modules");
      }
    } catch (err) {
      alert(err.response?.data?.message || "Failed to install template");
    } finally {
      setInstallingId(null);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete template "${name}"?`)) return;
    try {
      await API.delete(`/templates/${id}`);
      setTemplates((prev) => prev.filter((t) => t._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete template");
    }
  };

  return (
    <div className="space-y-8 font-outfit">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-primary/10 text-primary rounded-2xl flex items-center justify-center">
            <LayoutTemplate size={28} />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Templates Marketplace</h1>
            <p className="text-slate-500 text-sm font-medium">
              Install ready-made ERP modules in one click or reuse your exported templates
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedCategory("")}
            className={clsx(
              "px-4 py-2 rounded-xl text-xs font-bold transition-all",
              selectedCategory === ""
                ? "bg-primary text-white"
                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
            )}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={clsx(
                "px-4 py-2 rounded-xl text-xs font-bold transition-all",
                selectedCategory === cat
                  ? "bg-primary text-white"
                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
              )}
            >
              {cat}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchTemplates();
          }}
          className="relative w-full md:w-80"
        >
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search templates..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </form>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : templates.length === 0 ? (
        <div className="bg-white rounded-[32px] border border-slate-100 p-16 text-center shadow-premium">
          <Layers size={40} className="mx-auto mb-3 text-slate-300" />
          <h3 className="text-xl font-bold text-slate-800 mb-1">No templates available yet</h3>
          <p className="text-slate-500 text-sm">
            Export any existing module from the Modules page to create your first reusable template.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {templates.map((tpl) => (
            <div
              key={tpl._id}
              className="bg-white rounded-[28px] border border-slate-100 p-6 shadow-premium flex flex-col justify-between gap-5"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center text-2xl">
                    {tpl.icon || "📦"}
                  </div>
                  <div className="flex items-center gap-2">
                    {tpl.category && (
                      <span className="px-2.5 py-1 bg-slate-100 text-slate-600 rounded-full text-[11px] font-bold">
                        {tpl.category}
                      </span>
                    )}
                    {tpl.workflowEnabled && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-indigo-50 text-indigo-600 rounded-full text-[11px] font-bold">
                        <GitBranch size={11} /> Flow
                      </span>
                    )}
                  </div>
                </div>
                <h3 className="text-lg font-bold text-slate-900">{tpl.name}</h3>
                <p className="text-sm text-slate-500 mt-1 line-clamp-2">
                  {tpl.description || "Reusable ERP module template"}
                </p>
                <p className="text-xs font-bold text-slate-400 mt-3">
                  {tpl.fields?.length || 0} fields · {tpl.downloads || 0} installs
                </p>
              </div>

              <div className="flex items-center gap-2 pt-4 border-t border-slate-50">
                <button
                  disabled={installingId === tpl._id}
                  onClick={() => handleInstall(tpl)}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-primary text-white text-sm font-bold rounded-xl hover:bg-primary-dark disabled:opacity-60 transition-all"
                >
                  <Download size={15} />
                  {installingId === tpl._id ? "Installing..." : "Install"}
                </button>
                <button
                  onClick={() => handleDelete(tpl._id, tpl.name)}
                  title="Delete template"
                  className="p-2.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
