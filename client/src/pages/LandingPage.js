import React from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { 
  Rocket, 
  CheckCircle2, 
  Zap, 
  ShieldCheck, 
  ChevronRight,
  Layers,
  Globe,
  Users
} from "lucide-react";

export default function LandingPage() {
  const plans = [
    {
      name: "Free",
      price: "₹0",
      description: "Perfect for exploring the platform",
      features: ["Up to 3 Modules", "Basic Analytics", "5 Users", "Standard Support"],
      color: "bg-slate-100",
      textColor: "text-slate-600",
      buttonColor: "btn-secondary"
    },
    {
      name: "Pro",
      price: "₹999",
      description: "Everything you need to scale",
      features: ["Unlimited Modules", "Advanced Analytics", "50 Users", "Priority Support", "Custom Workflows"],
      color: "bg-primary/10",
      textColor: "text-primary",
      buttonColor: "btn-primary",
      featured: true
    },
    {
      name: "Enterprise",
      price: "Custom",
      description: "Built for massive organizations",
      features: ["White Labeling", "Custom Integration", "Unlimited Users", "24/7 Dedicated Support", "SLA Guarantee"],
      color: "bg-slate-900",
      textColor: "text-white",
      buttonColor: "bg-white text-slate-900 hover:bg-slate-100"
    }
  ];

  return (
    <div className="min-h-screen bg-[#f8fafc] font-outfit overflow-x-hidden">
      {/* Hero Section */}
      <section className="relative pt-20 pb-32 px-6">
        <div className="absolute inset-0 z-0">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[1000px] bg-primary/5 rounded-full blur-[120px]" />
        </div>

        <div className="max-w-7xl mx-auto relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full shadow-premium border border-slate-100 text-sm font-bold text-primary mb-8 animate-bounce-subtle">
              <Zap size={16} />
              <span>The Future of ERP is Dynamic</span>
            </div>
            
            <h1 className="text-6xl md:text-7xl font-bold text-slate-900 tracking-tight leading-tight mb-8">
              Build Your Business <br />
              <span className="text-gradient italic">Without Boundaries</span>
            </h1>
            
            <p className="text-xl text-slate-500 max-w-3xl mx-auto mb-10 leading-relaxed font-medium">
              A highly flexible, multi-tenant ERP SaaS platform that allows you to build custom modules, automate workflows, and scale your business with real-time intelligence.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link 
                to="/register" 
                className="btn-primary py-4 px-10 text-lg group"
              >
                Start Your Journey <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link 
                to="/login" 
                className="btn-secondary py-4 px-10 text-lg"
              >
                Live Demo
              </Link>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.3 }}
            className="mt-20 relative"
          >
            <div className="bg-white p-2 rounded-[40px] shadow-2xl border border-slate-100 max-w-5xl mx-auto overflow-hidden">
                <img 
                  src="https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=2426" 
                  alt="Dashboard Preview" 
                  className="rounded-[32px] w-full h-auto"
                />
            </div>
            <div className="absolute -z-10 -bottom-10 -left-10 w-64 h-64 bg-secondary/20 rounded-full blur-3xl animate-pulse" />
            <div className="absolute -z-10 -top-10 -right-10 w-64 h-64 bg-primary/20 rounded-full blur-3xl animate-pulse" />
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-32 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">Everything You Need</h2>
            <p className="text-slate-500 font-medium">Powering businesses of all sizes with cutting-edge tools.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {[
              { icon: Layers, title: "Dynamic Builder", desc: "Create custom modules with drag-and-drop ease. No coding required." },
              { icon: Zap, title: "Real-time Sync", desc: "Socket.io powered notifications and live updates across your team." },
              { icon: ShieldCheck, title: "Granular RBAC", desc: "Enterprise-grade permissions to keep your data secure and organized." },
              { icon: Globe, title: "Multi-Tenancy", desc: "Isolate data securely between multiple organizations on a single platform." },
              { icon: Users, title: "Team Collaboration", desc: "Assign tasks, track progress, and communicate seamlessly in one place." },
              { icon: Rocket, title: "High Scale", desc: "Built on MERN stack to handle thousands of requests per second." }
            ].map((f, i) => (
              <div key={i} className="p-8 rounded-3xl border border-slate-50 hover:border-primary/20 hover:shadow-premium transition-all group">
                <div className="w-12 h-12 bg-slate-50 text-slate-600 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-primary group-hover:text-white transition-colors">
                  <f.icon size={24} />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">{f.title}</h3>
                <p className="text-slate-500 font-medium leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-32 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">Simple, Transparent Pricing</h2>
            <p className="text-slate-500 font-medium">Choose the plan that fits your business needs.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {plans.map((plan, i) => (
              <motion.div
                key={i}
                whileHover={{ y: -10 }}
                className={clsx(
                  "p-10 rounded-[40px] shadow-premium border border-slate-100 flex flex-col relative overflow-hidden",
                  plan.name === "Enterprise" ? "bg-slate-900 text-white" : "bg-white"
                )}
              >
                {plan.featured && (
                  <div className="absolute top-6 right-6 px-4 py-1.5 bg-primary text-white text-[10px] font-bold uppercase tracking-widest rounded-full">
                    Recommended
                  </div>
                )}
                
                <div className="mb-8">
                  <h3 className={clsx("text-xl font-bold mb-2", plan.textColor)}>{plan.name}</h3>
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-bold tracking-tight">{plan.price}</span>
                    {plan.price !== "Custom" && <span className="text-slate-400 font-bold">/month</span>}
                  </div>
                  <p className="mt-4 text-slate-400 font-medium text-sm">{plan.description}</p>
                </div>

                <div className="space-y-4 mb-10 flex-1">
                  {plan.features.map((feat, j) => (
                    <div key={j} className="flex items-center gap-3">
                      <CheckCircle2 size={18} className="text-emerald-500 shrink-0" />
                      <span className={clsx("text-sm font-medium", plan.name === "Enterprise" ? "text-slate-300" : "text-slate-600")}>
                        {feat}
                      </span>
                    </div>
                  ))}
                </div>

                <Link 
                  to="/register" 
                  className={clsx(
                    "w-full py-4 rounded-2xl font-bold text-center transition-all shadow-lg active:scale-95",
                    plan.buttonColor
                  )}
                >
                  Get Started
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-20 px-6 border-t border-slate-100 bg-white">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-2xl flex items-center justify-center text-white">
              <Layers size={24} />
            </div>
            <span className="text-xl font-bold text-slate-800">ERP SaaS</span>
          </div>
          <div className="flex gap-10 text-slate-400 font-bold text-sm">
            <Link to="/privacy" className="hover:text-primary transition-colors">Privacy</Link>
            <Link to="/terms" className="hover:text-primary transition-colors">Terms</Link>
            <Link to="/documentation" className="hover:text-primary transition-colors">Documentation</Link>
            <Link to="/contact" className="hover:text-primary transition-colors">Contact</Link>
          </div>
          <p className="text-slate-400 text-sm font-medium">
            &copy; 2026 ERP SaaS. Built for winners.
          </p>
        </div>
      </footer>
    </div>
  );
}

function clsx(...classes) {
  return classes.filter(Boolean).join(" ");
}
