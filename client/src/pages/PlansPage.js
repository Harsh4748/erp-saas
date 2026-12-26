import React, { useEffect, useState } from "react";
import API from "../services/api";
import {
  CheckCircle2,
  Crown,
  Zap,
  ChevronRight,
  Sparkles
} from "lucide-react";
import { motion } from "framer-motion";

export default function PlansPage() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      const res = await API.get("/plans");
      setPlans(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async (plan) => {
    if (!window.Razorpay) {
      alert("Razorpay checkout script is not loaded. Please add it to public/index.html.");
      return;
    }

    const planName = plan.name;

    if (planName.toLowerCase() === "free") {
      alert("You are already on the Free plan or it is selected by default.");
      return;
    }

    let key;
    let checkoutOptions = null;

    try {
      const subRes = await API.post("/razorpay/create-subscription", { planId: plan._id, planName });
      const subscription = subRes.data;
      key = subscription.key || process.env.REACT_APP_RAZORPAY_KEY || "";
      checkoutOptions = {
        key,
        name: "ERP SaaS",
        description: `Subscribe to ${planName}`,
        subscription_id: subscription.subscriptionId || subscription.id,
        handler: async function (response) {
          window.location.href = "/billing";
        },
        prefill: { email: localStorage.getItem("email") || "" },
        theme: { color: "#3b82f6" }
      };
    } catch (err) {
      try {
        const res = await API.post("/razorpay/create-order", { planName });
        const { order } = res.data;
        key = res.data.key;
        checkoutOptions = {
          key,
          amount: order.amount,
          currency: order.currency,
          name: "ERP SaaS",
          description: `Subscribe to ${planName}`,
          order_id: order.id,
          handler: async function (response) {
            await API.post("/razorpay/verify-payment", {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              planName
            });
            window.location.href = "/billing";
          },
          prefill: { email: localStorage.getItem("email") || "" },
          theme: { color: "#3b82f6" }
        };
      } catch (orderErr) {
        console.error("Order creation failed", orderErr);
        alert("Unable to initiate payment. Please check if Razorpay is configured properly.");
        return;
      }
    }

    if (checkoutOptions) {
      const rzp = new window.Razorpay(checkoutOptions);
      rzp.open();
    }
  };

  const getIcon = (name) => {
    switch (name.toLowerCase()) {
      case 'pro': return <Zap className="text-primary" />;
      case 'enterprise': return <Crown className="text-amber-500" />;
      default: return <Sparkles className="text-slate-400" />;
    }
  };

  return (
    <div className="space-y-12 animate-in fade-in duration-700 font-outfit">
      <div className="text-center max-w-2xl mx-auto">
        <h1 className="text-5xl font-bold text-slate-900 tracking-tight mb-4">
          Scale Your <span className="text-gradient italic">Business</span>
        </h1>
        <p className="text-lg text-slate-500 font-medium">
          Choose a plan that matches your current scale and ambitions. Switch or cancel anytime.
        </p>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-20">
          {plans.map((p, i) => (
            <motion.div
              key={p._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className={clsx(
                "bg-white p-10 rounded-[40px] shadow-premium border border-slate-50 flex flex-col relative group hover:scale-[1.02] transition-all duration-300",
                p.name === "Pro" ? "border-primary/20 ring-4 ring-primary/5" : ""
              )}
            >
              {p.name === "Pro" && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-6 py-2 bg-primary text-white text-xs font-bold uppercase tracking-widest rounded-full shadow-lg shadow-primary/30">
                  Most Popular
                </div>
              )}

              <div className="flex items-center justify-between mb-8">
                <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center group-hover:rotate-6 transition-transform">
                  {getIcon(p.name)}
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Monthly</p>
                    <span className="text-3xl font-bold text-slate-900">₹{(p.price || 0) / 100}</span>
                </div>
              </div>

              <div className="mb-10 flex-1">
                <h3 className="text-2xl font-bold text-slate-900 mb-2">{p.name}</h3>
                <p className="text-slate-500 text-sm font-medium leading-relaxed mb-8">{p.description}</p>

                <div className="space-y-4">
                  {[
                    "Unlimited Module Access",
                    "Real-time Intelligence",
                    "Advanced RBAC Controls",
                    "Cloud Sync Enabled"
                  ].map((feat, j) => (
                    <div key={j} className="flex items-center gap-3">
                      <CheckCircle2 size={18} className="text-emerald-500 shrink-0" />
                      <span className="text-sm font-medium text-slate-600">{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={() => handlePurchase(p)}
                className={clsx(
                  "w-full py-4 rounded-2xl font-bold flex items-center justify-center gap-2 group transition-all active:scale-95",
                  p.name === "Pro" ? "bg-primary text-white shadow-lg shadow-primary/20" : "bg-slate-50 text-slate-600 hover:bg-slate-100"
                )}
              >
                Get Started <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </button>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

function clsx(...classes) {
  return classes.filter(Boolean).join(" ");
}
