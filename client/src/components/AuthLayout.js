import React from 'react';
import { motion } from 'framer-motion';
import { Layers } from 'lucide-react';

const AuthLayout = ({ children, title, subtitle }) => {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 font-outfit overflow-hidden relative">
      {/* Dynamic Background Elements */}
      <div className="absolute inset-0 z-0">
        <motion.div 
          animate={{ 
            scale: [1, 1.2, 1],
            rotate: [0, 90, 0]
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute -top-[20%] -left-[10%] w-[60%] h-[60%] bg-blue-400/10 rounded-full blur-[120px]" 
        />
        <motion.div 
          animate={{ 
            scale: [1.2, 1, 1.2],
            rotate: [0, -90, 0]
          }}
          transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
          className="absolute -bottom-[20%] -right-[10%] w-[60%] h-[60%] bg-indigo-400/10 rounded-full blur-[120px]" 
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="w-full max-w-[440px] relative z-10"
      >
        <div className="text-center mb-10">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-[24px] flex items-center justify-center text-white shadow-2xl shadow-blue-500/30 mx-auto mb-6 animate-float">
                <Layers size={32} />
            </div>
            <h1 className="text-4xl font-bold text-slate-900 tracking-tight mb-3 italic">
              {title}
            </h1>
            <p className="text-slate-400 font-medium">{subtitle}</p>
        </div>

        <div className="bg-white/70 backdrop-blur-2xl p-10 rounded-[40px] shadow-2xl border border-white/50 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-indigo-600" />
          {children}
        </div>
        
        <p className="text-center mt-10 text-slate-400 text-sm font-medium">
            &copy; 2026 ERP SaaS. Built for scale.
        </p>
      </motion.div>
    </div>
  );
};

export default AuthLayout;
