import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText, Lightbulb, Compass, Palette, Code2, Server,
  Cpu, Rocket, CheckCircle2, ArrowRight, Globe,
  ShieldCheck, Clock, Send, Loader2, AlertCircle,
  ChevronDown, Sparkles, Play, Lock, RefreshCw, Users,
  Check, Terminal, Sparkle, Wifi, Signal, Home,
  LayoutGrid, Bell, Settings, TrendingUp
} from 'lucide-react';
import { sendEmailNotification } from '../utils/sendMail';

const PROCESS_STEPS = [
  {
    step: '01',
    badge: 'Ideation & Discovery',
    title: 'From Concept to Technical Blueprint',
    subtitle: 'You bring the raw thoughts, napkin sketches, or rough notes. We turn them into an actionable technical blueprint.',
    icon: Lightbulb,
    color: 'from-amber-500 to-orange-600',
    primaryDeliverable: 'Output: Full SRS & Architecture Blueprint',
    deliverables: [
      'Comprehensive Requirement Specification Document (SRS)',
      'Technical Feasibility Assessment & Risk Matrix',
      'System Architecture Blueprint & Data Flow Diagrams',
      'Budget Estimation & Milestone-Based Roadmap'
    ]
  },
  {
    step: '02',
    badge: 'Strategy & Identity',
    title: 'Market Positioning & Product Strategy',
    subtitle: 'We define how your product will win in the market — identifying user personas, competitive moats, and monetization models.',
    icon: Compass,
    color: 'from-orange-500 to-rose-600',
    primaryDeliverable: 'Output: User Personas & GTM Roadmap',
    deliverables: [
      'Target Audience & User Persona Mapping',
      'Competitor Benchmarking & Feature Differentiation',
      'Value Proposition & Go-To-Market (GTM) Strategy',
      'Monetization & Conversion Funnel Architecture'
    ]
  },
  {
    step: '03',
    badge: 'UI/UX Experience',
    title: 'Interactive UI/UX & Prototype Design',
    subtitle: 'Crafting beautiful, modern interfaces with intuitive user flows that convert casual visitors into loyal daily users.',
    icon: Palette,
    color: 'from-purple-500 to-indigo-600',
    primaryDeliverable: 'Output: Clickable Figma Prototype & Design System',
    deliverables: [
      'Low-Fidelity & High-Fidelity Wireframes in Figma',
      'Clickable Interactive Prototypes for User Testing',
      'Complete Design System, Component Library & Tokens',
      'Responsive Mobile & Desktop Experience Guidelines'
    ]
  },
  {
    step: '04',
    badge: 'Frontend Engineering',
    title: 'Transforming Designs into Clean Code',
    subtitle: 'Writing high-performance, modular, testable client code for both web and mobile platforms with pixel perfection.',
    icon: Code2,
    color: 'from-blue-500 to-cyan-600',
    primaryDeliverable: 'Output: Native Flutter Mobile & React/Next.js Web',
    deliverables: [
      'Cross-Platform Mobile Apps in Flutter',
      'High-Performance Web Apps in React & Next.js',
      'Type-Safe Frontend with TypeScript & Tailwind CSS',
      'WCAG Accessibility, Offline Cache & Ultra-Fast Loading'
    ]
  },
  {
    step: '05',
    badge: 'Backend & APIs',
    title: 'Robust Backend, APIs & Custom Algorithms',
    subtitle: 'Architecting scalable server infrastructure, high-concurrency microservices, and proprietary algorithms tailored to your domain.',
    icon: Server,
    color: 'from-emerald-500 to-teal-600',
    primaryDeliverable: 'Output: .NET 10 Microservices & Node.js APIs',
    deliverables: [
      'High-Throughput Microservices in .NET 10 & C#',
      'Event-Driven RESTful APIs with Node.js & Express',
      'Custom Algorithms (Matching, Pricing, Search & Rules)',
      'Bank-Grade Security, Role-Based Access & Encryption'
    ]
  },
  {
    step: '06',
    badge: 'Store & Web Launch',
    title: 'Full Live Deployment to App Store, Play Store & Web',
    subtitle: 'Zero-stress production launch. We handle all developer accounts, review guidelines, store assets, and live web deployment.',
    icon: Rocket,
    color: 'from-rose-500 to-amber-600',
    primaryDeliverable: 'Output: Live on App Store, Play Store & Web Domain',
    deliverables: [
      'Apple App Store Approval, Certificates & TestFlight',
      'Google Play Store AAB Builds, Privacy & Compliance',
      'Website Live Deployment with Custom Domain & SSL',
      'Live Post-Launch Monitoring & 24/7 SLA Support'
    ]
  }
];

const TECH_CATEGORIES = [
  { id: 'all', label: 'All Technologies' },
  { id: 'mobile', label: 'Mobile App' },
  { id: 'frontend', label: 'Web Frontend' },
  { id: 'backend', label: 'Backend & APIs' },
  { id: 'stores', label: 'App Stores & Live Web' },
];

