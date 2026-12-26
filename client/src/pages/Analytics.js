import React, { useEffect, useState, useCallback } from "react";
import API from "../services/api";
import { 
  TrendingUp, 
  Calendar, 
  Filter, 
  Clock, 
  BarChart3, 
  PieChart as PieIcon,
  ChevronRight,
  ArrowUpRight,
  Layers
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from "recharts";
import { motion } from "framer-motion";

export default function Analytics() {
  const [stats, setStats] = useState(null);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    try {
      const res = await API.get("/analytics", {
        params: { startDate, endDate }
      });
      setStats(res.data);
    } catch (err) {
      console.error("Analytics error:", err);
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const COLORS = ["#94a3b8", "#3b82f6", "#10b981", "#ef4444"];

  const StatCard = ({ label, value, icon: Icon, colorClass, delay }) => (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="bg-white p-6 rounded-[32px] shadow-premium border border-slate-50 flex items-center justify-between group hover:scale-[1.02] transition-all duration-300"
    >
      <div className="flex items-center gap-5">
        <div className={`w-14 h-14 rounded-2xl ${colorClass} flex items-center justify-center transition-transform group-hover:rotate-6`}>
          <Icon size={28} />
        </div>
        <div>
          <p className="text-sm font-bold text-slate-400 uppercase tracking-wider">{label}</p>
          <h3 className="text-2xl font-bold text-slate-900 mt-0.5">{value || 0}</h3>
        </div>
      </div>
      <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-primary/10 group-hover:text-primary transition-colors">
        <ArrowUpRight size={20} />
      </div>
    </motion.div>
  );

  return (
    <div className="space-y-10 font-outfit">
      {/* Header & Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-bold text-slate-900 tracking-tight">
            Platform <span className="text-primary italic">Intelligence</span>
          </h1>
          <p className="text-slate-500 font-medium mt-2 flex items-center gap-2">
            <TrendingUp size={16} className="text-emerald-500" />
            Advanced insights into your module performance and workflows.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 bg-white p-2 rounded-[24px] shadow-premium border border-slate-50">
          <div className="flex items-center gap-2 px-4 border-r border-slate-100">
              <Calendar size={18} className="text-slate-400" />
              <input 
                type="date" 
                className="bg-transparent border-none outline-none text-sm font-bold text-slate-600 cursor-pointer"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
          </div>
          <div className="flex items-center gap-2 px-4">
              <Calendar size={18} className="text-slate-400" />
              <input 
                type="date" 
                className="bg-transparent border-none outline-none text-sm font-bold text-slate-600 cursor-pointer"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
          </div>
          <button 
            onClick={fetchAnalytics}
            className="btn-primary py-2 px-6 rounded-xl text-sm"
          >
            <Filter size={16} /> Apply
          </button>
        </div>
      </div>

      {loading ? (
         <div className="flex justify-center py-20">
           <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
         </div>
      ) : stats ? (
        <>
          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard label="Draft" value={stats.draft} icon={Layers} colorClass="bg-slate-100 text-slate-500" delay={0.1} />
            <StatCard label="Review" value={stats.review} icon={Clock} colorClass="bg-blue-100 text-blue-500" delay={0.2} />
            <StatCard label="Approved" value={stats.approved} icon={TrendingUp} colorClass="bg-emerald-100 text-emerald-500" delay={0.3} />
            <StatCard label="Rejected" value={stats.rejected} icon={TrendingUp} colorClass="bg-rose-100 text-rose-500" delay={0.4} />
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-white p-8 rounded-[40px] shadow-premium border border-slate-50">
                  <div className="flex items-center justify-between mb-8">
                      <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                          <BarChart3 size={20} className="text-primary" />
                          Status Distribution
                      </h3>
                  </div>
                  <div className="h-[350px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={[
                              { name: "Draft", value: stats.draft },
                              { name: "Review", value: stats.review },
                              { name: "Approved", value: stats.approved },
                              { name: "Rejected", value: stats.rejected }
                          ]}>
                              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                              <YAxis hide />
                              <Tooltip 
                                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }} 
                                  cursor={{fill: '#f8fafc'}}
                              />
                              <Bar dataKey="value" radius={[10, 10, 10, 10]} barSize={60}>
                                  {COLORS.map((color, index) => (
                                      <Cell key={index} fill={color} />
                                  ))}
                              </Bar>
                          </BarChart>
                      </ResponsiveContainer>
                  </div>
              </div>

              <div className="bg-white p-8 rounded-[40px] shadow-premium border border-slate-50">
                  <div className="flex items-center justify-between mb-8">
                      <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                          <PieIcon size={20} className="text-primary" />
                          Workflow Share
                      </h3>
                  </div>
                  <div className="h-[350px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                              <Pie
                                  data={[
                                      { name: "Draft", value: stats.draft },
                                      { name: "Review", value: stats.review },
                                      { name: "Approved", value: stats.approved },
                                      { name: "Rejected", value: stats.rejected }
                                  ]}
                                  dataKey="value"
                                  innerRadius={80}
                                  outerRadius={120}
                                  paddingAngle={8}
                                  stroke="none"
                              >
                                  {COLORS.map((color, index) => (
                                      <Cell key={index} fill={color} />
                                  ))}
                              </Pie>
                              <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }} />
                          </PieChart>
                      </ResponsiveContainer>
                  </div>
              </div>
          </div>

          {/* Recent Activity Table */}
          <div className="bg-white rounded-[40px] shadow-premium border border-slate-50 overflow-hidden">
              <div className="p-8 border-b border-slate-50 flex items-center justify-between">
                  <h3 className="text-xl font-bold text-slate-900">Recent Activity</h3>
                  <button className="text-sm font-bold text-primary hover:underline flex items-center gap-1">
                      View All <ChevronRight size={16} />
                  </button>
              </div>
              <div className="overflow-x-auto">
                  <table className="w-full premium-table text-left">
                      <thead>
                          <tr>
                              <th>Record ID</th>
                              <th>Module</th>
                              <th>Status</th>
                              <th>Created At</th>
                              <th className="text-right">Actions</th>
                          </tr>
                      </thead>
                      <tbody>
                          {stats.recentRecords?.map((record) => (
                              <tr key={record._id}>
                                  <td className="font-bold text-slate-900">#{record._id.slice(-6).toUpperCase()}</td>
                                  <td>
                                      <div className="flex items-center gap-2">
                                          <div className="w-8 h-8 bg-slate-50 rounded-lg flex items-center justify-center text-slate-400">
                                              <Layers size={14} />
                                          </div>
                                          <span className="font-bold text-slate-600">{record.moduleName || "Module"}</span>
                                      </div>
                                  </td>
                                  <td>
                                      <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                          record.status === "approved" ? "bg-emerald-50 text-emerald-600" :
                                          record.status === "review" ? "bg-blue-50 text-blue-600" :
                                          record.status === "rejected" ? "bg-rose-50 text-rose-600" :
                                          "bg-slate-100 text-slate-500"
                                      }`}>
                                          {record.status}
                                      </span>
                                  </td>
                                  <td className="text-slate-400 text-sm font-medium">
                                      {new Date(record.createdAt).toLocaleDateString()}
                                  </td>
                                  <td className="text-right">
                                      <button className="p-2 hover:bg-slate-50 rounded-lg text-slate-400 transition-colors">
                                          <ChevronRight size={18} />
                                      </button>
                                  </td>
                              </tr>
                          ))}
                      </tbody>
                  </table>
              </div>
          </div>
        </>
      ) : (
        <div className="text-center py-20 bg-white rounded-[40px] border border-dashed border-slate-200">
          <p className="text-slate-400 font-bold">No data available for the selected range.</p>
        </div>
      )}
    </div>
  );
}