import { motion } from 'framer-motion';
import { User, Building2, Check, Sparkles } from 'lucide-react';

export function WhyUs() {
  return (
    <section id="why-us" className="py-24 bg-slate-50 dark:bg-slate-900/50 border-y border-slate-200 dark:border-slate-800 scroll-mt-20 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="inline-flex items-center gap-1.5 text-xs uppercase font-extrabold tracking-widest text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-950/60 px-3.5 py-1.5 rounded-full border border-primary-200/70 dark:border-primary-800/70 mb-4">
            <Sparkles size={12} />
            The Value of Time
          </span>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
            A Win-Win Ecosystem for Visitors &amp; Enterprises
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-base sm:text-lg mt-4">
            Customers reclaim hours of their day while organizations achieve predictable counter operations.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          {/* For Users Card */}
          <motion.div
            initial={{ opacity: 0, x: -25 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 overflow-hidden shadow-sm hover:shadow-xl transition-all"
          >
            <div className="h-1.5 w-full bg-gradient-to-r from-primary-500 to-purple-600" />
            <div className="p-8 sm:p-10">
              <div className="flex items-center gap-4 mb-8 pb-5 border-b border-slate-100 dark:border-slate-800">
                <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-purple-600 text-white rounded-2xl flex items-center justify-center shadow-md">
                  <User size={22} />
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-primary-600 dark:text-primary-400">Everyday Citizens</span>
                  <h3 className="text-2xl font-black text-slate-900 dark:text-white">For Visitors &amp; Users</h3>
                </div>
              </div>

              <ul className="space-y-5">
                {[
                  ['No More Standing in Line', 'Skip the physical queue entirely. Wait comfortably from home, your office, or your car.'],
                  ['Predictable Schedules', 'Know exactly when your turn begins. Plan your day around confirmed time slots.'],
                  ['60-Second Mobile Flow', 'Discover nearby providers, reserve a slot, and validate with QR in under one minute.'],
                ].map(([title, desc]) => (
                  <li key={title} className="flex gap-3.5 p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                    <div className="w-6 h-6 rounded-lg bg-emerald-100 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                      <Check size={14} />
                    </div>
                    <div>
                      <h4 className="font-bold text-base text-slate-900 dark:text-white mb-1">{title}</h4>
                      <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{desc}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>

          {/* For Organizations Card */}
          <motion.div
            initial={{ opacity: 0, x: 25 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 overflow-hidden shadow-sm hover:shadow-xl transition-all"
          >
            <div className="h-1.5 w-full bg-gradient-to-r from-[#E48100] to-[#EF4444]" />
            <div className="p-8 sm:p-10">
              <div className="flex items-center gap-4 mb-8 pb-5 border-b border-slate-100 dark:border-slate-800">
                <div className="w-12 h-12 bg-gradient-to-br from-[#E48100] to-[#EF4444] text-white rounded-2xl flex items-center justify-center shadow-md">
                  <Building2 size={22} />
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#E48100]">Enterprise Operations</span>
                  <h3 className="text-2xl font-black text-slate-900 dark:text-white">For Organizations</h3>
                </div>
              </div>

              <ul className="space-y-5">
                {[
                  ['Streamlined Foot Traffic', 'Eliminate overcrowded lobbies and waiting areas for a calmer, more professional environment.'],
                  ['Precision Resource Allocation', 'Predict demand accurately and allocate counter staff based on confirmed bookings.'],
                  ['Higher Customer Satisfaction', 'Respect visitor time — dramatically boost NPS, Google reviews, and customer loyalty.'],
                  ['Peak-Hour Telemetry', 'Unlock actionable analytics on peak demand, average service times, and counter efficiency.'],
                ].map(([title, desc]) => (
                  <li key={title} className="flex gap-3.5 p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                    <div className="w-6 h-6 rounded-lg bg-amber-100 dark:bg-amber-950/70 text-[#E48100] flex items-center justify-center shrink-0 mt-0.5">
                      <Check size={14} />
                    </div>
                    <div>
                      <h4 className="font-bold text-base text-slate-900 dark:text-white mb-1">{title}</h4>
                      <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{desc}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
