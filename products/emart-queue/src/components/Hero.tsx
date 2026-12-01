import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight, Building2, QrCode, MapPin,
  Clock, Bell, CheckCircle2, Sparkles, ShieldCheck
} from 'lucide-react';
import { AppleLogo, GooglePlayLogo } from './StoreIcons';

const QUEUE_SIMULATION_STEPS = [
  {
    step: '01',
    status: 'DISCOVERING NEARBY',
    title: 'Geolocation Discovery',
    subtitle: '3 verified partner counters found within 450m',
    token: 'SCANNING',
    eta: 'Live GPS',
    badge: 'Panvel Sector 1 • Active',
    progress: 25,
    accent: 'from-sky-500 to-indigo-600',
  },
  {
    step: '02',
    status: 'SLOT RESERVED',
    title: 'Instant Slot Booking',
    subtitle: 'Slot locked for 11:00 AM – 11:30 AM window',
    token: '#A-104',
    eta: '12 mins',
    badge: 'Zero Lobby Wait',
    progress: 55,
    accent: 'from-primary-500 to-purple-600',
  },
  {
    step: '03',
    status: 'SMART QUEUE ALERT',
    title: 'Automated Queue Alert',
    subtitle: '2 customers ahead • Depart now for on-time entry',
    token: '#A-104',
    eta: '4 mins',
    badge: 'Push + SMS Sent',
    progress: 82,
    accent: 'from-amber-500 to-orange-600',
  },
  {
    step: '04',
    status: 'QR CHECK-IN VERIFIED',
    title: 'Instant Gate Check-In',
    subtitle: 'Encrypted QR scanned at reception counter',
    token: 'VERIFIED',
    eta: '0 min wait',
    badge: 'Served Immediately',
    progress: 100,
    accent: 'from-emerald-500 to-teal-600',
  },
];