const TECH_ITEMS = [
  { name: 'Flutter', category: 'mobile', tag: 'Cross-Platform Mobile App', desc: 'Single performant codebase powering pixel-perfect, 60fps iOS and Android mobile apps with native UI performance.' },
  { name: 'React & Next.js', category: 'frontend', tag: 'Modern Web Platform', desc: 'Ultra-fast server-rendered web portals, SEO optimization, responsive layout, and rich interactive web experiences.' },
  { name: 'TypeScript', category: 'frontend', tag: 'Strict Type Safety', desc: 'Enterprise-grade type safety preventing runtime errors and ensuring robust, maintainable frontend architecture.' },
  { name: 'Tailwind CSS', category: 'frontend', tag: 'Modern Design System', desc: 'Responsive, fluid, modern design systems with custom micro-animations and native dark mode support.' },
  { name: '.NET 10 & C#', category: 'backend', tag: 'High-Concurrency Core', desc: 'High-throughput enterprise microservices, bank-grade security protocols, thread safety, and robust business logic.' },
  { name: 'Node.js & Express', category: 'backend', tag: 'Event-Driven APIs', desc: 'Lightweight asynchronous microservices, RESTful APIs, real-time WebSocket communication, and fast data processing.' },
  { name: 'Apple App Store', category: 'stores', tag: 'iOS Production Release', desc: 'Full compliance with Apple App Review Guidelines, TestFlight distribution, in-app purchases, and live store release.' },
  { name: 'Google Play Store', category: 'stores', tag: 'Android Production Release', desc: 'Targeting latest Google Play Store API levels, AAB bundle generation, privacy compliance, and global store rollout.' },
  { name: 'Website Live Deployment', category: 'stores', tag: 'Production Web Launch', desc: 'Production website hosting with custom domain configuration, automated SSL security, and zero-downtime deployment.' },
];

const FAQS = [
  {
    q: 'Who owns the intellectual property (IP), source code, and store accounts?',
    a: 'You own 100% of everything from day one. All Git repositories, Figma files, API accounts, database schemas, and store accounts are registered in your name. We act purely as your turnkey engineering squad with zero legal claim or vendor lock-in.'
  },
  {
    q: 'Do you sign a mutual Non-Disclosure Agreement (NDA) before we discuss details?',
    a: 'Yes, absolutely. Before you share your concept notes, napkin sketches, or business model, we sign a comprehensive bilateral NDA to ensure your ideas and trade secrets remain strictly confidential.'
  },
  {
    q: 'What if Apple App Store or Google Play Store rejects our app submission?',
    a: 'Our turnkey engagement includes a 100% store approval commitment. We handle all reviewer inquiries, policy updates, privacy manifest declarations, and appeal documentation until your app is approved and live in stores.'
  },
  {
    q: 'How do milestones, sprint reviews, and payments work?',
    a: 'Work is divided into 2-week agile sprints. You receive a live staging build and sprint demo every week. Payments are strictly tied to agreed milestone approvals so you only pay as real progress is delivered.'
  },
  {
    q: 'Can my in-house developers or a future technical co-founder take over the code?',
    a: 'Yes. We write clean, modular, and well-documented code following enterprise architecture patterns (Clean Architecture in Flutter, React & Next.js, TypeScript, Tailwind CSS, Node.js & Express, and .NET 10 & C#) with comprehensive README documentation and CI/CD pipelines so any senior engineer can step in seamlessly.'
  },
  {
    q: 'Do you assist with post-launch bug fixes, updates, and server scaling?',
    a: 'Yes. Every turnkey launch includes 30 days of complimentary post-launch warranty and active monitoring, with optional monthly SLA maintenance plans to assist you as user traffic scales.'
  }
];

const ROTATING_WORDS = [
  'Ideas & Notes',
  'Napkin Sketches',
  'App Concepts',
  'Product Vision'
];

