import { useState } from 'react';
import logoColor from '../assets/logo-color.png';
import { motion } from 'framer-motion';
import {
  Mail, MapPin, Linkedin, Instagram, Facebook,
  ArrowRight, CheckCircle2, AlertCircle
} from 'lucide-react';
import type { DevModalType } from './DeveloperModalContent';

export interface FooterProps {
  onPrivacyClick: () => void;
  onTermsClick: () => void;
  onDeveloperResourceClick?: (type: DevModalType, title: string) => void;
}

interface NavLinkItem {
  label: string;
  href: string;
}

const navLinks: Record<string, NavLinkItem[]> = {
  Product: [
    { label: 'How it Works',    href: '#workflow' },
    { label: 'App Preview',     href: '#app-preview' },
    { label: 'Industries',      href: '#services' },
    { label: 'Features',        href: '#features' },
    { label: 'Why Us',          href: '#why-us' },
  ],
  Efficacious: [
    { label: '← Main Website',       href: '/' },
    { label: 'All Products',         href: '/products' },
    { label: 'Software Outsourcing', href: '/software-outsourcing' },
    { label: 'Careers',              href: '/careers' },
    { label: 'Contact Us',           href: '#contact' },
  ],
};

const socials = [
  { icon: Linkedin,  label: 'LinkedIn',  href: 'https://www.linkedin.com/in/efficacious-india-limited-9aaa87287/' },
  { icon: Facebook,  label: 'Facebook',  href: 'https://www.facebook.com/efficacioustech' },
  { icon: Instagram, label: 'Instagram', href: 'https://www.instagram.com/esmart_efficacious' },
];

