import { motion } from 'framer-motion';
import { Building, Truck, MonitorSmartphone, Stethoscope, Landmark, Sparkles } from 'lucide-react';

const industries = [
  {
    title: 'Banking & Finance',
    metric: '80% Faster Flow',
    gradient: 'from-sky-500 to-indigo-600',
    description: 'Prioritize VIP clients, manage teller queues dynamically, and allow customers to book mortgage or loan consultations without waiting in the lobby.',
    icon: Building,
  },
  {
    title: 'Logistics & Warehousing',
    metric: 'Zero Dock Congestion',
    gradient: 'from-amber-500 to-orange-600',
    description: 'Schedule dock doors for incoming freight. Truck drivers arrive at exact windows, preventing yard congestion and accelerating turnaround times.',
    icon: Truck,
  },
  {
    title: 'IT & Software Support',
    metric: 'Smart Technician Routing',
    gradient: 'from-primary-500 to-purple-600',
    description: 'Streamline genius-bar style tech support. Assign visitors to specialized engineers based on the exact nature of their hardware or software request.',
    icon: MonitorSmartphone,
  },
  {
    title: 'Clinics & Healthcare',
    metric: 'Uncrowded Waiting Rooms',
    gradient: 'from-emerald-500 to-teal-600',
    description: 'Separate walk-ins from scheduled appointments. Keep clinical waiting areas calm, hygienic, and respectful of patient privacy.',
    icon: Stethoscope,
  },
  {
    title: 'Government Offices',
    metric: 'Citizen-First Service',
    gradient: 'from-rose-500 to-pink-600',
    description: 'Digitize RTO, passport, and municipal licensing queues. Let citizens wait remotely instead of standing in block-long physical lines.',
    icon: Landmark,
  },
];

export function Services() {
  return (
    <section id="services" className="py-24 bg-slate-50 dark:bg-[#0B1120] border-b border-slate-200 dark:border-slate-800/80 relative overflow-hidden scroll-mt-20 transition-colors duration-300">
      <div className="absolute inset-0 bg-eff-dots opacity-30 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="inline-flex items-center gap-1.5 text-xs uppercase font-extrabold tracking-widest text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-950/60 px-3.5 py-1.5 rounded-full border border-primary-200/70 dark:border-primary-800/70 mb-4">
            <Sparkles size={12} />
            Industries Served
          </span>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
            Built for Every High-Footfall Industry
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-base sm:text-lg mt-4">
            Adaptable queue orchestration tailored for banks, hospitals, logistics hubs, service desks, and public counters.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {industries.map((industry, index) => {
            const Icon = industry.icon;
            return (
              <motion.div
                key={industry.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: index * 0.08 }}
                className="group relative overflow-hidden bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 hover:border-primary-400/60 dark:hover:border-primary-500/60 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col"
              >
                {/* Top Colored Accent Bar (Matches Main Website Card Language) */}
                <div className={`h-1.5 w-full bg-gradient-to-r ${industry.gradient}`} />

                <div className="p-7 sm:p-8 flex flex-col flex-grow">
                  <div className="flex items-center justify-between mb-6">
                    <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${industry.gradient} text-white flex items-center justify-center shadow-md group-hover:scale-105 transition-transform`}>
                      <Icon size={22} />
                    </div>
                    <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      {industry.metric}
                    </span>
                  </div>

                  <h3 className="text-xl font-extrabold text-slate-900 dark:text-white mb-2.5">
                    {industry.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed flex-grow">
                    {industry.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
