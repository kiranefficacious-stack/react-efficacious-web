import { motion } from 'framer-motion';
import { ShieldCheck, ArrowUpRight, Sparkles } from 'lucide-react';

export function About() {
  return (
    <section id="about" className="py-24 bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-800 scroll-mt-20 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row items-center gap-14 lg:gap-16">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="w-full lg:w-1/2"
          >
            <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-slate-200/80 dark:border-slate-700 aspect-[4/3] bg-slate-200 dark:bg-slate-800">
              <img
                src="https://images.unsplash.com/photo-1552664730-d307ca884978?q=80&w=2940&auto=format&fit=crop"
                alt="Efficacious Engineering Team"
                className="object-cover w-full h-full"
              />
              <div className="absolute inset-0 bg-gradient-to-tr from-primary-950/60 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md p-4 border border-slate-200/80 dark:border-slate-700 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#E48100] to-[#EF4444] text-white flex items-center justify-center shrink-0">
                    <ShieldCheck size={20} />
                  </div>
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wider text-slate-900 dark:text-white">
                      Efficacious India Limited
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      10+ Years Enterprise Software &amp; ERP Engineering
                    </p>
                  </div>
                </div>
                <a
                  href="/about"
                  className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-primary-500 hover:text-white text-slate-700 dark:text-slate-300 transition-colors"
                  title="Learn more about Efficacious"
                >
                  <ArrowUpRight size={16} />
                </a>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="w-full lg:w-1/2"
          >
            <span className="inline-flex items-center gap-1.5 text-xs uppercase font-extrabold tracking-widest text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-950/60 px-3.5 py-1.5 rounded-full border border-primary-200/70 dark:border-primary-800/70 mb-4">
              <Sparkles size={12} />
              Part of the Efficacious Ecosystem
            </span>
            <h2 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white tracking-tight mb-6">
              Engineered to Digitize Every Minute of the Wait
            </h2>
            <div className="space-y-5 text-base sm:text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
              <p>
                Time is the most valuable asset anyone possesses — yet millions of hours are lost every week waiting in crowded rooms and slow manual queues.
              </p>
              <p className="text-slate-900 dark:text-white font-bold">
                e-Smart Queue was engineered by Efficacious India Limited to replace physical lines with intelligent scheduling.
              </p>
              <p>
                Combining Flutter mobile performance, real-time cloud synchronization, live GPS distance detection, and cryptographic QR passes, we create calm, predictable experiences across your entire organization.
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
