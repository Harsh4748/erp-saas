import React from "react";
import { Gavel, CheckCircle2, Scale, AlertCircle } from "lucide-react";

export default function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto py-12 px-6 font-outfit">
      <div className="text-center mb-16">
          <div className="w-20 h-20 bg-primary/10 text-primary rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-primary/5">
              <Gavel size={40} />
          </div>
          <h1 className="text-5xl font-bold text-slate-900 tracking-tight mb-4">Terms of Service</h1>
          <p className="text-lg text-slate-500 font-medium italic">Legal framework for using our ERP platform.</p>
      </div>

      <div className="space-y-12 bg-white p-12 rounded-[40px] shadow-premium border border-slate-50">
          <section>
              <div className="flex items-center gap-3 mb-4 text-primary">
                  <CheckCircle2 size={24} />
                  <h2 className="text-2xl font-bold text-slate-900">User Obligations</h2>
              </div>
              <p className="text-slate-600 leading-relaxed font-medium">
                  By using our platform, you agree to provide accurate information and use the system for lawful business purposes only. You are responsible for maintaining the confidentiality of your account credentials.
              </p>
          </section>

          <section>
              <div className="flex items-center gap-3 mb-4 text-primary">
                  <Scale size={24} />
                  <h2 className="text-2xl font-bold text-slate-900">Platform Usage</h2>
              </div>
              <p className="text-slate-600 leading-relaxed font-medium">
                  Our platform is provided "as is". While we strive for 99.9% uptime, we do not guarantee uninterrupted service. We reserve the right to modify or terminate services for any reason without notice at any time.
              </p>
          </section>

          <section>
              <div className="flex items-center gap-3 mb-4 text-primary">
                  <AlertCircle size={24} />
                  <h2 className="text-2xl font-bold text-slate-900">Subscription & Payments</h2>
              </div>
              <p className="text-slate-600 leading-relaxed font-medium">
                  Subscription fees are billed in advance on a monthly or annual basis and are non-refundable. Failure to pay may result in suspension of access to your organization dashboard.
              </p>
          </section>

          <div className="pt-10 border-t border-slate-100 mt-10">
              <p className="text-sm text-slate-400 font-medium">
                  Last Updated: May 15, 2026. For legal inquiries, contact legal@erpsaas.com
              </p>
          </div>
      </div>
    </div>
  );
}
