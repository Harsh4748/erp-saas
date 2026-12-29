import React, { useEffect, useState } from "react";
import API from "../services/api";
import {
  Users,
  ShieldAlert,
  Globe,
  Settings2,
  Lock,
  Search,
  PieChart as PieIcon,
  Crown
} from "lucide-react";
import { PieChart, Pie, Cell, Legend, Tooltip, ResponsiveContainer } from "recharts";
import clsx from "clsx";

export default function SuperAdminDashboard() {
  const [tenants, setTenants] = useState([]);
  const [plans, setPlans] = useState([]);
  const [planDist, setPlanDist] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [metrics, setMetrics] = useState({
    activeTenants: 0,
    suspendedTenants: 0,
    totalPaidTenants: 0,
    mrr: 0
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [tRes, pRes, dRes, revRes, metRes] = await Promise.all([
          API.get("/superadmin/tenants"),
          API.get("/plans"),
          API.get("/superadmin/plan-distribution"),
          API.get("/superadmin/revenue"),
          API.get("/superadmin/metrics")
        ]);
        setTenants(tRes.data);
        setPlans(pRes.data);
        const distribution = Object.entries(dRes.data).map(([name, count]) => ({ name, value: count }));
        setPlanDist(distribution);
        setMetrics({ ...revRes.data, ...metRes.data });
      } catch (err) {
        console.error(err);
      }
    };
    fetchData();
  }, []);

  const handlePlanChange = async (tenantId, planId) => {
    try {
      await API.patch(`/superadmin/tenants/${tenantId}/plan`, { planId });
      // Refresh
      const res = await API.get("/superadmin/tenants");
      setTenants(res.data);
    } catch (err) { alert("Update failed"); }
  };

  const handleSuspend = async (tenantId) => {
    if (window.confirm("Suspend this organization?")) {
      await API.patch(`/superadmin/tenants/${tenantId}/suspend`);
      const [tRes, mRes] = await Promise.all([
        API.get("/superadmin/tenants"),
        API.get("/superadmin/revenue")
      ]);
      setTenants(tRes.data);
      setMetrics(mRes.data);
    }
  };

  const COLORS = ["#6366f1", "#10b981", "#f59e0b", "#ef4444"];

  return (
    <div className="space-y-10 font-outfit animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-bold text-slate-900 tracking-tight flex items-center gap-4">
             <ShieldAlert size={36} className="text-primary" />
             Super Admin <span className="text-primary italic">Command</span>
          </h1>
          <p className="text-slate-500 font-medium mt-2">Oversee global organization health and performance.</p>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-3xl shadow-premium border border-slate-50">
            <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 bg-indigo-50 text-indigo-500 rounded-xl flex items-center justify-center">
                    <Globe size={24} />
                </div>
                <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Active Orgs</span>
            </div>
            <h2 className="text-3xl font-bold text-slate-900">{metrics.activeTenants}</h2>
        </div>
        <div className="bg-white p-6 rounded-3xl shadow-premium border border-slate-50">
            <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 bg-emerald-50 text-emerald-500 rounded-xl flex items-center justify-center">
                    <Users size={24} />
                </div>
                <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Paid Users</span>
            </div>
            <h2 className="text-3xl font-bold text-slate-900">{metrics.totalPaidTenants}</h2>
        </div>
        <div className="bg-white p-6 rounded-3xl shadow-premium border border-slate-50">
            <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 bg-amber-50 text-amber-500 rounded-xl flex items-center justify-center">
                    <Crown size={24} />
                </div>
                <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Global MRR</span>
            </div>
            <h2 className="text-3xl font-bold text-slate-900">₹{metrics.mrr}</h2>
        </div>
        <div className="bg-white p-6 rounded-3xl shadow-premium border border-slate-50">
            <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 bg-rose-50 text-rose-500 rounded-xl flex items-center justify-center">
                    <ShieldAlert size={24} />
                </div>
                <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Suspended</span>
            </div>
            <h2 className="text-3xl font-bold text-slate-900">{metrics.suspendedTenants}</h2>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Tenant Table */}
          <div className="lg:col-span-2 bg-white rounded-[40px] shadow-premium border border-slate-50 overflow-hidden">
             <div className="p-8 border-b border-slate-50 flex items-center justify-between">
                <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                    <Settings2 size={20} className="text-primary" />
                    Organizations
                </h3>
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search..." className="pl-10 pr-4 py-2 bg-slate-50 rounded-lg outline-none text-sm font-medium" />
                </div>
             </div>
             <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-slate-50/50 text-slate-400 text-[10px] font-black uppercase tracking-widest">
                        <tr>
                            <th className="px-8 py-5">Company</th>
                            <th className="px-8 py-5">Plan</th>
                            <th className="px-8 py-5">Status</th>
                            <th className="px-8 py-5 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                        {tenants.filter((t) => {
                            if (!searchQuery.trim()) return true;
                            const q = searchQuery.toLowerCase();
                            return (t.companyName || "").toLowerCase().includes(q) || (t.domain || "").toLowerCase().includes(q);
                        }).map((t) => (
                            <tr key={t._id} className="hover:bg-slate-50/30 transition-colors">
                                <td className="px-8 py-6">
                                    <p className="font-bold text-slate-900">{t.companyName}</p>
                                    <p className="text-xs text-slate-400 font-medium">{t.domain}</p>
                                </td>
                                <td className="px-8 py-6">
                                    <select 
                                        className="bg-slate-100 border-none rounded-lg px-3 py-1.5 text-xs font-bold text-slate-700 outline-none cursor-pointer"
                                        value={t.plan?._id}
                                        onChange={(e) => handlePlanChange(t._id, e.target.value)}
                                    >
                                        {plans.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
                                    </select>
                                </td>
                                <td className="px-8 py-6">
                                    <span className={clsx(
                                        "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
                                        t.subscriptionStatus === 'active' ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
                                    )}>
                                        {t.subscriptionStatus}
                                    </span>
                                </td>
                                <td className="px-8 py-6 text-right">
                                    <button 
                                        onClick={() => handleSuspend(t._id)}
                                        className="p-2.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all"
                                    >
                                        <Lock size={18} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
             </div>
          </div>

          {/* Distribution Chart */}
          <div className="bg-white p-8 rounded-[40px] shadow-premium border border-slate-50">
              <h3 className="text-xl font-bold text-slate-900 mb-8 flex items-center gap-2">
                  <PieIcon size={20} className="text-primary" />
                  Plan Distribution
              </h3>
              <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                          <Pie
                              data={planDist}
                              dataKey="value"
                              nameKey="name"
                              innerRadius={60}
                              outerRadius={90}
                              paddingAngle={10}
                              stroke="none"
                          >
                              {planDist.map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                              ))}
                          </Pie>
                          <Tooltip />
                          <Legend verticalAlign="bottom" />
                      </PieChart>
                  </ResponsiveContainer>
              </div>
          </div>
      </div>
    </div>
  );
}