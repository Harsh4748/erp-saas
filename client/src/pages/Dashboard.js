import React, { useEffect, useState } from "react";
import API from "../services/api";
import Layout from "../components/Layout";
import {
  Layers,
  TrendingUp,
  Clock,
  CheckCircle2,
  AlertCircle,
  Zap,
  Crown,
  ChevronRight
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis
} from "recharts";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [tenantInfo, setTenantInfo] = useState(null);

  useEffect(() => {
    fetchStats();
    fetchTenantInfo();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await API.get("/analytics");
      setStats(res.data);
    } catch (err) { console.error("Analytics error:", err); }
  };

  const fetchTenantInfo = async () => {
    try {
      const res = await API.get("/tenant-info");
      setTenantInfo(res.data);
    } catch (err) { console.error("Tenant info error:", err); }
  };

  const upgradePlan = async (planName) => {
    try {
      const { data } = await API.post("/razorpay/create-order", { planName });
      const options = {
        key: data.key,
        amount: data.order.amount,
        currency: "INR",
        name: "ERP SaaS",
        description: `${planName} Plan`,
        order_id: data.order.id,
        handler: async function (response) {
          await API.post("/razorpay/verify-payment", { ...response, planName });
          window.location.reload();
        },
        theme: { color: "#3b82f6" }
      };
      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      console.error("Payment error:", err);
    }
  };

  const PIE_COLORS = ["#94a3b8", "#3b82f6", "#10b981", "#ef4444"];

  const StatCard = ({ label, value, icon: Icon, colorClass, delay }) => (
    <div className={`bg-white p-6 rounded-[32px] shadow-premium border border-slate-50 flex items-center gap-5 group hover:scale-[1.02] transition-all duration-300 animate-in fade-in slide-in-from-bottom-4 delay-${delay}`}>
      <div className={`w-14 h-14 rounded-2xl ${colorClass} flex items-center justify-center transition-transform group-hover:rotate-6`}>
        <Icon size={28} />
      </div>
      <div>
        <p className="text-sm font-bold text-slate-400 uppercase tracking-wider">{label}</p>
        <h3 className="text-2xl font-bold text-slate-900 mt-0.5">{value || 0}</h3>
      </div>
    </div>
  );

  return (
    <Layout>
      <div className="space-y-10 font-outfit">
        {/* Top Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-4xl font-bold text-slate-900 tracking-tight">
              Welcome back, <span className="text-primary italic">Admin!</span>
            </h1>
            <p className="text-slate-500 font-medium mt-2 flex items-center gap-2">
              <TrendingUp size={16} className="text-emerald-500" />
              Here's what's happening with your workspace today.
            </p>
          </div>
          
          {tenantInfo && (
            <div className="glass p-1.5 pr-4 rounded-2xl flex items-center gap-3 border border-blue-100 shadow-lg shadow-blue-500/5">
                <div className="w-10 h-10 bg-primary text-white rounded-xl flex items-center justify-center shadow-lg shadow-primary/30 animate-bounce-subtle">
                    <Zap size={20} />
                </div>
                <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">Current Plan</p>
                    <p className="font-bold text-slate-800">{tenantInfo.plan?.name || "Free"}</p>
                </div>
            </div>
          )}
        </div>

        {/* Upgrade Section */}
        {tenantInfo && tenantInfo.plan?.name === "Free" && (
          <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-[40px] p-8 md:p-12 text-white relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2" />
            <div className="relative z-10 flex flex-col md:flex-row items-center gap-10">
              <div className="flex-1">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/10 backdrop-blur-md rounded-full text-xs font-bold uppercase tracking-widest mb-6">
                  <Crown size={14} className="text-amber-400" />
                  Premium Access
                </div>
                <h2 className="text-3xl md:text-4xl font-bold mb-4">Unlock Full Potential</h2>
                <p className="text-slate-400 text-lg max-w-xl">
                  Get advanced analytics, custom workflow automation, and priority support by upgrading to a premium plan today.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
                <button 
                  onClick={() => upgradePlan("Pro")}
                  className="bg-white text-slate-900 px-8 py-4 rounded-2xl font-bold hover:bg-slate-100 transition-all flex items-center justify-center gap-3 group shadow-xl"
                >
                  Go Pro <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </button>
                <button 
                  onClick={() => upgradePlan("Enterprise")}
                  className="bg-primary text-white px-8 py-4 rounded-2xl font-bold hover:bg-primary-dark transition-all shadow-xl shadow-primary/20"
                >
                  Contact Sales
                </button>
              </div>
            </div>
            {tenantInfo.isTrialActive && (
                <div className="mt-8 pt-8 border-t border-white/5 flex items-center gap-2 text-rose-400 font-bold text-sm">
                    <Clock size={16} />
                    Free Trial ends on: {new Date(tenantInfo.trialEndsAt).toLocaleDateString()}
                </div>
            )}
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard label="Drafts" value={stats?.draft} icon={Layers} colorClass="bg-slate-100 text-slate-500" delay="0" />
          <StatCard label="In Review" value={stats?.review} icon={Clock} colorClass="bg-blue-100 text-blue-500" delay="75" />
          <StatCard label="Approved" value={stats?.approved} icon={CheckCircle2} colorClass="bg-emerald-100 text-emerald-500" delay="150" />
          <StatCard label="Rejected" value={stats?.rejected} icon={AlertCircle} colorClass="bg-rose-100 text-rose-500" delay="225" />
        </div>

        {/* Charts & Analytics */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 bg-white p-8 rounded-[40px] shadow-premium border border-slate-50">
                <div className="flex items-center justify-between mb-8">
                    <h3 className="text-xl font-bold text-slate-900">Activity Analytics</h3>
                    <select className="premium-input w-32 py-1.5 text-xs">
                        <option>Last 7 Days</option>
                        <option>Last 30 Days</option>
                    </select>
                </div>
                <div className="h-[350px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={[
                            { name: "Draft", value: stats?.draft || 0 },
                            { name: "Review", value: stats?.review || 0 },
                            { name: "Approved", value: stats?.approved || 0 },
                            { name: "Rejected", value: stats?.rejected || 0 }
                        ]}>
                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                            <YAxis hide />
                            <Tooltip 
                                contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }} 
                                cursor={{fill: '#f8fafc'}}
                            />
                            <Bar dataKey="value" radius={[10, 10, 10, 10]} barSize={60}>
                                {PIE_COLORS.map((color, index) => (
                                    <Cell key={index} fill={color} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            <div className="bg-white p-8 rounded-[40px] shadow-premium border border-slate-50 flex flex-col items-center">
                <h3 className="text-xl font-bold text-slate-900 mb-8 self-start">Distribution</h3>
                <div className="h-[250px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={[
                                    { name: "Draft", value: stats?.draft || 0 },
                                    { name: "Review", value: stats?.review || 0 },
                                    { name: "Approved", value: stats?.approved || 0 },
                                    { name: "Rejected", value: stats?.rejected || 0 }
                                ]}
                                dataKey="value"
                                innerRadius={70}
                                outerRadius={100}
                                paddingAngle={8}
                                stroke="none"
                            >
                                {PIE_COLORS.map((color, index) => (
                                    <Cell key={index} fill={color} />
                                ))}
                            </Pie>
                            <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }} />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
                <div className="mt-6 w-full space-y-3">
                    {["Draft", "Review", "Approved", "Rejected"].map((label, i) => (
                        <div key={label} className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-3 h-3 rounded-full" style={{backgroundColor: PIE_COLORS[i]}} />
                                <span className="text-sm font-bold text-slate-600">{label}</span>
                            </div>
                            <span className="text-sm font-bold text-slate-400">{stats?.[label.toLowerCase()] || 0}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
      </div>
    </Layout>
  );
}