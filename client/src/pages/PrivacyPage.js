import React from "react";
import { Shield, Lock, Eye, FileText } from "lucide-react";

export default function PrivacyPage() {
  return (
    <div className="max-w-4xl mx-auto py-12 px-6 font-outfit">
      <div className="text-center mb-16">
          <div className="w-20 h-20 bg-primary/10 text-primary rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-primary/5">
              <Shield size={40} />
          </div>
          <h1 className="text-5xl font-bold text-slate-900 tracking-tight mb-4">Privacy Policy</h1>
          <p className="text-lg text-slate-500 font-medium italic">Your data security is our top priority.</p>
      </div>

      <div className="space-y-12 bg-white p-12 rounded-[40px] shadow-premium border border-slate-50">
          <section>
              <div className="flex items-center gap-3 mb-4 text-primary">
                  <Eye size={24} />
                  <h2 className="text-2xl font-bold text-slate-900">Data Collection</h2>
              </div>
              <p className="text-slate-600 leading-relaxed font-medium">
                  We collect minimal data necessary to provide our ERP services. This includes your company name, email address, and the data you explicitly input into the modules you build. We do not sell your data to third parties.
              </p>
          </section>

          <section>
              <div className="flex items-center gap-3 mb-4 text-primary">
                  <Lock size={24} />
                  <h2 className="text-2xl font-bold text-slate-900">Security Protocols</h2>
              </div>
              <p className="text-slate-600 leading-relaxed font-medium">
                  All data is encrypted in transit and at rest using enterprise-grade AES-256 encryption. We use industry-standard security measures to prevent unauthorized access, disclosure, or alteration of your information.
              </p>
          </section>

          <section>
              <div className="flex items-center gap-3 mb-4 text-primary">
                  <FileText size={24} />
                  <h2 className="text-2xl font-bold text-slate-900">GDPR Compliance</h2>
              </div>
              <p className="text-slate-600 leading-relaxed font-medium">
                  We are fully GDPR compliant. You have the right to export your data, request deletion, or update your information at any time through the organization dashboard.
              </p>
          </section>

          <div className="pt-10 border-t border-slate-100 mt-10">
              <p className="text-sm text-slate-400 font-medium">
                  Last Updated: May 15, 2026. For any privacy-related queries, contact us at privacy@erpsaas.com
              </p>
          </div>
      </div>
    </div>
  );
}
