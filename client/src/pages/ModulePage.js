import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../services/api";
import Layout from "../components/Layout";
import { 
  Layers, 
  Search, 
  Plus, 
  Trash2, 
  Edit2
} from "lucide-react";
import clsx from "clsx";



export default function ModulePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [module, setModule] = useState(null);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState("list"); // list, create, edit, detail
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [filters, setFilters] = useState({ status: "", priority: "", search: "" });
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, pages: 0 });
  const [stats, setStats] = useState({ total: 0, byStatus: {}, byPriority: {} });
  const [selectedIds, setSelectedIds] = useState([]);
  const [commentText, setCommentText] = useState("");

  // Form state
  const [formData, setFormData] = useState({});
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const fetchModule = React.useCallback(async () => {
    try {
      const response = await API.get(`/modules/${id}`);
      setModule(response.data);
    } catch (error) {
      console.error("Failed to fetch module:", error);
    }
  }, [id]);

  const fetchRecords = React.useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.append("page", pagination.page);
      params.append("limit", pagination.limit);
      if (filters.status) params.append("status", filters.status);
      if (filters.priority) params.append("priority", filters.priority);
      if (filters.search) params.append("search", filters.search);

      const response = await API.get(`/module-data/${id}?${params}`);
      setRecords(response.data.records);
      setPagination(prev => ({ ...prev, ...response.data.pagination }));
    } catch (error) {
      console.error("Failed to fetch records:", error);
    } finally {
      setLoading(false);
    }
  }, [id, pagination.page, pagination.limit, filters]);

  const fetchStats = React.useCallback(async () => {
    try {
      const response = await API.get(`/module-data/${id}/stats`);
      setStats(response.data || { total: 0, byStatus: {}, byPriority: {} });
    } catch (error) {
      console.error("Failed to fetch stats:", error);
    }
  }, [id]);

  useEffect(() => {
    fetchModule();
    fetchRecords();
    fetchStats();
  }, [fetchModule, fetchRecords, fetchStats]);

  const handleCreate = () => {
    setFormData({});
    setFormErrors({});
    setSelectedRecord(null);
    setView("create");
  };

  const handleEdit = async (recordId) => {
    try {
      const response = await API.get(`/module-data/${id}/${recordId}`);
      setSelectedRecord(response.data);
      setFormData(response.data.data || {});
      setView("edit");
    } catch (error) {
      console.error("Failed to fetch record:", error);
    }
  };

  const handleViewDetail = async (recordId) => {
    try {
      const response = await API.get(`/module-data/${id}/${recordId}`);
      setSelectedRecord(response.data);
      setView("detail");
    } catch (error) {
      console.error("Failed to fetch record:", error);
    }
  };

  const handleDelete = async (recordId) => {
    if (!window.confirm("Are you sure you want to delete this record?")) return;
    
    try {
      await API.delete(`/module-data/${id}/${recordId}`);
      fetchRecords();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to delete record");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate required fields
    const errors = {};
    module.fields.forEach(field => {
      if (field.required && !formData[field.key]) {
        errors[field.key] = `${field.label} is required`;
      }
    });

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setSubmitting(true);
    try {
      if (view === "create") {
        await API.post(`/module-data/${id}`, { data: formData });
      } else {
        await API.put(`/module-data/${id}/${selectedRecord._id}`, { data: formData });
      }
      setView("list");
      fetchRecords();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to save record");
    } finally {
      setSubmitting(false);
    }
  };

  const handleApprove = async (recordId, action) => {
    try {
      await API.post(`/module-data/${id}/${recordId}/approve`, { action });
      fetchRecords();
      fetchStats();
      setView("list");
    } catch (error) {
      alert(error.response?.data?.message || "Failed to update status");
    }
  };

  const toggleSelect = (recordId) => {
    setSelectedIds((prev) =>
      prev.includes(recordId) ? prev.filter((item) => item !== recordId) : [...prev, recordId]
    );
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm(`Delete ${selectedIds.length} selected records?`)) return;
    try {
      await API.post(`/module-data/${id}/bulk`, { ids: selectedIds, action: "delete" });
      setSelectedIds([]);
      fetchRecords();
      fetchStats();
    } catch (error) {
      alert(error.response?.data?.message || "Bulk delete failed");
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim() || !selectedRecord) return;
    try {
      const res = await API.post(`/module-data/${id}/${selectedRecord._id}/comments`, { message: commentText.trim() });
      setSelectedRecord(res.data);
      setCommentText("");
    } catch (error) {
      alert(error.response?.data?.message || "Failed to add comment");
    }
  };

  const renderField = (field, value, onChange, error) => {
    const commonProps = {
      id: field.key,
      value: value || "",
      onChange: (e) => onChange(field.key, e.target.value),
      placeholder: field.placeholder,
      className: `premium-input ${error ? "border-rose-500 ring-rose-500/20" : ""}`
    };

    switch (field.type) {
      case "textarea":
        return <textarea {...commonProps} rows={4} />;
      case "select":
        return (
          <select {...commonProps}>
            <option value="">Select {field.label}</option>
            {field.options?.map((opt, i) => (
              <option key={i} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        );
      case "multiselect":
        return (
          <select {...commonProps} multiple style={{ height: "100px" }}>
            {field.options?.map((opt, i) => (
              <option key={i} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        );
      case "checkbox":
        return (
          <input
            type="checkbox"
            checked={value || false}
            onChange={(e) => onChange(field.key, e.target.checked)}
          />
        );
      case "date":
        return <input type="date" {...commonProps} />;
      case "datetime":
        return <input type="datetime-local" {...commonProps} />;
      case "number":
      case "currency":
        return <input type="number" {...commonProps} />;
      case "email":
        return <input type="email" {...commonProps} />;
      case "phone":
        return <input type="tel" {...commonProps} />;
      case "url":
        return <input type="url" {...commonProps} />;
      default:
        return <input type="text" {...commonProps} />;
    }
  };

  // List View
  if (view === "list") {
    return (
      <Layout>
        <div className="space-y-8 animate-in fade-in duration-500">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <button 
                onClick={() => navigate(-1)} 
                className="flex items-center gap-2 text-slate-400 hover:text-primary transition-colors text-sm font-bold mb-2"
              >
                ← Back to Dashboard
              </button>
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-white rounded-3xl shadow-premium flex items-center justify-center text-4xl border border-slate-100 animate-float">
                  {module?.icon || "📦"}
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
                    {module?.name || "Loading..." }
                  </h1>
                  <p className="text-slate-500 font-medium">Manage and track your {module?.name?.toLowerCase() || "records"}</p>
                </div>
              </div>
            </div>
            
            <button
              onClick={handleCreate}
              className="btn-primary"
            >
              <Plus size={20} />
              Create New {module?.name?.slice(0, -1) || "Record"}
            </button>
          </div>

          {/* Stats Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total</p>
              <p className="text-2xl font-bold text-slate-900">{stats.total || 0}</p>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Draft</p>
              <p className="text-2xl font-bold text-slate-600">{stats.byStatus?.draft || 0}</p>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
              <p className="text-[11px] font-bold text-blue-400 uppercase tracking-wider">Submitted</p>
              <p className="text-2xl font-bold text-blue-600">{stats.byStatus?.submitted || 0}</p>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
              <p className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider">Approved</p>
              <p className="text-2xl font-bold text-emerald-600">{stats.byStatus?.approved || 0}</p>
            </div>
          </div>

          {selectedIds.length > 0 && (
            <div className="bg-rose-50 border border-rose-100 p-4 rounded-2xl flex items-center justify-between">
              <span className="text-sm font-bold text-rose-700">{selectedIds.length} record(s) selected</span>
              <div className="flex gap-2">
                <button onClick={() => setSelectedIds([])} className="px-4 py-1.5 bg-white text-slate-600 text-xs font-bold rounded-lg border border-slate-200">
                  Clear
                </button>
                <button onClick={handleBulkDelete} className="px-4 py-1.5 bg-rose-600 text-white text-xs font-bold rounded-lg hover:bg-rose-700">
                  Delete Selected
                </button>
              </div>
            </div>
          )}

          {/* Filters & Actions */}
          <div className="bg-white p-4 rounded-3xl shadow-premium border border-slate-50 flex flex-col md:flex-row gap-4 items-center">
            <div className="relative flex-1 w-full">
              <input
                type="text"
                placeholder="Search records..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                className="premium-input pl-10"
              />
              <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                <Search size={18} />
              </div>
            </div>
            
            <div className="flex gap-3 w-full md:w-auto">
              <select
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                className="premium-input w-full md:w-40"
              >
                <option value="">All Status</option>
                <option value="draft">Draft</option>
                <option value="submitted">Submitted</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
              
              <select
                value={filters.priority}
                onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
                className="premium-input w-full md:w-40"
              >
                <option value="">All Priority</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
          </div>

          {/* Records Table */}
          <div className="bg-white rounded-[32px] shadow-premium border border-slate-50 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full premium-table">
                <thead>
                  <tr>
                    <th className="w-10">
                      <input
                        type="checkbox"
                        checked={records.length > 0 && selectedIds.length === records.length}
                        onChange={(e) => setSelectedIds(e.target.checked ? records.map((r) => r._id) : [])}
                      />
                    </th>
                    <th className="w-20">ID</th>
                    {module?.fields?.slice(0, 3).map(field => (
                      <th key={field.key}>{field.label}</th>
                    ))}
                    <th>Status</th>
                    <th>Priority</th>
                    <th>Created</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan="10" className="text-center py-20 text-slate-400 font-bold">Loading records...</td></tr>
                  ) : records.length === 0 ? (
                    <tr>
                      <td colSpan="10" className="text-center py-20">
                        <div className="flex flex-col items-center gap-3 opacity-20">
                          <Layers size={64} />
                          <p className="text-xl font-bold">No records found</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    records.map((record, index) => (
                      <tr 
                        key={record._id} 
                        className="cursor-pointer group" 
                        onClick={() => handleViewDetail(record._id)}
                      >
                        <td onClick={(e) => e.stopPropagation()}>
                          <input
                            type="checkbox"
                            checked={selectedIds.includes(record._id)}
                            onChange={() => toggleSelect(record._id)}
                          />
                        </td>
                        <td className="font-bold text-slate-400">
                          #{index + 1 + (pagination.page - 1) * pagination.limit}
                        </td>
                        {module?.fields?.slice(0, 3).map(field => (
                          <td key={field.key} className="max-w-[200px] truncate">
                            {record.data?.[field.key] || "-"}
                          </td>
                        ))}
                        <td>
                          <span className={clsx(
                            "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                            record.status === "approved" ? "bg-emerald-100 text-emerald-600" :
                            record.status === "rejected" ? "bg-rose-100 text-rose-600" :
                            record.status === "submitted" ? "bg-blue-100 text-blue-600" :
                            "bg-slate-100 text-slate-500"
                          )}>
                            {record.status}
                          </span>
                        </td>
                        <td>
                          <div className="flex items-center gap-2">
                            <div className={clsx(
                              "w-2 h-2 rounded-full",
                              record.priority === "urgent" ? "bg-rose-500" :
                              record.priority === "high" ? "bg-amber-500" :
                              record.priority === "medium" ? "bg-blue-500" : "bg-slate-400"
                            )} />
                            <span className="capitalize">{record.priority}</span>
                          </div>
                        </td>
                        <td className="text-slate-400 italic">
                          {new Date(record.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                        </td>
                        <td className="text-right" onClick={(e) => e.stopPropagation()}>
                          <div className="flex justify-end gap-2">
                            <button onClick={() => handleEdit(record._id)} className="p-2 hover:bg-blue-50 text-blue-500 rounded-lg transition-colors">
                              <Edit2 size={18} />
                            </button>
                            <button onClick={() => handleDelete(record._id)} className="p-2 hover:bg-rose-50 text-rose-500 rounded-lg transition-colors">
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              <button
                onClick={() => setPagination({ ...pagination, page: pagination.page - 1 })}
                disabled={pagination.page === 1}
                className="btn-secondary px-4 disabled:opacity-50"
              >
                Prev
              </button>
              <div className="flex items-center px-6 bg-white rounded-xl font-bold text-slate-600 shadow-sm border border-slate-100">
                {pagination.page} / {pagination.pages}
              </div>
              <button
                onClick={() => setPagination({ ...pagination, page: pagination.page + 1 })}
                disabled={pagination.page === pagination.pages}
                className="btn-secondary px-4 disabled:opacity-50"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </Layout>
    );
  }

  // Create/Edit Form
  if (view === "create" || view === "edit") {
    return (
      <Layout>
        <div className="max-w-3xl mx-auto space-y-8 animate-in slide-in-from-bottom-4 duration-500">
          <div>
            <button 
              onClick={() => setView("list")} 
              className="flex items-center gap-2 text-slate-400 hover:text-primary transition-colors text-sm font-bold mb-4"
            >
              ← Cancel & Go Back
            </button>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
              {view === "create" ? "New" : "Update"} {module?.name?.slice(0, -1) || "Record"}
            </h1>
          </div>
          
          <form onSubmit={handleSubmit} className="bg-white p-8 rounded-[32px] shadow-premium border border-slate-50 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {module?.fields?.map(field => (
                <div key={field.key} className={clsx(field.type === "textarea" ? "md:col-span-2" : "")}>
                  <label className="premium-label">
                    {field.label} {field.required && <span className="text-rose-500">*</span>}
                  </label>
                  {renderField(field, formData[field.key], (key, value) => setFormData({ ...formData, [key]: value }), formErrors[field.key])}
                  {field.helpText && <p className="mt-2 text-xs text-slate-400 italic">{field.helpText}</p>}
                  {formErrors[field.key] && <p className="mt-2 text-xs text-rose-500 font-bold">{formErrors[field.key]}</p>}
                </div>
              ))}
            </div>

            <div className="pt-6 flex gap-4">
              <button
                type="submit"
                disabled={submitting}
                className="btn-primary flex-1 py-4 text-lg"
              >
                {submitting ? "Processing..." : view === "create" ? "Create Record" : "Save Changes"}
              </button>
              <button
                type="button"
                onClick={() => setView("list")}
                className="btn-secondary flex-1 py-4 text-lg"
              >
                Discard
              </button>
            </div>
          </form>
        </div>
      </Layout>
    );
  }

  // Detail View
  if (view === "detail" && selectedRecord) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto space-y-8 animate-in zoom-in-95 duration-500">
          <div className="flex items-center justify-between">
            <button 
              onClick={() => setView("list")} 
              className="flex items-center gap-2 text-slate-400 hover:text-primary transition-colors text-sm font-bold"
            >
              ← Back to List
            </button>
            <div className="flex gap-2">
              <span className={clsx(
                "px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest",
                selectedRecord.status === "approved" ? "bg-emerald-100 text-emerald-600" :
                selectedRecord.status === "rejected" ? "bg-rose-100 text-rose-600" : "bg-blue-100 text-blue-600"
              )}>
                {selectedRecord.status}
              </span>
              <span className="px-4 py-1.5 rounded-full bg-slate-100 text-slate-500 text-xs font-bold uppercase tracking-widest">
                {selectedRecord.priority} Priority
              </span>
            </div>
          </div>

          <div className="bg-white rounded-[40px] shadow-premium border border-slate-50 overflow-hidden">
            <div className="p-10 border-b border-slate-50 bg-slate-50/30">
              <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Record Details</h1>
              <p className="text-slate-400 font-mono text-sm mt-1">UUID: {selectedRecord._id}</p>
            </div>

            <div className="p-10 space-y-10">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
                {module?.fields?.map(field => (
                  <div key={field.key} className={clsx(field.type === "textarea" ? "md:col-span-2" : "")}>
                    <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">{field.label}</div>
                    <div className="text-lg font-medium text-slate-800 bg-slate-50/50 p-4 rounded-2xl border border-slate-100/50">
                      {selectedRecord.data?.[field.key] || <span className="text-slate-300 italic">No data</span>}
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 p-6 bg-slate-900 rounded-[32px] text-white">
                <div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Created By</div>
                  <div className="font-bold truncate">{selectedRecord.createdBy?.name || "System"}</div>
                </div>
                <div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Created At</div>
                  <div className="font-bold">{new Date(selectedRecord.createdAt).toLocaleDateString()}</div>
                </div>
                <div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Assigned To</div>
                  <div className="font-bold truncate">{selectedRecord.assignedTo?.name || "Unassigned"}</div>
                </div>
                <div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Last Update</div>
                  <div className="font-bold">{new Date(selectedRecord.updatedAt).toLocaleDateString()}</div>
                </div>
              </div>

              <div className="flex flex-wrap gap-4 pt-6">
                <button onClick={() => handleEdit(selectedRecord._id)} className="btn-primary flex-1">
                  Edit Record
                </button>
                {selectedRecord.status === "submitted" && module?.defaultPermissions?.canApprove && (
                  <>
                    <button onClick={() => handleApprove(selectedRecord._id, "approve")} className="btn-secondary border-emerald-200 text-emerald-600 hover:bg-emerald-50 flex-1">
                      Approve
                    </button>
                    <button onClick={() => handleApprove(selectedRecord._id, "reject")} className="btn-secondary border-rose-200 text-rose-600 hover:bg-rose-50 flex-1">
                      Reject
                    </button>
                  </>
                )}
                <button onClick={() => handleDelete(selectedRecord._id)} className="btn-secondary border-rose-100 text-rose-400 hover:bg-rose-50">
                  Delete
                </button>
              </div>

              <div className="pt-8 border-t border-slate-100 space-y-4">
                <h3 className="text-lg font-bold text-slate-900">
                  Comments ({selectedRecord.comments?.length || 0})
                </h3>
                <form onSubmit={handleAddComment} className="flex gap-3">
                  <input
                    type="text"
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Write a comment..."
                    className="premium-input flex-1"
                  />
                  <button type="submit" className="btn-primary px-6">Post</button>
                </form>
                <div className="space-y-3">
                  {(selectedRecord.comments || []).map((c, idx) => (
                    <div key={c._id || idx} className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                      <p className="text-sm text-slate-800">{c.message || c.text}</p>
                      <p className="text-[11px] text-slate-400 mt-1">
                        {c.commentedBy?.name || c.createdBy?.name || "User"} · {c.createdAt ? new Date(c.createdAt).toLocaleString() : ""}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return <div>Loading...</div>;
}

