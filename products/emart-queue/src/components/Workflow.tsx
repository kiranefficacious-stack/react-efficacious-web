import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MapPin, CalendarCheck, Navigation, QrCode, Sparkles } from 'lucide-react';

const steps = [
  {
    id: '01',
    title: 'Discover',
    description: 'Instantly view partnered organizations near your live geolocation with real-time wait estimates.',
    icon: MapPin,
    gradient: 'from-sky-500 to-indigo-600',
    tag: 'Live GPS Radar',
  },
  {
    id: '02',
    title: 'Book',
    description: 'Pick a location, select your required service counter, and reserve an exact time slot in seconds.',
    icon: CalendarCheck,
    gradient: 'from-primary-500 to-purple-600',
    tag: 'Instant Lock',
  },
  {
    id: '03',
    title: 'Execute',
    description: 'Receive smart travel alerts and arrive right on time — zero waiting room congestion.',
    icon: Navigation,
    gradient: 'from-amber-500 to-orange-600',
    tag: 'Smart Alerts',
  },
  {
    id: '04',
    title: 'Validate',
    description: 'Scan your cryptographically signed QR entry pass at the reception kiosk for immediate service.',
    icon: QrCode,
    gradient: 'from-emerald-500 to-teal-600',
    tag: 'QR Verified',
  },
];

export function Workflow() {
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % steps.length);
    }, 2600);
    return () => clearInterval(timer);
  }, []);

  return (
    <section id="workflow" className="py-24 bg-white dark:bg-slate-900/50 relative overflow-hidden border-y border-slate-200/80 dark:border-slate-800/80 scroll-mt-20 transition-colors duration-300">
      {/* Background Dot Pattern */}
      <div className="absolute inset-0 bg-eff-dots opacity-40 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="inline-flex items-center gap-1.5 text-xs uppercase font-extrabold tracking-widest text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-950/60 px-3.5 py-1.5 rounded-full border border-primary-200/70 dark:border-primary-800/70 mb-4">
            <Sparkles size={12} />
            Our Core Workflow
          </span>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
            From Search to Check-In in Four Seamless Steps
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-base sm:text-lg mt-4">
            A frictionless digital pipeline designed to eliminate physical queues for visitors and maximize counter efficiency.
          </p>
        </div>

        {/* Relative Wrapper with Animated Flowing Pulse Track */}
        <div className="relative">
          {/* Desktop Flowing Connector Track */}
          <div className="hidden lg:block absolute top-11 left-[12%] right-[12%] h-0.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden z-0">
            <motion.div
              className="h-full w-32 bg-gradient-to-r from-transparent via-primary-500 to-amber-500"
              animate={{ x: ['-150px', '900px'] }}
              transition={{ duration: 3.5, repeat: Infinity, ease: 'linear' }}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isActive = index === activeStep;

              return (
                <motion.div
                  key={step.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.45, delay: index * 0.1 }}
                  onMouseEnter={() => setActiveStep(index)}
                  className={`relative rounded-3xl p-7 bg-white dark:bg-slate-900 border transition-all duration-300 cursor-default flex flex-col ${
                    isActive
                      ? 'border-primary-500/60 dark:border-primary-400/60 shadow-xl shadow-primary-500/10 -translate-y-1'
                      : 'border-slate-200/80 dark:border-slate-800 hover:border-primary-300 dark:hover:border-primary-700 shadow-sm'
                  }`}
                >
                  {/* Top Header: Gradient Icon + Step Number */}
                  <div className="flex items-center justify-between mb-6">
                    <div
                      className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${step.gradient} text-white flex items-center justify-center shadow-lg transition-transform duration-300 ${
                        isActive ? 'scale-110' : ''
                      }`}
                    >
                      <Icon size={22} />
                    </div>
                    <span className="font-mono text-2xl font-black text-slate-300 dark:text-slate-700">
                      {step.id}
                    </span>
                  </div>

                  <span className="inline-block w-fit text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 mb-3">
                    {step.tag}
                  </span>

                  <h3 className="font-extrabold text-xl text-slate-900 dark:text-white mb-2">
                    {step.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed flex-grow">
                    {step.description}
                  </p>

                  {/* Bottom Active Indicator Line */}
                  <div className="mt-5 h-1 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${step.gradient} transition-all duration-500 ${
                        isActive ? 'w-full' : 'w-0'
                      }`}
                    />
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
