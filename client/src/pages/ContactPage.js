import React from "react";
import { Mail, MessageSquare, MapPin, Phone, Send } from "lucide-react";

export default function ContactPage() {
  return (
    <div className="max-w-6xl mx-auto py-12 px-6 font-outfit">
      <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-slate-900 tracking-tight mb-4">Get in <span className="text-primary italic">Touch</span></h1>
          <p className="text-lg text-slate-500 font-medium">Have a question? We're here to help you scale.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Contact Form */}
          <div className="bg-white p-10 rounded-[40px] shadow-premium border border-slate-50">
              <form className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                          <label className="text-sm font-bold text-slate-600">Full Name</label>
                          <input type="text" className="premium-input" placeholder="John Doe" />
                      </div>
                      <div className="space-y-2">
                          <label className="text-sm font-bold text-slate-600">Email Address</label>
                          <input type="email" className="premium-input" placeholder="john@example.com" />
                      </div>
                  </div>
                  <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-600">Subject</label>
                      <select className="premium-input">
                          <option>General Inquiry</option>
                          <option>Technical Support</option>
                          <option>Billing Question</option>
                          <option>Partnership</option>
                      </select>
                  </div>
                  <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-600">Message</label>
                      <textarea className="premium-input min-h-[150px]" placeholder="How can we help?"></textarea>
                  </div>
                  <button className="btn-primary w-full py-4 text-lg">
                      Send Message <Send size={20} />
                  </button>
              </form>
          </div>

          {/* Info */}
          <div className="space-y-8">
              <div className="bg-slate-900 text-white p-10 rounded-[40px] shadow-2xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                  <h3 className="text-2xl font-bold mb-8 flex items-center gap-2">
                      <MessageSquare className="text-primary" />
                      Contact Information
                  </h3>
                  <div className="space-y-8">
                      <div className="flex items-start gap-4">
                          <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center shrink-0">
                              <Mail size={24} className="text-primary" />
                          </div>
                          <div>
                              <p className="text-slate-400 text-sm font-medium">Email Us</p>
                              <p className="text-lg font-bold">support@erpsaas.com</p>
                          </div>
                      </div>
                      <div className="flex items-start gap-4">
                          <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center shrink-0">
                              <Phone size={24} className="text-primary" />
                          </div>
                          <div>
                              <p className="text-slate-400 text-sm font-medium">Call Us</p>
                              <p className="text-lg font-bold">+91 98765 43210</p>
                          </div>
                      </div>
                      <div className="flex items-start gap-4">
                          <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center shrink-0">
                              <MapPin size={24} className="text-primary" />
                          </div>
                          <div>
                              <p className="text-slate-400 text-sm font-medium">Visit Us</p>
                              <p className="text-lg font-bold">Digital Park, Silicon Valley, MH, India</p>
                          </div>
                      </div>
                  </div>
              </div>

              <div className="bg-primary/10 p-8 rounded-[40px] border border-primary/20">
                  <h4 className="text-primary font-bold mb-2">24/7 Support</h4>
                  <p className="text-slate-600 text-sm font-medium">
                      Our dedicated support team is available around the clock to assist you with any technical or billing queries.
                  </p>
              </div>
          </div>
      </div>
    </div>
  );
}
