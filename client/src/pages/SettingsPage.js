import React, { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";
import { getUser } from "../services/auth";
import { ColorModeContext } from "../App";
import {
  Settings,
  User as UserIcon,
  Building2,
  Sun,
  Moon,
  CreditCard,
  ShieldCheck
} from "lucide-react";

export default function SettingsPage() {
  const user = getUser() || {};
  const colorMode = useContext(ColorModeContext);
  const [tenant, setTenant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isDark, setIsDark] = useState(localStorage.getItem("theme") === "dark");

  useEffect(() => {
    const fetchTenant = async () => {
      try {
        const res = await API.get("/tenant-info");
        setTenant(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchTenant();
  }, []);

  const toggleTheme = () => {
    if (colorMode?.toggleColorMode) {
      colorMode.toggleColorMode();
      setIsDark((prev) => !prev);
    }
  };

  return (
    <div className="space-y-8 font-outfit max-w-4xl">
      <div className="flex items-center gap-4">
        <div className="w-14 h-14 bg-primary/10 text-primary rounded-2xl flex items-center justify-center">
          <Settings size={28} />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Settings</h1>
          <p className="text-slate-500 text-sm font-medium">
            Your profile, organization details, and appearance preferences
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-premium p-8 space-y-5">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <UserIcon size={18} className="text-primary" /> Profile
          </h2>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between gap-4 py-2 border-b border-slate-50">
              <span className="text-slate-500 font-medium">Name</span>
              <span className="font-bold text-slate-900">{user.name || "—"}</span>
            </div>
            <div className="flex justify-between gap-4 py-2 border-b border-slate-50">
              <span className="text-slate-500 font-medium">Email</span>
              <span className="font-bold text-slate-900">{user.email || "—"}</span>
            </div>
            <div className="flex justify-between gap-4 py-2 border-b border-slate-50">
              <span className="text-slate-500 font-medium">Role</span>
              <span className="px-3 py-0.5 bg-primary/10 text-primary rounded-full text-xs font-bold uppercase">
                {user.role || "user"}
              </span>
            </div>
            <div className="flex justify-between gap-4 py-2">
              <span className="text-slate-500 font-medium">Tenant ID</span>
              <span className="font-mono text-xs text-slate-600">{user.tenantId || "—"}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-[32px] border border-slate-100 shadow-premium p-8 space-y-5">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Building2 size={18} className="text-primary" /> Organization
          </h2>
          {loading ? (
            <div className="py-6 flex justify-center">
              <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : tenant ? (
            <div className="space-y-3 text-sm">
              <div className="flex justify-between gap-4 py-2 border-b border-slate-50">
                <span className="text-slate-500 font-medium">Company</span>
                <span className="font-bold text-slate-900">{tenant.companyName}</span>
              </div>
              <div className="flex justify-between gap-4 py-2 border-b border-slate-50">
                <span className="text-slate-500 font-medium">Current Plan</span>
                <span className="font-bold text-primary">{tenant.plan?.name || "Free"}</span>
              </div>
              <div className="flex justify-between gap-4 py-2 border-b border-slate-50">
                <span className="text-slate-500 font-medium">Status</span>
                <span className="font-bold capitalize text-emerald-600">
                  {tenant.subscriptionStatus || "active"}
                </span>
              </div>
              <div className="flex justify-between gap-4 py-2">
                <span className="text-slate-500 font-medium">Billing Email</span>
                <span className="font-bold text-slate-700">{tenant.billingEmail || "—"}</span>
              </div>
              <Link
                to="/billing"
                className="inline-flex items-center gap-2 mt-2 text-sm font-bold text-primary hover:underline"
              >
                <CreditCard size={15} /> Manage Billing & Subscription
              </Link>
            </div>
          ) : (
            <p className="text-sm text-slate-400">No organization linked to this account.</p>
          )}
        </div>
      </div>

      <div className="bg-white rounded-[32px] border border-slate-100 shadow-premium p-8 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-700">
            {isDark ? <Moon size={22} /> : <Sun size={22} />}
          </div>
          <div>
            <h3 className="font-bold text-slate-900">Appearance</h3>
            <p className="text-sm text-slate-500">
              Current MUI theme mode: <span className="font-bold capitalize">{isDark ? "dark" : "light"}</span>
            </p>
          </div>
        </div>
        <button
          onClick={toggleTheme}
          className="px-6 py-3 bg-slate-900 text-white font-bold text-sm rounded-2xl hover:bg-black transition-all"
        >
          Switch to {isDark ? "Light" : "Dark"}
        </button>
      </div>

      <div className="bg-slate-50 rounded-[28px] border border-slate-100 p-6 flex items-center gap-3 text-sm text-slate-600">
        <ShieldCheck size={20} className="text-primary shrink-0" />
        <span>
          Multi-tenant data isolation is active across tasks, categories, modules, activity, and billing records.
        </span>
      </div>
    </div>
  );
}