export function Footer({ onPrivacyClick, onTermsClick, onDeveloperResourceClick }: FooterProps) {
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [newsletterError, setNewsletterError] = useState('');

  const handleSectionScroll = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (href.startsWith('#')) {
      e.preventDefault();
      const id = href.replace('#', '');
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        window.history.pushState(null, '', href);
      }
    }
  };

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newsletterEmail.trim())) {
      setNewsletterError('Please enter a valid email address');
      return;
    }
    setNewsletterError('');
    setSubscribed(true);
    setNewsletterEmail('');
  };

  return (
    <footer className="bg-slate-950 text-slate-400 relative overflow-hidden border-t border-slate-800">
      {/* Top gradient hairline glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[2px] bg-gradient-to-r from-transparent via-[#E48100]/60 to-transparent" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-40 bg-primary-600/10 blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 py-16 border-b border-slate-800">
          {/* Brand Column — Full Vibrant Color e-Smart Queue Logo Only */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-4 flex flex-col gap-5"
          >
            <a
              href="#"
              title="e-Smart Queue - Main Screen"
              onClick={(e) => {
                e.preventDefault();
                if (window.scrollY < 20) {
                  window.location.reload();
                } else {
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              }}
              className="w-fit inline-block cursor-pointer group"
            >
              <img
                src={logoColor}
                alt="e-Smart Queue"
                className="h-12 w-auto object-contain group-hover:opacity-90 transition-opacity"
              />
            </a>

            <p className="text-sm leading-relaxed max-w-xs text-slate-400">
              An intelligent queue &amp; appointment platform engineered by{' '}
              <span className="text-white font-semibold">Efficacious India Limited</span>.
            </p>

            <ul className="space-y-2.5 text-sm">
              <li className="flex items-center gap-2.5">
                <Mail size={14} className="text-[#E48100] flex-shrink-0" />
                <a href="mailto:info@efficacious.co.in" className="hover:text-white transition-colors">
                  info@efficacious.co.in
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <MapPin size={14} className="text-[#E48100] flex-shrink-0" />
                <a
                  href="https://maps.google.com/?q=New+Panvel,+Maharashtra,+India"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  New Panvel, Navi Mumbai, India
                </a>
              </li>
            </ul>

            <div className="flex items-center gap-3">
              {socials.map(({ icon: Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-xl bg-slate-900 hover:bg-primary-600/20 border border-slate-800 hover:border-primary-500/50 flex items-center justify-center text-slate-400 hover:text-white transition-all"
                >
                  <Icon size={15} />
                </a>
              ))}
            </div>
          </motion.div>

          {/* Nav Columns */}
          {Object.entries(navLinks).map(([heading, links], colIdx) => (
            <motion.div
              key={heading}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: (colIdx + 1) * 0.08 }}
              className="lg:col-span-2"
            >
              <h3 className="text-xs font-extrabold text-white uppercase tracking-widest mb-5">{heading}</h3>
              <ul className="space-y-3">
                {links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      onClick={(e) => handleSectionScroll(e, link.href)}
                      className="text-sm text-slate-400 hover:text-white hover:translate-x-0.5 transition-all inline-flex items-center gap-1 group"
                    >
                      <span className="w-0 group-hover:w-3 overflow-hidden transition-all duration-200">
                        <ArrowRight size={10} className="text-[#E48100]" />
                      </span>
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}

          {/* Newsletter & Apps */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="lg:col-span-4"
          >
            <h3 className="text-xs font-extrabold text-white uppercase tracking-widest mb-5">Stay Updated</h3>
            <p className="text-sm mb-4 leading-relaxed text-slate-400">
              Get product updates, launch announcements, and smart queue insights directly in your inbox.
            </p>

            {subscribed ? (
              <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-center gap-2.5 text-xs text-emerald-400 font-medium">
                <CheckCircle2 size={16} className="text-emerald-400 flex-shrink-0" />
                <span>Thank you for subscribing! You'll receive our next release notes.</span>
              </div>
            ) : (
              <form onSubmit={handleNewsletterSubmit} className="space-y-2">
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    id="footer-newsletter-email"
                    type="email"
                    value={newsletterEmail}
                    onChange={(e) => {
                      setNewsletterEmail(e.target.value);
                      if (newsletterError) setNewsletterError('');
                    }}
                    placeholder="Enter your email"
                    className="flex-1 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 focus:border-primary-500/60 focus:outline-none focus:ring-2 focus:ring-primary-500/20 text-sm text-white placeholder-slate-500 transition-all"
                  />
                  <button
                    type="submit"
                    id="footer-newsletter-submit"
                    className="px-5 py-2.5 bg-gradient-to-r from-[#7C40ED] to-[#E48100] text-white text-sm font-bold rounded-xl transition-opacity hover:opacity-90 flex-shrink-0 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    Subscribe <ArrowRight size={14} />
                  </button>
                </div>
                {newsletterError && (
                  <p className="text-xs text-rose-400 flex items-center gap-1 font-medium">
                    <AlertCircle size={12} /> {newsletterError}
                  </p>
                )}
              </form>
            )}
          </motion.div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-6">
          <p className="text-xs text-slate-500 order-2 sm:order-1">
            &copy; {new Date().getFullYear()} Efficacious India Limited. All rights reserved.
          </p>

          <div className="flex items-center gap-6 text-xs font-medium order-1 sm:order-2">
            <button
              id="footer-privacy-policy-btn"
              onClick={onPrivacyClick}
              className="hover:text-white transition-colors bg-transparent border-none p-0 cursor-pointer"
            >
              Privacy Policy
            </button>
            <span className="text-slate-700">·</span>
            <button
              id="footer-terms-btn"
              onClick={onTermsClick}
              className="hover:text-white transition-colors bg-transparent border-none p-0 cursor-pointer"
            >
              Terms of Service
            </button>
            <span className="text-slate-700">·</span>
            <button
              id="footer-cookie-btn"
              onClick={() => onDeveloperResourceClick?.('cookie', 'Cookie Policy')}
              className="hover:text-white transition-colors bg-transparent border-none p-0 cursor-pointer"
            >
              Cookie Policy
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
