import { motion } from 'framer-motion';
import { Clock, Map, QrCode, Bell, BarChart3, Sparkles } from 'lucide-react';

export function Features() {
  return (
    <section id="features" className="py-24 bg-white dark:bg-[#0B1120] relative overflow-hidden scroll-mt-20 transition-colors duration-300">
      {/* Subtle architectural background grid */}
      <div className="absolute inset-0 bg-eff-grid opacity-30 [mask-image:radial-gradient(ellipse_70%_70%_at_50%_50%,#000_50%,transparent_100%)] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="inline-flex items-center gap-1.5 text-xs uppercase font-extrabold tracking-widest text-[#E48100] bg-amber-50 dark:bg-amber-950/50 px-3.5 py-1.5 rounded-full border border-amber-200/70 dark:border-amber-800/70 mb-4">
            <Sparkles size={12} />
            Why Businesses Choose Us
          </span>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
            Advanced Technical Capabilities
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-base sm:text-lg mt-4">
            Built on Efficacious's enterprise-grade cloud architecture for zero-latency synchronization and verified security.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Card 1: Real-Time Slot Visibility (Wide 2 cols) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="col-span-1 md:col-span-2 rounded-3xl p-8 bg-slate-900 dark:bg-slate-900/90 border border-slate-800 text-white relative overflow-hidden flex flex-col justify-between min-h-[250px] shadow-xl group"
          >
            <div className="absolute -right-12 -top-12 w-56 h-56 bg-primary-600/20 blur-3xl rounded-full pointer-events-none" />
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="max-w-md">
                <div className="w-12 h-12 rounded-2xl bg-primary-500/20 border border-primary-400/30 flex items-center justify-center text-primary-400 mb-5">
                  <Clock size={24} />
                </div>
                <h3 className="text-2xl font-extrabold mb-2">Real-Time Slot Visibility</h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Sub-second WebSocket and API syncing ensures visitors only see true available counters — eliminating double-bookings completely.
                </p>
              </div>

              {/* Animated Live Slot Matrix Preview */}
              <div className="grid grid-cols-2 gap-2.5 shrink-0">
                {[
                  { time: '10:30 AM', status: 'Available', active: true },
                  { time: '11:00 AM', status: 'Booked', active: false },
                  { time: '11:30 AM', status: 'Available', active: true },
                  { time: '12:00 PM', status: '2 Left', active: true },
                ].map((slot) => (
                  <div
                    key={slot.time}
                    className={`px-3.5 py-2.5 rounded-xl border text-xs ${
                      slot.active
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                        : 'bg-slate-800/80 border-slate-700 text-slate-500'
                    }`}
                  >
                    <p className="font-bold">{slot.time}</p>
                    <p className="text-[10px] flex items-center gap-1 mt-0.5">
                      {slot.active && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />}
                      {slot.status}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Card 2: GPS Tracking with Animated Radar Ping */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="rounded-3xl p-8 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white relative overflow-hidden flex flex-col justify-between min-h-[250px] hover:border-sky-400/50 transition-all"
          >
            <div className="relative z-10">
              <div className="relative w-12 h-12 rounded-2xl bg-sky-100 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 flex items-center justify-center mb-5">
                <span className="absolute inset-0 rounded-2xl border-2 border-sky-400/50 animate-ping opacity-30" />
                <Map size={24} />
              </div>
              <h3 className="text-xl font-extrabold mb-2">Smart GPS Discovery</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Automatically locate partnered branches nearby and calculate real-time arrival windows from live user coordinates.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-sky-600 dark:text-sky-400">
              <span>Live Distance Sync</span>
              <span className="font-mono">~450m</span>
            </div>
          </motion.div>

          {/* Card 3: Secure QR Scanning with Animated Laser Beam */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="rounded-3xl p-8 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white relative overflow-hidden flex flex-col justify-between min-h-[250px] hover:border-emerald-400/50 transition-all"
          >
            <div className="relative z-10">
              <div className="relative w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-5 overflow-hidden">
                <QrCode size={24} />
                <div className="absolute left-1 right-1 h-0.5 bg-emerald-500 shadow-[0_0_6px_#10b981] animate-qr-scan" />
              </div>
              <h3 className="text-xl font-extrabold mb-2">Cryptographic QR Passes</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Tamper-proof QR entry tokens validated instantly at lobby kiosks or staff tablets — zero paper tickets needed.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-emerald-600 dark:text-emerald-400">
              <span>256-bit Signed Check-In</span>
              <span>&lt; 0.5s</span>
            </div>
          </motion.div>

          {/* Card 4: Automated Reminders */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="rounded-3xl p-8 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white relative overflow-hidden flex flex-col justify-between min-h-[250px] hover:border-amber-400/50 transition-all"
          >
            <div className="relative z-10">
              <motion.div
                animate={{ rotate: [0, -10, 10, -8, 8, 0] }}
                transition={{ duration: 2.5, repeat: Infinity, repeatDelay: 2 }}
                className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-950/60 text-[#E48100] flex items-center justify-center mb-5"
              >
                <Bell size={24} />
              </motion.div>
              <h3 className="text-xl font-extrabold mb-2">Automated Smart Alerts</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Automated push notifications and SMS reminders notify customers precisely when to head in, slashing no-shows.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-[#E48100]">
              <span>Push + SMS Delivery</span>
              <span>99.8%</span>
            </div>
          </motion.div>

          {/* Card 5: Dashboard Analytics with Animated Live Bars */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.25 }}
            className="rounded-3xl p-8 bg-gradient-to-br from-primary-600 to-indigo-700 text-white relative overflow-hidden flex flex-col justify-between min-h-[250px] shadow-xl shadow-primary-500/20"
          >
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-5">
                <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur-sm flex items-center justify-center text-white">
                  <BarChart3 size={24} />
                </div>
                {/* Animated live telemetry bars */}
                <div className="flex items-end gap-1.5 h-8">
                  {[40, 75, 55, 95, 70].map((h, idx) => (
                    <motion.div
                      key={idx}
                      animate={{ height: [`${h * 0.5}%`, `${h}%`, `${h * 0.65}%`] }}
                      transition={{ duration: 2, repeat: Infinity, delay: idx * 0.2, ease: 'easeInOut' }}
                      className="w-2 bg-white/70 rounded-full"
                    />
                  ))}
                </div>
              </div>
              <h3 className="text-xl font-extrabold mb-2">Executive Analytics</h3>
              <p className="text-sm text-white/85 leading-relaxed">
                Track peak hour load, counter throughput, average waiting time, and staff KPIs across every branch in real time.
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
