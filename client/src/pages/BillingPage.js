import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";
import {
  CreditCard,
  Clock,
  CheckCircle2,
  Download,
  ChevronRight,
  ShieldCheck,
  Zap,
  PauseCircle,
  PlayCircle,
  XCircle
} from "lucide-react";

export default function BillingPage() {
  const [billing, setBilling] = useState(null);
  const [payments, setPayments] = useState([]);
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(true);
  const [subActionLoading, setSubActionLoading] = useState(false);

  const fetchData = async () => {
    try {
      const [billingRes, paymentsRes] = await Promise.all([
        API.get("/tenant-info/billing"),
        API.get("/tenant-info/payments")
      ]);
      setBilling(billingRes.data);
      setPayments(Array.isArray(paymentsRes.data) ? paymentsRes.data : []);
      try {
        const subRes = await API.get("/subscriptions");
        setSubscription(subRes.data);
      } catch {
        setSubscription(null);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleInvoiceDownload = async (payment) => {
    try {
      const path = (payment.invoiceUrl || `/api/tenant-info/payments/${payment._id}/invoice`)
        .replace(/^\/api/, "");
      const res = await API.get(path, { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([res.data], { type: "application/pdf" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = `invoice-${payment._id}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to download invoice");
    }
  };

  const handleSubscriptionAction = async (action) => {
    const labelMap = { cancel: "cancel", pause: "pause", resume: "resume" };
    if (!window.confirm(`Are you sure you want to ${labelMap[action]} your subscription?`)) return;
    setSubActionLoading(true);
    try {
      if (action === "cancel") {
        await API.delete("/subscriptions/cancel");
      } else {
        await API.post(`/subscriptions/${action}`);
      }
      await fetchData();
    } catch (err) {
      alert(err.response?.data?.message || `Failed to ${action} subscription`);
    } finally {
      setSubActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20 font-outfit">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-10 font-outfit animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-bold text-slate-900 tracking-tight">
            Billing & <span className="text-primary italic">Subscription</span>
          </h1>
          <p className="text-slate-500 font-medium mt-2">Manage your plan, recurring subscription, and invoices.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white p-10 rounded-[40px] shadow-premium border border-slate-50 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />

            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-10">
              <div className="flex items-center gap-5">
                <div className="w-16 h-16 bg-primary/10 text-primary rounded-[20px] flex items-center justify-center shadow-lg shadow-primary/5">
                  <Zap size={32} />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-slate-900">{billing?.plan || "Free"} Plan</h3>
                  <p className="text-slate-500 font-medium">{billing?.companyName || "Organization"}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 px-6 py-2 bg-emerald-50 text-emerald-600 rounded-full text-xs font-bold uppercase tracking-widest border border-emerald-100">
                <CheckCircle2 size={16} />
                <span>{billing?.subscriptionStatus || "Active"}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
              <div className="p-6 bg-slate-50 rounded-[24px] border border-slate-100/50">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                  <ShieldCheck size={12} /> Security Protocol
                </div>
                <p className="text-sm font-bold text-slate-700">
                  Enterprise grade data isolation and encrypted backups enabled.
                </p>
              </div>
              <div className="p-6 bg-slate-50 rounded-[24px] border border-slate-100/50">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                  <Clock size={12} /> Cycle Info
                </div>
                {billing?.isTrialActive && billing?.trialEndsAt ? (
                  <p className="text-sm font-bold text-rose-500">
                    Trial ends in {Math.max(0, Math.ceil((new Date(billing.trialEndsAt) - new Date()) / (1000 * 60 * 60 * 24)))} days.
                  </p>
                ) : billing?.currentPeriodEnd ? (
                  <p className="text-sm font-bold text-slate-700">
                    Current period ends on {new Date(billing.currentPeriodEnd).toLocaleDateString()}.
                  </p>
                ) : (
                  <p className="text-sm font-bold text-slate-700">No active recurring renewal scheduled.</p>
                )}
              </div>
            </div>

            {subscription && (
              <div className="mb-8 p-5 bg-indigo-50/60 border border-indigo-100 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="text-sm">
                  <p className="font-bold text-slate-900">
                    Recurring Subscription · <span className="text-indigo-600 uppercase">{subscription.status}</span>
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5 font-mono">
                    {subscription.subscriptionId}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {subscription.status === "paused" ? (
                    <button
                      disabled={subActionLoading}
                      onClick={() => handleSubscriptionAction("resume")}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 text-white text-xs font-bold rounded-xl hover:bg-emerald-700"
                    >
                      <PlayCircle size={14} /> Resume
                    </button>
                  ) : (
                    <button
                      disabled={subActionLoading}
                      onClick={() => handleSubscriptionAction("pause")}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-amber-500 text-white text-xs font-bold rounded-xl hover:bg-amber-600"
                    >
                      <PauseCircle size={14} /> Pause
                    </button>
                  )}
                  <button
                    disabled={subActionLoading}
                    onClick={() => handleSubscriptionAction("cancel")}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-rose-600 text-white text-xs font-bold rounded-xl hover:bg-rose-700"
                  >
                    <XCircle size={14} /> Cancel
                  </button>
                </div>
              </div>
            )}

            <Link
              to="/plans"
              className="btn-primary inline-flex items-center gap-2 w-full md:w-auto justify-center py-4 px-10 group"
            >
              Change Plan <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="bg-white rounded-[40px] shadow-premium border border-slate-50 overflow-hidden">
            <div className="p-8 border-b border-slate-50 flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-900">Payment History</h3>
              <div className="p-2 bg-slate-50 text-slate-400 rounded-lg">
                <CreditCard size={20} />
              </div>
            </div>
            {payments.length === 0 ? (
              <div className="p-20 text-center text-slate-400">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 opacity-50">
                  <Clock size={24} />
                </div>
                <p className="font-bold">No payment records found</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full premium-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Amount</th>
                      <th>Status</th>
                      <th className="text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payments.map((pay) => (
                      <tr key={pay._id}>
                        <td className="font-bold text-slate-900">
                          {new Date(pay.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
                        </td>
                        <td>
                          <span className="font-bold text-slate-600">₹{pay.amount / 100}</span>
                        </td>
                        <td>
                          <span className="px-3 py-1 bg-emerald-50 text-emerald-600 text-[10px] font-bold uppercase tracking-wider rounded-full">
                            {pay.status || "Paid"}
                          </span>
                        </td>
                        <td className="text-right">
                          <button
                            onClick={() => handleInvoiceDownload(pay)}
                            className="inline-flex items-center gap-2 text-primary hover:text-primary-dark font-bold text-sm transition-colors"
                          >
                            Invoice <Download size={14} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-8">
          <div className="bg-slate-900 text-white p-8 rounded-[40px] shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
            <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
              <ShieldCheck className="text-primary" /> Account Summary
            </h3>
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <span className="text-slate-400 text-sm font-medium">Organization</span>
                <span className="font-bold">{billing?.companyName || "—"}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400 text-sm font-medium">Plan</span>
                <span className="font-bold">{billing?.plan || "Free"}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400 text-sm font-medium">Payments</span>
                <span className="font-bold">{payments.length}</span>
              </div>
            </div>
          </div>

          <div className="bg-primary/10 p-8 rounded-[40px] border border-primary/20">
            <h4 className="text-primary font-bold mb-3 flex items-center gap-2">
              <Zap size={18} /> Need Help?
            </h4>
            <p className="text-slate-600 text-sm font-medium leading-relaxed mb-6">
              Have questions about your billing or need a custom enterprise quote? Our team is here to help.
            </p>
            <Link to="/contact" className="text-primary font-bold hover:underline inline-flex items-center gap-1">
              Contact Support <ChevronRight size={16} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
