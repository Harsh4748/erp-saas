import React, { useEffect, useState } from "react";
import API from "../services/api";
import { History, Search, Filter, ShieldCheck, Clock } from "lucide-react";

export default function Audit() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    API.get("/audit")
      .then(res => setData(res.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-10 font-outfit animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
            <div className="w-14 h-14 bg-slate-900 text-white rounded-2xl flex items-center justify-center shadow-2xl">
                <History size={28} />
            </div>
            <div>
                <h1 className="text-4xl font-bold text-slate-900 tracking-tight">Audit <span className="text-primary italic">Intelligence</span></h1>
                <p className="text-slate-500 font-medium mt-1">Real-time monitoring of system-wide actions and security events.</p>
            </div>
        </div>
        
        <div className="flex items-center gap-3">
             <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                    type="text" 
                    placeholder="Search logs..." 
                    className="pl-12 pr-6 py-3 bg-white border border-slate-100 rounded-xl shadow-sm outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
                />
             </div>
             <button className="p-3 bg-white border border-slate-100 rounded-xl text-slate-500 hover:text-slate-900 transition-colors shadow-sm">
                <Filter size={20} />
             </button>
        </div>
      </div>

      <div className="bg-white rounded-[40px] shadow-premium border border-slate-50 overflow-hidden">
        <div className="p-8 border-b border-slate-50 flex items-center justify-between bg-slate-50/30">
            <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <ShieldCheck size={20} className="text-emerald-500" />
                Security Timeline
            </h3>
            <span className="text-xs font-black text-slate-400 uppercase tracking-widest">{data.length} Events Logged</span>
        </div>

        {loading ? (
             <div className="flex justify-center py-20">
                <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
             </div>
        ) : (
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-slate-50/50 text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">
                        <tr>
                            <th className="px-8 py-5">Event Detail</th>
                            <th className="px-8 py-5">Actor</th>
                            <th className="px-8 py-5">Timestamp</th>
                            <th className="px-8 py-5 text-right">Verification</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                        {data.map((record) => (
                            <tr key={record._id} className="hover:bg-slate-50/30 transition-colors group">
                                <td className="px-8 py-6">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 bg-slate-50 text-slate-400 rounded-xl flex items-center justify-center shrink-0 group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                                            <ShieldCheck size={18} />
                                        </div>
                                        <div>
                                            <p className="font-bold text-slate-900">{record.action}</p>
                                            <p className="text-sm text-slate-500 font-medium">{record.description || "System action performed"}</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-8 py-6">
                                    <span className="font-bold text-slate-600">{record.user || "System"}</span>
                                </td>
                                <td className="px-8 py-6">
                                    <div className="flex items-center gap-2 text-slate-400 text-sm font-medium">
                                        <Clock size={14} />
                                        {new Date(record.createdAt).toLocaleString()}
                                    </div>
                                </td>
                                <td className="px-8 py-6 text-right">
                                    <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-600 rounded-lg text-[10px] font-black uppercase tracking-wider border border-emerald-100">
                                        Verified
                                    </span>
                                </td>
                            </tr>
                        ))}
                        {data.length === 0 && (
                            <tr>
                                <td colSpan={4} className="py-20 text-center text-slate-400">
                                    <p className="font-bold">No audit logs available.</p>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        )}
      </div>
    </div>
  );
}