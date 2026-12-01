import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, MapPin, Sparkles, ArrowRight } from 'lucide-react';
import { AppleLogo, GooglePlayLogo } from './StoreIcons';
import { sendEmailNotification } from '../../../../utils/sendMail';

export function Contact() {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    company: '',
    message: ''
  });
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [submittedData, setSubmittedData] = useState<{ name: string; email: string; company?: string } | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.id]: e.target.value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('submitting');
    setErrorMessage('');

    try {
      const fullName = `${formData.firstName} ${formData.lastName}`.trim() || formData.firstName;
      const result = await sendEmailNotification({
        type: 'product_contact',
        product: 'eSmart Queue (Token & Queue Management)',
        name: fullName,
        email: formData.email.trim(),
        company: formData.company.trim(),
        subject: `Queue Management Inquiry - ${formData.company.trim() || fullName}`,
        message: formData.message.trim(),
      });

      if (result.success) {
        setSubmittedData({
          name: fullName,
          email: formData.email.trim(),
          company: formData.company.trim(),
        });
        setStatus('success');
        setFormData({ firstName: '', lastName: '', email: '', company: '', message: '' });
      } else {
        setStatus('error');
        setErrorMessage(result.error || 'Unable to deliver message right now. Please email us directly at info@efficacious.co.in');
      }
    } catch (error) {
      console.error('Queue contact submission error:', error);
      setStatus('error');
      setErrorMessage('Unable to connect to mail server. Please email us directly at info@efficacious.co.in');
    }
  };

  return (
    <section id="contact" className="py-24 bg-white dark:bg-[#0B1120] text-slate-600 dark:text-slate-300 scroll-mt-20 transition-colors duration-300 relative overflow-hidden">
      <div className="absolute inset-0 bg-eff-grid opacity-25 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 items-start">
          {/* Contact Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <span className="inline-flex items-center gap-1.5 text-xs uppercase font-extrabold tracking-widest text-[#E48100] bg-amber-50 dark:bg-amber-950/50 px-3.5 py-1.5 rounded-full border border-amber-200/70 dark:border-amber-800/70 mb-4">
              <Sparkles size={12} />
              Get Started
            </span>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-black text-slate-900 dark:text-white tracking-tight mb-4">
              Ready to Eliminate the Queue?
            </h2>
            <p className="text-slate-600 dark:text-slate-400 mb-10 text-base sm:text-lg leading-relaxed">
              Connect with our engineering team at Efficacious to schedule a personalized walkthrough, discuss branch onboarding, or integrate e-Smart Queue into your workflow.
            </p>

            <div className="space-y-6 mb-10">
              <div className="flex items-start gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800">
                <div className="w-12 h-12 bg-primary-50 dark:bg-primary-950/60 rounded-xl flex items-center justify-center shrink-0">
                  <Mail className="text-primary-600 dark:text-primary-400 w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white text-base mb-0.5">Email Us Directly</h4>
                  <a href="mailto:info@efficacious.co.in" className="text-slate-500 dark:text-slate-400 hover:text-primary-600 text-sm">
                    info@efficacious.co.in
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800">
                <div className="w-12 h-12 bg-amber-50 dark:bg-amber-950/60 rounded-xl flex items-center justify-center shrink-0">
                  <MapPin className="text-[#E48100] w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white text-base mb-0.5">Headquarters</h4>
                  <p className="text-slate-500 dark:text-slate-400 text-sm">New Panvel, Navi Mumbai, Maharashtra, India</p>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-slate-200 dark:border-slate-800">
              <h4 className="text-xs font-extrabold uppercase tracking-widest text-slate-400 mb-4">Download the Mobile App</h4>
              <div className="flex flex-wrap gap-3">
                <a
                  href="https://apps.apple.com/ph/app/e-smart-queue/id6784201811"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 px-5 py-3 bg-slate-900 dark:bg-white text-white dark:text-slate-950 rounded-xl font-bold text-sm shadow-sm hover:scale-[1.02] transition-transform"
                >
                  <AppleLogo className="w-[18px] h-[18px]" />
                  App Store
                </a>
                <a
                  href="https://play.google.com/store/apps/details?id=com.efficacious.esmartqueue"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 px-5 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white rounded-xl font-bold text-sm shadow-sm hover:border-primary-400 transition-colors"
                >
                  <GooglePlayLogo className="w-[18px] h-[18px]" />
                  Google Play
                </a>
              </div>
            </div>
          </motion.div>

          {/* Contact Form Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-xl overflow-hidden"
          >
            <div className="h-1.5 w-full bg-gradient-to-r from-[#7C40ED] via-[#E48100] to-[#EF4444]" />
            <div className="p-8 md:p-10">
              <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-6">Partner with Us</h3>

              {status === 'success' ? (
                <div className="bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 p-6 sm:p-8 rounded-2xl border border-emerald-200 dark:border-emerald-800">
                  <h4 className="font-bold text-xl mb-2 text-emerald-950 dark:text-white">Request Sent Successfully!</h4>
                  <p className="text-sm mb-4 leading-relaxed">
                    Thank you, <strong>{submittedData?.name}</strong>. A confirmation email has been sent to <strong>{submittedData?.email}</strong>.
                  </p>
                  <div className="bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 p-4 rounded-xl text-xs text-amber-900 dark:text-amber-200 mb-5 text-left">
                    <p className="font-bold mb-1">Please wait, our team will contact you soon!</p>
                    <p className="leading-relaxed">
                      A queue management specialist from Efficacious will reach out to <strong>{submittedData?.email}</strong> shortly.
                    </p>
                  </div>
                  <button
                    onClick={() => setStatus('idle')}
                    className="px-5 py-2.5 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700 transition-colors cursor-pointer"
                  >
                    Send another request
                  </button>
                </div>
              ) : (
                <form className="space-y-5" onSubmit={handleSubmit}>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label htmlFor="firstName" className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">First Name</label>
                      <input required value={formData.firstName} onChange={handleChange} type="text" id="firstName" className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all text-sm" placeholder="Jane" />
                    </div>
                    <div className="space-y-1.5">
                      <label htmlFor="lastName" className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Last Name</label>
                      <input required value={formData.lastName} onChange={handleChange} type="text" id="lastName" className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all text-sm" placeholder="Doe" />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="email" className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Work Email</label>
                    <input required value={formData.email} onChange={handleChange} type="email" id="email" className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all text-sm" placeholder="jane@company.com" />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="company" className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Company / Organization</label>
                    <input required value={formData.company} onChange={handleChange} type="text" id="company" className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all text-sm" placeholder="Acme Corp" />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="message" className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">How can we help?</label>
                    <textarea required value={formData.message} onChange={handleChange} id="message" rows={4} className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all resize-none text-sm" placeholder="Tell us about your organization's needs..."></textarea>
                  </div>

                  {status === 'error' && (
                    <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm font-medium">
                      {errorMessage || 'Failed to send request. Please email us directly at info@efficacious.co.in.'}
                    </div>
                  )}

                  <button
                    disabled={status === 'submitting'}
                    type="submit"
                    className="w-full px-8 py-4 text-sm sm:text-base font-bold text-white bg-gradient-to-r from-[#7C40ED] via-[#8B5CF6] to-[#E48100] rounded-xl hover:shadow-lg hover:shadow-primary-500/25 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <span>{status === 'submitting' ? 'Delivering to info@efficacious.co.in...' : 'Submit Inquiry'}</span>
                    <ArrowRight size={17} />
                  </button>
                  <p className="text-center text-xs text-slate-400">Delivered directly to Efficacious Team (info@efficacious.co.in)</p>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
