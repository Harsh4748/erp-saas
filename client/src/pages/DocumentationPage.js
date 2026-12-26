import React from "react";
import { Book, Code, Search, Rocket, ChevronRight, Zap, Layers, Shield, MessageSquare } from "lucide-react";

export default function DocumentationPage() {
  const categories = [
    { icon: Rocket, title: "Getting Started", desc: "Learn the basics of setting up your organization." },
    { icon: Layers, title: "Module Builder", desc: "How to create and customize dynamic modules." },
    { icon: Zap, title: "Workflows", desc: "Automating tasks and real-time notifications." },
    { icon: Shield, title: "Permissions", desc: "Managing roles and granular access control." },
    { icon: Code, title: "API Reference", desc: "Technical documentation for developers." },
    { icon: Book, title: "Best Practices", desc: "Tips for scaling your ERP effectively." }
  ];

  return (
    <div className="max-w-6xl mx-auto py-12 px-6 font-outfit">
      <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-slate-900 tracking-tight mb-6">How can we <span className="text-primary italic">Help?</span></h1>
          <div className="relative max-w-2xl mx-auto">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400" size={24} />
              <input 
                type="text" 
                placeholder="Search for guides, API reference, or features..." 
                className="w-full pl-16 pr-8 py-5 bg-white border border-slate-100 rounded-[24px] shadow-premium outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
              />
          </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-20">
          {categories.map((cat, i) => (
              <div key={i} className="bg-white p-8 rounded-[40px] shadow-premium border border-slate-50 hover:scale-[1.02] transition-all cursor-pointer group">
                  <div className="w-14 h-14 bg-slate-50 text-slate-600 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-primary group-hover:text-white transition-colors">
                      <cat.icon size={28} />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-2">{cat.title}</h3>
                  <p className="text-slate-500 text-sm font-medium leading-relaxed mb-6">{cat.desc}</p>
                  <div className="flex items-center gap-1 text-primary font-bold text-sm">
                      Learn more <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
                  </div>
              </div>
          ))}
      </div>

      <div className="bg-slate-900 text-white p-12 rounded-[50px] shadow-2xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-10">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2" />
          <div className="relative z-10 max-w-xl">
              <h2 className="text-3xl font-bold mb-4">Still have questions?</h2>
              <p className="text-slate-400 text-lg mb-8">Our community and support team are always ready to help you solve your technical challenges.</p>
              <div className="flex flex-wrap gap-4">
                  <button className="px-8 py-4 bg-white text-slate-900 font-bold rounded-2xl hover:bg-slate-100 transition-all">Join Discord</button>
                  <button className="px-8 py-4 bg-primary text-white font-bold rounded-2xl hover:bg-primary-dark transition-all">Submit a Ticket</button>
              </div>
          </div>
          <div className="relative z-10">
              <div className="w-32 h-32 bg-white/5 rounded-full flex items-center justify-center animate-float">
                  <MessageSquare size={48} className="text-primary" />
              </div>
          </div>
      </div>
    </div>
  );
}