export default function SoftwareOutsourcing() {
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, []);

  const [wordIndex, setWordIndex] = useState(0);
  const [devStep, setDevStep] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setWordIndex(prev => (prev + 1) % ROTATING_WORDS.length);
    }, 2800);
    const devInterval = setInterval(() => {
      setDevStep(prev => (prev + 1) % 4);
    }, 2600);
    return () => {
      clearInterval(interval);
      clearInterval(devInterval);
    };
  }, []);

  const [activeTechCategory, setActiveTechCategory] = useState('all');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    budget: '',
    timeline: '',
    notes: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submittedData, setSubmittedData] = useState<{ name: string; email: string; phone?: string } | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.phone.trim()) {
      setErrorMessage('Please fill in your name, email, and contact number.');
      return;
    }

    const digits = formData.phone.replace(/\D/g, '');
    if (digits.length < 10) {
      setErrorMessage('Please provide a valid 10-digit mobile number.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');

    try {
      const summaryMsg = `
Turnkey Software Outsourcing Request:
------------------------------------
Candidate / Client:  ${formData.name.trim()}
Company / Startup:   ${formData.company.trim() || 'N/A'}
Contact Email:       ${formData.email.trim()}
Phone Number:        ${formData.phone.trim()}
Estimated Budget:    ${formData.budget || 'Not specified'}
Desired Timeline:    ${formData.timeline || 'Flexible'}

Project Thoughts / Concept Note:
${formData.notes.trim() || 'No initial notes provided'}
      `.trim();

      const result = await sendEmailNotification({
        type: 'contact',
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        mobile: formData.phone.trim(),
        company: formData.company.trim(),
        subject: `Turnkey Software Outsourcing - ${formData.company.trim() || formData.name.trim()}`,
        message: summaryMsg
      });

      if (result.success) {
        setSubmittedData({
          name: formData.name.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim()
        });
        setSubmitSuccess(true);
        setFormData({ name: '', email: '', phone: '', company: '', budget: '', timeline: '', notes: '' });
      } else {
        setErrorMessage(result.error || 'Unable to submit request. Please email directly to info@efficacious.co.in');
      }
    } catch (err: any) {
      console.error('Outsourcing form submit error:', err);
      setErrorMessage('Unable to connect to mail server. Please email info@efficacious.co.in directly.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredTech = activeTechCategory === 'all'
    ? TECH_ITEMS
    : TECH_ITEMS.filter(t => t.category === activeTechCategory);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300 selection:bg-amber-500 selection:text-white">
      
      {/* ── 1. CLEAN FULL-SCREEN HERO SECTION (100VH) ─────────────── */}
      <section className="relative min-h-screen lg:h-screen lg:min-h-[680px] lg:max-h-[980px] flex flex-col justify-center items-center overflow-hidden pt-20 pb-6 lg:pt-24 lg:pb-8 bg-gradient-to-b from-white via-amber-50/20 to-slate-100 dark:from-slate-950 dark:via-[#0b101e] dark:to-slate-950 border-b border-slate-200/60 dark:border-slate-800">
        
        {/* Soft Ambient Aurora Glow */}
        <motion.div
          animate={{
            x: [0, 25, 0],
            y: [0, -25, 0],
            scale: [1, 1.1, 1],
          }}
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[420px] bg-gradient-to-tr from-amber-500/20 via-orange-500/15 to-rose-500/10 blur-[140px] rounded-full pointer-events-none -z-0"
        />
        <motion.div
          animate={{
            x: [0, -30, 0],
            y: [0, 25, 0],
            scale: [1, 1.12, 1],
          }}
          transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
          className="absolute bottom-10 right-10 w-[420px] h-[420px] bg-gradient-to-br from-purple-500/10 via-indigo-500/10 to-transparent blur-[130px] rounded-full pointer-events-none -z-0"
        />

        {/* Subtle Grid Overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
          <div className="grid lg:grid-cols-2 gap-10 lg:gap-14 items-center">
            
            {/* ── LEFT COLUMN: HEADLINE, CTAs & METRICS ── */}
            <div className="text-left">
              {/* Shimmer Pill Badge */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs font-bold tracking-wide mb-6 shadow-sm backdrop-blur-md"
              >
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
                </span>
                <span>Turnkey Software Outsourcing</span>
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              </motion.div>

              {/* Main Headline */}
              <motion.h1
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="text-4xl sm:text-5xl lg:text-[3.25rem] xl:text-6xl font-black text-slate-950 dark:text-white tracking-tight leading-[1.1] mb-8"
              >
                Turn Your <br />
                <span className="inline-block min-h-[1.2em] overflow-hidden align-bottom">
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={wordIndex}
                      initial={{ opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -18 }}
                      transition={{ duration: 0.32, ease: 'easeOut' }}
                      className="inline-block bg-gradient-to-r from-amber-500 via-orange-500 to-rose-600 bg-clip-text text-transparent pb-0.5"
                      style={{ WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}
                    >
                      {ROTATING_WORDS[wordIndex]}
                    </motion.span>
                  </AnimatePresence>
                </span>
                <br />
                into a Live App
              </motion.h1>

              {/* CTA Buttons */}
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.25 }}
                className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 mb-10"
              >
                <a
                  href="#consultation"
                  className="group relative px-7 py-4 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-600 hover:to-orange-700 text-white font-bold text-sm sm:text-base shadow-xl shadow-orange-500/25 transition-all hover:scale-[1.02] active:scale-98 flex items-center justify-center gap-2 overflow-hidden"
                >
                  <span className="relative z-10">Book Free Scope Consultation</span>
                  <ArrowRight className="w-4 h-4 relative z-10 transition-transform group-hover:translate-x-1" />
                  <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                </a>

                <a
                  href="#lifecycle"
                  className="px-7 py-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-amber-400 text-slate-800 dark:text-slate-200 font-bold text-sm sm:text-base shadow-sm transition-all hover:bg-slate-50 dark:hover:bg-slate-850 flex items-center justify-center gap-2"
                >
                  <Play className="w-4 h-4 text-amber-500 fill-amber-500" />
                  <span>Explore 6-Step Process</span>
                </a>
              </motion.div>

              {/* Clean Inline Metrics Strip */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.35 }}
                className="pt-6 border-t border-slate-200/80 dark:border-slate-800/80 grid grid-cols-2 sm:grid-cols-4 gap-5"
              >
                {[
                  { label: 'Apps Shipped', value: '150+' },
                  { label: 'Store Approval', value: '100%' },
                  { label: 'To MVP', value: '4–8 Wks' },
                  { label: 'IP & Code Ownership', value: '100%' },
                ].map(({ label, value }) => (
                  <div key={label}>
                    <div className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white font-sora whitespace-nowrap">{value}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">{label}</div>
                  </div>
                ))}
              </motion.div>
            </div>

            {/* ── RIGHT COLUMN: LAYERED WEB + MOBILE PRODUCT SHOWCASE ── */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-full max-w-[580px] mx-auto pt-2 pb-6 sm:pb-8"
            >
              {/* Subtle Ambient Glow */}
              <div className="absolute -inset-6 bg-gradient-to-tr from-amber-500/15 via-orange-500/10 to-indigo-500/15 rounded-[3rem] blur-3xl pointer-events-none" />

              {/* 1. BACK LAYER: WEB APPLICATION WINDOW (React & Next.js) */}
              <div className="relative z-10 bg-[#0F172A] rounded-2xl border border-slate-800 shadow-[0_24px_60px_-15px_rgba(15,23,42,0.45)] overflow-hidden">
                
                {/* Browser Chrome Bar */}
                <div className="flex items-center justify-between px-4 py-3 bg-slate-900/90 border-b border-slate-800/90">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-700" />
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-700" />
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-700" />
                  </div>
                  <div className="flex items-center gap-1.5 px-3 py-1 rounded-md bg-slate-950/80 border border-slate-800 text-[11px] font-mono text-slate-400">
                    <Lock className="w-3 h-3 text-emerald-400" />
                    <span>app.yourproduct.com</span>
                  </div>
                  <div className="text-[10px] font-mono font-semibold text-slate-400">
                    0{devStep + 1} / 04
                  </div>
                </div>

                {/* Stage Switcher Tabs */}
                <div className="grid grid-cols-4 gap-1.5 p-3 pb-2.5 bg-slate-900/40">
                  {[
                    { id: 0, label: '01. Blueprint' },
                    { id: 1, label: '02. UI / UX' },
                    { id: 2, label: '03. Engineering' },
                    { id: 3, label: '04. Launch' },
                  ].map((tab) => {
                    const isActive = devStep === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setDevStep(tab.id)}
                        className={`relative py-2 px-2 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                          isActive ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {isActive && (
                          <motion.div
                            layoutId="heroWindowTab"
                            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                            className="absolute inset-0 bg-slate-800 border border-slate-700/80 rounded-lg shadow-sm"
                          />
                        )}
                        <span className="relative z-10">{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Hairline Progress Bar */}
                <div className="h-[2px] w-full bg-slate-800/80">
                  <motion.div
                    className="h-full bg-gradient-to-r from-amber-500 via-orange-500 to-emerald-500"
                    animate={{ width: `${((devStep + 1) / 4) * 100}%` }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  />
                </div>

                {/* Main Window Content (Right-padded on sm+ so mobile device never overlaps text) */}
                <div className="p-5 sm:pr-[196px] min-h-[275px] flex flex-col justify-between text-left">
                  <AnimatePresence mode="wait">
                    {devStep === 0 && (
                      <motion.div
                        key="win-0"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.25 }}
                        className="space-y-3"
                      >
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-widest text-amber-400">
                            Phase 01 • Discovery
                          </span>
                          <h3 className="text-base font-bold text-white mt-0.5">
                            Concept to Technical Blueprint
                          </h3>
                        </div>

                        <div className="space-y-2">
                          {[
                            { title: 'Requirement Spec (SRS)', meta: 'User Flows & Scope', status: 'Ready' },
                            { title: 'Database & API Schema', meta: '.NET 10 • Node.js', status: 'Mapped' },
                            { title: 'Delivery Milestones', meta: '4–8 Week Roadmap', status: 'Approved' },
                          ].map((row, idx) => (
                            <motion.div
                              key={row.title}
                              initial={{ opacity: 0, x: -8 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: idx * 0.08 }}
                              className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-between gap-2"
                            >
                              <div>
                                <div className="text-xs font-semibold text-slate-100">{row.title}</div>
                                <div className="text-[10px] text-slate-400">{row.meta}</div>
                              </div>
                              <span className="px-2 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[10px] font-bold shrink-0">
                                {row.status}
                              </span>
                            </motion.div>
                          ))}
                        </div>
                      </motion.div>
                    )}

                    {devStep === 1 && (
                      <motion.div
                        key="win-1"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.25 }}
                        className="space-y-3"
                      >
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-widest text-purple-400">
                            Phase 02 • UI / UX System
                          </span>
                          <h3 className="text-base font-bold text-white mt-0.5">
                            Design System &amp; Wireframes
                          </h3>
                        </div>

                        <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2.5">
                          <div className="flex items-center justify-between text-[11px] text-slate-300 font-semibold">
                            <span>Tailwind CSS Tokens</span>
                            <span className="text-purple-400">Figma Sync</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="w-6 h-6 rounded-lg bg-amber-500 ring-2 ring-white/10" />
                            <span className="w-6 h-6 rounded-lg bg-slate-800 ring-2 ring-white/10" />
                            <span className="w-6 h-6 rounded-lg bg-indigo-500 ring-2 ring-white/10" />
                            <span className="w-6 h-6 rounded-lg bg-emerald-500 ring-2 ring-white/10" />
                            <span className="ml-auto text-[10px] font-mono text-slate-400">Inter / Sora</span>
                          </div>
                          <div className="grid grid-cols-2 gap-2 pt-1">
                            <div className="p-2 rounded-lg bg-slate-950 border border-slate-800 text-[10px] text-slate-300 font-medium">
                              ✓ Mobile Screens
                            </div>
                            <div className="p-2 rounded-lg bg-slate-950 border border-slate-800 text-[10px] text-slate-300 font-medium">
                              ✓ Web Dashboards
                            </div>
                          </div>
                        </div>

                        <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/30 text-[11px] font-semibold text-purple-300 flex items-center gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          <span>Interactive Prototype Approved</span>
                        </div>
                      </motion.div>
                    )}

                    {devStep === 2 && (
                      <motion.div
                        key="win-2"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.25 }}
                        className="space-y-3"
                      >
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-widest text-cyan-400">
                            Phase 03 • Full-Stack Engineering
                          </span>
                          <h3 className="text-base font-bold text-white mt-0.5">
                            Production Code &amp; Builds
                          </h3>
                        </div>

                        <div className="space-y-2 font-mono text-[11px]">
                          {[
                            { name: 'Flutter Mobile App', stack: 'iOS + Android', delay: 0 },
                            { name: 'React & Next.js', stack: 'TypeScript + Tailwind', delay: 0.08 },
                            { name: '.NET 10 & C#', stack: 'Core Microservices', delay: 0.16 },
                            { name: 'Node.js & Express', stack: 'REST & Realtime APIs', delay: 0.24 },
                          ].map((build) => (
                            <motion.div
                              key={build.name}
                              initial={{ opacity: 0, x: -8 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: build.delay }}
                              className="p-2 rounded-lg bg-slate-900/90 border border-slate-800 flex items-center justify-between gap-2"
                            >
                              <div className="truncate">
                                <span className="text-slate-100 font-bold">{build.name}</span>
                                <span className="text-slate-500 ml-1.5 text-[10px]">({build.stack})</span>
                              </div>
                              <span className="text-emerald-400 font-bold text-[10px] shrink-0">✓ Passed</span>
                            </motion.div>
                          ))}
                        </div>
                      </motion.div>
                    )}

                    {devStep === 3 && (
                      <motion.div
                        key="win-3"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.25 }}
                        className="space-y-3"
                      >
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-400">
                            Phase 04 • Production Deployment
                          </span>
                          <h3 className="text-base font-bold text-white mt-0.5">
                            Live on Stores &amp; Web
                          </h3>
                        </div>

                        <div className="space-y-2">
                          {[
                            { channel: 'Apple App Store', detail: 'iOS Release v1.0', delay: 0 },
                            { channel: 'Google Play Store', detail: 'Android Production AAB', delay: 0.08 },
                            { channel: 'Website Live', detail: 'Custom Domain • SSL Active', delay: 0.16 },
                          ].map((target) => (
                            <motion.div
                              key={target.channel}
                              initial={{ opacity: 0, x: -8 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: target.delay }}
                              className="p-2.5 rounded-xl bg-emerald-950/30 border border-emerald-500/30 flex items-center justify-between gap-2"
                            >
                              <div>
                                <div className="text-xs font-bold text-white">{target.channel}</div>
                                <div className="text-[10px] text-slate-400">{target.detail}</div>
                              </div>
                              <span className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-400 shrink-0">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                LIVE
                              </span>
                            </motion.div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Subtle Footer Status inside Window */}
                  <div className="pt-3 mt-3 border-t border-slate-800/80 flex items-center justify-between text-[10px] font-mono text-slate-500">
                    <span>100% Client IP Ownership</span>
                    <span className="text-emerald-400">99.9% SLA</span>
                  </div>
                </div>
              </div>

              {/* 2. FOREGROUND RIGHT: SYNCHRONIZED FLUTTER MOBILE APP DEVICE */}
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                className="hidden sm:flex flex-col absolute right-2 -bottom-4 z-20 w-[178px] h-[344px] bg-slate-900 rounded-[2.2rem] border-[5px] border-slate-700/95 shadow-[0_28px_60px_-10px_rgba(0,0,0,0.6)] overflow-hidden ring-1 ring-white/15"
              >
                {/* Dynamic Island / Speaker Pill */}
                <div className="absolute top-2 left-1/2 -translate-x-1/2 w-14 h-3.5 bg-black rounded-full z-30" />

                {/* Clean High-Contrast Light Mobile App Screen */}
                <div className="w-full h-full bg-white text-slate-900 flex flex-col justify-between">
                  
                  {/* iOS Status Bar */}
                  <div className="px-4 pt-2 pb-1 flex items-center justify-between text-[9px] font-bold text-slate-800">
                    <span>9:41</span>
                    <div className="flex items-center gap-1">
                      <Signal className="w-2.5 h-2.5" />
                      <Wifi className="w-2.5 h-2.5" />
                    </div>
                  </div>

                  {/* Mobile Screen Body */}
                  <div className="flex-1 px-3 py-2 flex flex-col justify-between overflow-hidden">
                    <AnimatePresence mode="wait">
                      {devStep === 0 && (
                        <motion.div
                          key="mob-0"
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          transition={{ duration: 0.25 }}
                          className="space-y-2 h-full flex flex-col justify-center"
                        >
                          <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200/80 text-left">
                            <div className="text-[9px] font-extrabold text-amber-700 uppercase tracking-wider mb-1">
                              Scope Checklist
                            </div>
                            <div className="space-y-1 text-[10px] font-semibold text-slate-700">
                              <div className="flex items-center gap-1.5">
                                <Check className="w-3 h-3 text-emerald-600" /> Onboarding
                              </div>
                              <div className="flex items-center gap-1.5">
                                <Check className="w-3 h-3 text-emerald-600" /> Live Booking
                              </div>
                              <div className="flex items-center gap-1.5">
                                <Check className="w-3 h-3 text-emerald-600" /> Checkout API
                              </div>
                            </div>
                          </div>
                          <div className="h-14 rounded-xl bg-slate-100 border border-dashed border-slate-300 flex items-center justify-center text-[10px] font-bold text-slate-500">
                            User Flow Ready
                          </div>
                        </motion.div>
                      )}

                      {devStep === 1 && (
                        <motion.div
                          key="mob-1"
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          transition={{ duration: 0.25 }}
                          className="space-y-2 h-full flex flex-col justify-center"
                        >
                          <div className="h-16 rounded-xl bg-gradient-to-br from-purple-600 to-indigo-600 p-2.5 text-white text-left flex flex-col justify-between shadow-sm">
                            <div className="w-8 h-1.5 rounded bg-white/40" />
                            <div className="text-[11px] font-extrabold">Design Preview</div>
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            <div className="h-14 rounded-xl bg-slate-100 p-2 flex flex-col justify-between">
                              <div className="w-4 h-4 rounded-md bg-purple-100" />
                              <div className="h-1.5 w-3/4 bg-slate-300 rounded" />
                            </div>
                            <div className="h-14 rounded-xl bg-slate-100 p-2 flex flex-col justify-between">
                              <div className="w-4 h-4 rounded-md bg-amber-100" />
                              <div className="h-1.5 w-3/4 bg-slate-300 rounded" />
                            </div>
                          </div>
                        </motion.div>
                      )}

                      {devStep === 2 && (
                        <motion.div
                          key="mob-2"
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          transition={{ duration: 0.25 }}
                          className="space-y-2 h-full flex flex-col justify-center"
                        >
                          <div className="p-2.5 rounded-xl bg-slate-900 text-white text-left font-mono">
                            <div className="flex items-center justify-between text-[9px] text-cyan-400 mb-1">
                              <span>Flutter 60fps</span>
                              <span>⚡ Ready</span>
                            </div>
                            <div className="text-[10px] text-slate-300">
                              ✓ iOS IPA Built<br />
                              ✓ Play AAB Built
                            </div>
                          </div>
                          <div className="p-2 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-between text-[10px] font-bold text-blue-700">
                            <span>API Connected</span>
                            <span>18ms</span>
                          </div>
                        </motion.div>
                      )}

                      {devStep === 3 && (
                        <motion.div
                          key="mob-3"
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          transition={{ duration: 0.25 }}
                          className="space-y-2 h-full flex flex-col justify-between"
                        >
                          <div className="bg-slate-900 rounded-xl p-2.5 text-white text-left">
                            <div className="flex items-center justify-between text-[9px] text-slate-400">
                              <span>Live Revenue</span>
                              <span className="text-emerald-400 font-bold flex items-center gap-0.5">
                                <TrendingUp className="w-2.5 h-2.5" /> +24%
                              </span>
                            </div>
                            <div className="text-sm font-black mt-0.5">$48,920</div>
                          </div>

                          {/* Clean Animated Bar Chart */}
                          <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-2.5">
                            <div className="text-[9px] font-bold text-slate-500 text-left mb-2">
                              Active Users
                            </div>
                            <div className="flex items-end justify-between gap-1.5 h-16">
                              {[45, 65, 55, 85, 100].map((h, i) => (
                                <motion.div
                                  key={i}
                                  initial={{ height: 0 }}
                                  animate={{ height: `${h}%` }}
                                  transition={{ duration: 0.5, delay: i * 0.08 }}
                                  className={`w-full rounded-t-md ${
                                    i === 4 ? 'bg-amber-500' : 'bg-slate-300'
                                  }`}
                                />
                              ))}
                            </div>
                          </div>

                          <div className="px-2.5 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-[9px] font-bold text-emerald-700 flex items-center justify-between">
                            <span>Store Approved</span>
                            <span>● Live</span>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Clean App Bottom Tab Bar */}
                  <div className="border-t border-slate-100 px-3 py-2 flex items-center justify-around text-slate-400 bg-white">
                    <Home className="w-3.5 h-3.5 text-amber-500" />
                    <LayoutGrid className="w-3.5 h-3.5" />
                    <Bell className="w-3.5 h-3.5" />
                    <Settings className="w-3.5 h-3.5" />
                  </div>
                </div>
              </motion.div>

            </motion.div>

          </div>
        </div>
      </section>

      {/* ── 2. DETAILED 6-STEP LIFECYCLE ──────────────────────────── */}
      <section id="lifecycle" className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs uppercase font-extrabold tracking-widest text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 px-3.5 py-1.5 rounded-full border border-amber-200 dark:border-amber-800">
            The Turnkey Engineering Pipeline
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 dark:text-white mt-4 tracking-tight">
            How We Take Your Idea to App Stores &amp; Live Web
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-base sm:text-lg mt-4 leading-relaxed">
            You don't need a technical co-founder, an in-house hiring headache, or separate design and dev agencies. We take 100% end-to-end ownership of your product.
          </p>
        </div>

        <div className="space-y-8">
          {PROCESS_STEPS.map((step, idx) => {
            const Icon = step.icon;

            return (
              <motion.div
                key={step.step}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.5, delay: idx * 0.05 }}
                className="group relative overflow-hidden rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm hover:shadow-xl hover:border-amber-400/50 transition-all duration-300"
              >
                {/* Sleek Top Accent Stripe */}
                <div className={`h-1.5 w-full bg-gradient-to-r ${step.color}`} />

                <div className="p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
                  {/* Left Column: Stage, Heading & Core Narrative (5 cols) */}
                  <div className="lg:col-span-5 space-y-4">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-xs font-black px-3 py-1 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-950 tracking-wider shadow-sm">
                        PHASE {step.step}
                      </span>
                      <span className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 px-3 py-1 rounded-full border border-amber-200/60 dark:border-amber-800/60">
                        {step.badge}
                      </span>
                    </div>

                    <div className="flex items-start gap-3.5 pt-1">
                      <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${step.color} text-white flex items-center justify-center shrink-0 shadow-lg shadow-orange-500/15 group-hover:scale-105 transition-transform duration-300`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white leading-tight">
                        {step.title}
                      </h3>
                    </div>

                    <p className="text-sm sm:text-[15px] text-slate-600 dark:text-slate-400 leading-relaxed">
                      {step.subtitle}
                    </p>

                    <div className="pt-2 flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                      <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span>{step.primaryDeliverable}</span>
                    </div>
                  </div>

                  {/* Right Column: 2x2 Clean Deliverables Grid (7 cols) */}
                  <div className="lg:col-span-7 bg-slate-50/80 dark:bg-slate-800/40 rounded-2xl p-5 sm:p-6 border border-slate-200/60 dark:border-slate-800">
                    <div className="flex items-center justify-between mb-4 pb-2.5 border-b border-slate-200/70 dark:border-slate-700/60">
                      <span className="text-xs font-extrabold uppercase tracking-widest text-slate-500 dark:text-slate-400 flex items-center gap-2">
                        <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                        Key Outputs &amp; Deliverables
                      </span>
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200/70 dark:border-slate-700/70">
                        4 Verified Outputs
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {step.deliverables.map((item, dIdx) => (
                        <div
                          key={dIdx}
                          className="group/item p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700/70 hover:border-amber-400/60 dark:hover:border-amber-400/60 hover:shadow-md transition-all flex items-start gap-3"
                        >
                          <div className="w-5 h-5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 mt-0.5 border border-emerald-200/60 dark:border-emerald-800/60 group-hover/item:bg-emerald-500 group-hover/item:text-white transition-colors">
                            <Check className="w-3.5 h-3.5" />
                          </div>
                          <span className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 leading-snug">
                            {item}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* ── 3. CORE TECHNOLOGY STACK ───────────────────────────────── */}
      <section className="py-24 bg-slate-100 dark:bg-slate-900 border-y border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-xs uppercase font-extrabold tracking-widest text-amber-600 dark:text-amber-400">
              Focused Technology Stack
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mt-2">
              Engineering Built for Million-User Scale
            </h2>
            <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base mt-3">
              We build exclusively with proven, high-performance technologies for mobile, web, backend, and production store deployment.
            </p>
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
            {TECH_CATEGORIES.map(cat => (
              <button
                key={cat.id}
                onClick={() => setActiveTechCategory(cat.id)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  activeTechCategory === cat.id
                    ? 'bg-amber-500 text-white shadow-md shadow-amber-500/20'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Grid of Tech Cards */}
          <motion.div layout className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence>
              {filteredTech.map((tech) => (
                <motion.div
                  layout
                  key={tech.name}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.25 }}
                  className="bg-white dark:bg-slate-950 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-lg hover:border-amber-400/50 transition-all text-left"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/50 px-2.5 py-1 rounded-md border border-amber-200/50 dark:border-amber-800/50">
                      {tech.tag}
                    </span>
                    <Sparkle className="w-3.5 h-3.5 text-amber-500" />
                  </div>
                  <h3 className="font-extrabold text-base text-slate-900 dark:text-white mb-2">
                    {tech.name}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {tech.desc}
                  </p>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      {/* ── 4. WHY FOUNDERS CHOOSE EFFICACIOUS ──────────────────────── */}
      <section className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs uppercase font-extrabold tracking-widest text-amber-600 dark:text-amber-400">
            Enterprise Confidence
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mt-2">
            Why Founders &amp; Companies Outsource to Us
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              icon: Lock,
              title: '100% IP & Source Code Ownership',
              desc: 'Every single line of code, design file, API key, and store account is 100% your legal property from Day 1. Zero vendor lock-in.'
            },
            {
              icon: ShieldCheck,
              title: 'Guaranteed Store Approvals',
              desc: 'We navigate Apple App Store & Google Play compliance guidelines, privacy mandates, and in-app purchase protocols for smooth, first-time approval.'
            },
            {
              icon: Clock,
              title: 'Transparent Sprints & Demos',
              desc: 'Weekly live sprint reviews, direct communication with your dedicated tech lead, and staging URLs so you watch your idea come alive in real time.'
            },
            {
              icon: Users,
              title: 'Complete Cross-Functional Squad',
              desc: 'You get a Product Manager, Senior UI/UX Designer, Flutter & Web Engineers, .NET / Node.js Architects, and QA specialists — without hiring costs.'
            },
            {
              icon: Cpu,
              title: 'Proprietary Custom Algorithms',
              desc: 'Need algorithmic pricing, location matching, routing optimization, or workflow automation? We design and optimize the mathematical backend.'
            },
            {
              icon: RefreshCw,
              title: 'Long-Term SLA & Maintenance',
              desc: 'We don\'t disappear after launch. We offer 24/7 uptime monitoring, store policy updates, and feature iteration support as you scale.'
            }
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl hover:border-amber-400/50 transition-all text-left"
              >
                <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-6">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── 5. FREQUENTLY ASKED QUESTIONS ──────────────────────────── */}
      <section className="py-20 bg-slate-100 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center mb-14">
            <span className="text-xs uppercase font-extrabold tracking-widest text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 px-3.5 py-1.5 rounded-full border border-amber-200 dark:border-amber-800">
              Clear Answers
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white mt-3">
              Frequently Asked Outsourcing Questions
            </h2>
            <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base mt-2">
              Everything you need to know about working with our turnkey engineering team.
            </p>
          </div>

          <div className="space-y-4">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={idx}
                  className="bg-white dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm transition-all"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 font-bold text-slate-900 dark:text-white text-base sm:text-lg cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown className={`w-5 h-5 text-amber-500 transition-transform duration-300 shrink-0 ${isOpen ? 'rotate-180' : ''}`} />
                  </button>

                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                      >
                        <div className="px-5 pb-6 sm:px-6 text-sm text-slate-600 dark:text-slate-400 leading-relaxed border-t border-slate-100 dark:border-slate-900 pt-4">
                          {faq.a}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* ── 6. CONSULTATION & PROJECT BRIEF FORM ───────────────────── */}
      <section id="consultation" className="py-24 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 relative">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center mb-12">
            <span className="text-xs uppercase font-extrabold tracking-widest text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 px-3.5 py-1.5 rounded-full border border-amber-200 dark:border-amber-800">
              Start Your Project
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white mt-4">
              Share Your Thoughts &amp; Notes
            </h2>
            <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base mt-2">
              Send us your initial thoughts or requirements. We will review them under strict NDA and prepare a detailed scope breakdown within 24 hours.
            </p>
          </div>

          <div className="bg-slate-50 dark:bg-slate-950 p-8 sm:p-10 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl relative overflow-hidden">
            
            {/* Top Security & NDA Trust Banner */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-6 mb-6 border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-semibold">
                <ShieldCheck className="w-4 h-4" />
                100% Confidential • Bilateral NDA Signed
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-amber-500" />
                Architect Review Within 24 Hours
              </span>
            </div>

            {submitSuccess ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-8"
              >
                <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-emerald-500/20">
                  <CheckCircle2 size={36} />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
                  Consultation Request Received!
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto mb-5 leading-relaxed">
                  Thank you, <strong>{submittedData?.name}</strong>. A confirmation email has been sent to <strong className="text-amber-600">{submittedData?.email}</strong>.
                </p>
                <div className="bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 rounded-xl p-4 text-xs text-amber-900 dark:text-amber-200 max-w-md mx-auto mb-6 text-left">
                  <p className="font-bold text-[#9a3412] dark:text-[#ea580c] mb-1">Please wait, our team will contact you soon!</p>
                  <p className="text-amber-700 dark:text-amber-300 leading-relaxed">
                    Our lead software architect will review your concept note and call you at <strong>{submittedData?.phone}</strong> to schedule a live scope consultation and NDA execution.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSubmitSuccess(false)}
                  className="px-6 py-2.5 bg-gradient-to-r from-amber-500 to-orange-600 text-white rounded-xl text-xs font-bold hover:opacity-95 transition-all cursor-pointer shadow-md"
                >
                  Submit Another Project Scope
                </button>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                {errorMessage && (
                  <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
                    <p className="text-red-700 dark:text-red-300 text-xs leading-relaxed">{errorMessage}</p>
                  </div>
                )}

                <div className="grid sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                      Your Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g., Rajesh Sharma"
                      className="w-full px-4 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                      Work / Personal Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={e => setFormData({ ...formData, email: e.target.value })}
                      placeholder="you@company.com"
                      className="w-full px-4 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                      Phone / WhatsApp Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={e => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+91 98765 43210"
                      className="w-full px-4 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                      Company / Startup Name
                    </label>
                    <input
                      type="text"
                      value={formData.company}
                      onChange={e => setFormData({ ...formData, company: e.target.value })}
                      placeholder="e.g., Nexus Ventures"
                      className="w-full px-4 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                      Target Budget Range
                    </label>
                    <select
                      value={formData.budget}
                      onChange={e => setFormData({ ...formData, budget: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all cursor-pointer"
                    >
                      <option value="">Select budget</option>
                      <option value="₹1 Lakh – ₹3 Lakhs">₹1 Lakh – ₹3 Lakhs (MVP / Prototype)</option>
                      <option value="₹3 Lakhs – ₹8 Lakhs">₹3 Lakhs – ₹8 Lakhs (Full App &amp; Web)</option>
                      <option value="₹8 Lakhs – ₹20 Lakhs">₹8 Lakhs – ₹20 Lakhs (Enterprise Suite)</option>
                      <option value="₹20 Lakhs+">₹20 Lakhs+ (Complex Platform)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                      Target Launch Timeline
                    </label>
                    <select
                      value={formData.timeline}
                      onChange={e => setFormData({ ...formData, timeline: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all cursor-pointer"
                    >
                      <option value="">Select timeline</option>
                      <option value="1 Month">1 Month (Urgent Launch)</option>
                      <option value="2–3 Months">2–3 Months (Standard Production)</option>
                      <option value="3–6 Months">3–6 Months (Full Scaled Rollout)</option>
                      <option value="Flexible">Flexible / Ongoing</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                    Your Thoughts &amp; Concept Note *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={formData.notes}
                    onChange={e => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="Describe your idea, what problem it solves, what features you imagine, or paste your concept notes here..."
                    className="w-full px-4 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-4 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-600 hover:to-orange-700 text-white font-bold text-base shadow-lg shadow-orange-500/20 transition-all flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Transmitting Project Brief...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-5 h-5" />
                      <span>Submit Project Brief for Architecture Review</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

    </div>
  );
}