export function Hero() {
  const [simIndex, setSimIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setSimIndex((prev) => (prev + 1) % QUEUE_SIMULATION_STEPS.length);
    }, 2800);
    return () => clearInterval(timer);
  }, []);

  const activeSim = QUEUE_SIMULATION_STEPS[simIndex];

  return (
    <section className="relative min-h-screen flex items-center overflow-hidden bg-slate-50 dark:bg-[#0B1120] pt-24 pb-16 transition-colors duration-300">
      {/* Animated Architectural Grid & Dot Patterns (Matches Main Website) */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0 bg-eff-grid animate-grid-drift [mask-image:radial-gradient(ellipse_75%_65%_at_50%_20%,#000_60%,transparent_100%)]" />
        <div className="absolute inset-0 bg-eff-dots opacity-50 [mask-image:radial-gradient(ellipse_60%_60%_at_75%_40%,#000_40%,transparent_100%)]" />

        {/* Ambient Glowing Orbs */}
        <motion.div
          animate={{ opacity: [0.28, 0.48, 0.28], scale: [1, 1.15, 1] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-24 left-1/4 w-[520px] h-[520px] bg-primary-500/20 dark:bg-primary-600/20 blur-[130px] rounded-full mix-blend-multiply dark:mix-blend-screen"
        />
        <motion.div
          animate={{ opacity: [0.22, 0.42, 0.22], scale: [1, 1.12, 1] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
          className="absolute bottom-0 right-1/5 w-[500px] h-[500px] bg-amber-400/20 dark:bg-[#E48100]/15 blur-[130px] rounded-full mix-blend-multiply dark:mix-blend-screen"
        />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* ── Left Column: Editorial Messaging ── */}
          <div className="lg:col-span-6 text-left">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/80 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80 backdrop-blur-md shadow-xs mb-6"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                An <span className="text-[#E48100]">Efficacious</span> Platform
              </span>
              <span className="text-slate-300 dark:text-slate-600">•</span>
              <span className="text-xs font-bold text-primary-600 dark:text-primary-400">
                Smart Queue OS
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-5xl sm:text-6xl lg:text-7xl font-black tracking-tight text-slate-900 dark:text-white leading-[1.06] mb-6"
            >
              Queue Less, <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#7C40ED] via-[#E48100] to-[#EF4444]">
                Live More.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-lg sm:text-xl text-slate-600 dark:text-slate-400 mb-8 max-w-xl leading-relaxed"
            >
              e-Smart Queue is the intelligent appointment booking and digital token platform engineered by{' '}
              <span className="font-semibold text-slate-800 dark:text-slate-200">Efficacious</span>. Skip physical waiting rooms with live slot tracking and instant QR entry.
            </motion.p>

            {/* Primary Actions */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex flex-wrap items-center gap-3.5 mb-10"
            >
              <a
                href="#contact"
                className="group relative inline-flex items-center justify-center gap-2 px-7 py-4 text-sm sm:text-base font-bold text-white bg-gradient-to-r from-[#7C40ED] via-[#8B5CF6] to-[#E48100] rounded-2xl shadow-lg shadow-primary-500/25 hover:shadow-xl hover:scale-[1.02] active:scale-95 transition-all overflow-hidden"
              >
                <Building2 size={18} />
                <span>Partner with Us</span>
                <ArrowRight size={17} className="group-hover:translate-x-1 transition-transform" />
              </a>

              <a
                href="https://apps.apple.com/ph/app/e-smart-queue/id6784201811"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2.5 px-5 py-4 text-sm font-bold text-slate-800 dark:text-white bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-primary-400/60 rounded-2xl shadow-sm transition-all hover:scale-[1.02]"
              >
                <AppleLogo className="w-[18px] h-[18px]" />
                <span>App Store</span>
              </a>

              <a
                href="https://play.google.com/store/apps/details?id=com.efficacious.esmartqueue"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2.5 px-5 py-4 text-sm font-bold text-slate-800 dark:text-white bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-primary-400/60 rounded-2xl shadow-sm transition-all hover:scale-[1.02]"
              >
                <GooglePlayLogo className="w-[18px] h-[18px]" />
                <span>Google Play</span>
              </a>
            </motion.div>

            {/* Clean Inline Stats Bar */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="grid grid-cols-3 gap-6 pt-6 border-t border-slate-200/80 dark:border-slate-800/80 max-w-lg"
            >
              <div>
                <p className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">80%</p>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5">Less Lobby Wait</p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">&lt; 60s</p>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5">Slot Booking</p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">100%</p>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5">QR Verified</p>
              </div>
            </motion.div>
          </div>

          {/* ── Right Column: Live Animated Smart Queue Visual ── */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="lg:col-span-6 relative flex items-center justify-center min-h-[460px] sm:min-h-[520px]"
          >
            {/* Connected Animated SVG Signal Lines (Matches Main Website SoftwareHero Pattern) */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none z-0 opacity-50 dark:opacity-40" viewBox="0 0 500 500">
              <circle
                cx="250"
                cy="250"
                r="185"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeDasharray="6 6"
                className="text-primary-400/60 dark:text-primary-500/40 animate-dash-flow"
              />
              <circle
                cx="250"
                cy="250"
                r="130"
                fill="none"
                stroke="currentColor"
                strokeWidth="1"
                strokeDasharray="4 8"
                className="text-amber-500/50 dark:text-amber-400/30"
              />
              <line x1="250" y1="250" x2="70" y2="100" stroke="currentColor" strokeWidth="1" strokeDasharray="5 5" className="text-slate-300 dark:text-slate-700 animate-dash-flow" />
              <line x1="250" y1="250" x2="430" y2="110" stroke="currentColor" strokeWidth="1" strokeDasharray="5 5" className="text-slate-300 dark:text-slate-700 animate-dash-flow" />
              <line x1="250" y1="250" x2="75" y2="395" stroke="currentColor" strokeWidth="1" strokeDasharray="5 5" className="text-slate-300 dark:text-slate-700 animate-dash-flow" />
              <line x1="250" y1="250" x2="425" y2="390" stroke="currentColor" strokeWidth="1" strokeDasharray="5 5" className="text-slate-300 dark:text-slate-700 animate-dash-flow" />
            </svg>

            {/* Central Interactive Queue Console */}
            <motion.div
              animate={{ y: [-8, 8, -8] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              className="relative z-20 w-full max-w-[390px] rounded-3xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200/90 dark:border-slate-700/80 shadow-2xl shadow-primary-950/10 dark:shadow-black/50 overflow-hidden"
            >
              {/* Top Accent Bar */}
              <div className={`h-1.5 w-full bg-gradient-to-r ${activeSim.accent} transition-all duration-500`} />

              <div className="p-6">
                {/* Console Header */}
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping absolute opacity-75" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 relative" />
                    <span className="text-[11px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                      Live Queue Engine
                    </span>
                  </div>
                  <span className="font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                    STEP {activeSim.step} / 04
                  </span>
                </div>

                {/* Animated Step Body */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeSim.step}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.28 }}
                    className="space-y-4"
                  >
                    <div className="flex items-center justify-between gap-4 bg-slate-50 dark:bg-slate-800/70 rounded-2xl p-4 border border-slate-200/60 dark:border-slate-700/60">
                      <div>
                        <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-widest text-primary-600 dark:text-primary-400">
                          <Sparkles size={11} />
                          {activeSim.status}
                        </span>
                        <h3 className="text-lg font-black text-slate-900 dark:text-white mt-0.5">
                          {activeSim.title}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                          {activeSim.subtitle}
                        </p>
                      </div>

                      {/* Mini QR Scanner with Animated Laser */}
                      <div className="relative w-16 h-16 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-2 shrink-0 flex items-center justify-center overflow-hidden shadow-inner">
                        <QrCode className="w-10 h-10 text-slate-800 dark:text-slate-100" />
                        <div className="absolute left-1 right-1 h-0.5 bg-gradient-to-r from-transparent via-primary-500 to-transparent shadow-[0_0_8px_#7C40ED] animate-qr-scan" />
                      </div>
                    </div>

                    {/* Metrics Pill Row */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 p-3 border border-slate-200/50 dark:border-slate-700/50">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Digital Token</p>
                        <p className="text-base font-black text-slate-900 dark:text-white font-mono mt-0.5">{activeSim.token}</p>
                      </div>
                      <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 p-3 border border-slate-200/50 dark:border-slate-700/50">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Estimated Wait</p>
                        <p className="text-base font-black text-emerald-600 dark:text-emerald-400 mt-0.5">{activeSim.eta}</p>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div>
                      <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1.5">
                        <span className="inline-flex items-center gap-1">
                          <ShieldCheck size={13} className="text-emerald-500" />
                          {activeSim.badge}
                        </span>
                        <span>{activeSim.progress}%</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <motion.div
                          className={`h-full rounded-full bg-gradient-to-r ${activeSim.accent}`}
                          initial={{ width: 0 }}
                          animate={{ width: `${activeSim.progress}%` }}
                          transition={{ duration: 0.45, ease: 'easeOut' }}
                        />
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>

                {/* Step Selector Dots */}
                <div className="flex items-center justify-between mt-5 pt-4 border-t border-slate-100 dark:border-slate-800">
                  {QUEUE_SIMULATION_STEPS.map((item, idx) => (
                    <button
                      key={item.step}
                      onClick={() => setSimIndex(idx)}
                      className={`text-[11px] font-bold px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                        idx === simIndex
                          ? 'bg-primary-600 text-white shadow-sm'
                          : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                      }`}
                    >
                      {item.step}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Floating Satellite Nodes (Desktop) */}
            <FloatingSatellite
              icon={<MapPin size={16} className="text-sky-500" />}
              title="GPS Synced"
              sub="450m away"
              className="hidden sm:flex top-6 left-2 lg:-left-4"
              delay={0}
            />
            <FloatingSatellite
              icon={<Bell size={16} className="text-amber-500" />}
              title="Smart Alerts"
              sub="SMS & Push"
              className="hidden sm:flex top-8 right-2 lg:-right-4"
              delay={0.8}
            />
            <FloatingSatellite
              icon={<Clock size={16} className="text-primary-500" />}
              title="Live Slots"
              sub="Real-time sync"
              className="hidden sm:flex bottom-8 left-2 lg:-left-4"
              delay={1.4}
            />
            <FloatingSatellite
              icon={<CheckCircle2 size={16} className="text-emerald-500" />}
              title="QR Check-In"
              sub="Zero queue"
              className="hidden sm:flex bottom-6 right-2 lg:-right-4"
              delay={2}
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function FloatingSatellite({
  icon,
  title,
  sub,
  className,
  delay,
}: {
  icon: React.ReactNode;
  title: string;
  sub: string;
  className: string;
  delay: number;
}) {
  return (
    <motion.div
      animate={{ y: [-6, 6, -6] }}
      transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay }}
      className={`absolute z-30 items-center gap-2.5 px-3.5 py-2.5 rounded-2xl bg-white/95 dark:bg-slate-800/95 backdrop-blur-md border border-slate-200/80 dark:border-slate-700 shadow-lg ${className}`}
    >
      <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-900 flex items-center justify-center shrink-0">
        {icon}
      </div>
      <div>
        <p className="text-xs font-extrabold text-slate-900 dark:text-white leading-none">{title}</p>
        <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400 mt-0.5">{sub}</p>
      </div>
    </motion.div>
  );
}
