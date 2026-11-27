import React from 'react';
import { Mail, Phone, MapPin, Linkedin, Twitter, Facebook, Instagram } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useContent } from '../hooks/useContent';
import { initialData } from '../data';

const isValidSocialLink = (url?: string) => {
  if (!url) return false;
  const trimmed = url.trim();
  return trimmed !== '' && trimmed !== '#' && !trimmed.startsWith('javascript:');
};

const Footer: React.FC = () => {
  const { data } = useContent();
  const contact = data?.contact || initialData.contact;
  
  // Hook to get the current URL path
  const location = useLocation();
  
  // Check if the current path starts with /admin or is /login
  const isAdminRoute = location.pathname.startsWith('/admin') || location.pathname === '/login';

  // If we are on an admin page, do not render the footer
  if (isAdminRoute) {
    return null;
  }

  const hasAnySocial = isValidSocialLink(contact?.socials?.linkedin) ||
    isValidSocialLink(contact?.socials?.twitter) ||
    isValidSocialLink(contact?.socials?.facebook) ||
    isValidSocialLink(contact?.socials?.instagram);

  return (
    <footer className="bg-slate-900 text-slate-300 py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          {/* Logo & About */}
          <div className="col-span-1 md:col-span-1">
            <div className="flex items-center gap-2 mb-6">
              <Link 
                to="/" 
                onClick={() => {
                  if (location.pathname === '/' && window.scrollY < 20) {
                    window.location.reload();
                  } else {
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                }}
                className="cursor-pointer inline-block"
                title="Efficacious - Main Screen"
              >
                <img 
                  src="https://res.cloudinary.com/davnxvrps/image/upload/v1776243556/dark_icon_jhu54g.png" 
                  alt="Efficacious Logo" 
                  className="h-[80px] w-auto object-contain hover:opacity-90 transition-opacity"
                />
              </Link>
            </div>
            <p className="text-sm leading-relaxed mb-6">
              Empowering organizations with smart ERP solutions. We believe in efficiency, security, and seamless innovation.
            </p>
            {hasAnySocial && (
              <div className="flex gap-4">
                {isValidSocialLink(contact?.socials?.linkedin) && (
                  <a
                    href={contact.socials.linkedin}
                    className="hover:text-[#E99400] transition-colors"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn"
                  >
                    <Linkedin className="w-5 h-5" />
                  </a>
                )}
                {isValidSocialLink(contact?.socials?.twitter) && (
                  <a
                    href={contact.socials.twitter}
                    className="hover:text-[#E99400] transition-colors"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Twitter"
                  >
                    <Twitter className="w-5 h-5" />
                  </a>
                )}
                {isValidSocialLink(contact?.socials?.facebook) && (
                  <a
                    href={contact.socials.facebook}
                    className="hover:text-[#E99400] transition-colors"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Facebook"
                  >
                    <Facebook className="w-5 h-5" />
                  </a>
                )}
                {isValidSocialLink(contact?.socials?.instagram) && (
                  <a
                    href={contact.socials.instagram}
                    className="hover:text-[#E99400] transition-colors"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram"
                  >
                    <Instagram className="w-5 h-5" />
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-bold mb-6 uppercase text-sm tracking-widest">Company</h4>
            <ul className="space-y-4 text-sm">
              <li><Link to="/about" className="hover:text-[#E99400]">About Us</Link></li>
              <li><Link to="/careers" className="hover:text-[#E99400]">Careers</Link></li>
              <li><Link to="/partners" className="hover:text-[#E99400]">Partners</Link></li>
              <li><Link to="/privacy-policy" className="hover:text-[#E99400]">Privacy Policy</Link></li>
              <li><Link to="/terms-of-service" onClick={() => window.scrollTo({ top: 0, left: 0, behavior: 'instant' })} className="hover:text-[#E99400]">Terms of Service</Link></li>
              <li><Link to="/software-outsourcing" onClick={() => window.scrollTo({ top: 0, left: 0, behavior: 'instant' })} className="hover:text-[#E99400]">Software Outsourcing</Link></li>
            </ul>
          </div>

          {/* Services */}
          <div>
            <h4 className="text-white font-bold mb-6 uppercase text-sm tracking-widest">Solutions</h4>
            <ul className="space-y-4 text-sm">
              <li><a href="/products/esmart-school/" target="_blank" rel="noopener noreferrer" className="hover:text-[#E99400]">E-Smart School</a></li>
              <li><a href="https://www.e-smarthealth.co.in/" target="_blank" rel="noopener noreferrer" className="hover:text-[#E99400]">E-Smart Health</a></li>
              <li><a href="/products/esmart-restaurant/" target="_blank" rel="noopener noreferrer" className="hover:text-[#E99400]">E-Smart Restaurant</a></li>
              <li><a href="/products/emart-queue/" target="_blank" rel="noopener noreferrer" className="hover:text-[#E99400]">E-Smart Queue</a></li>
              <li><Link to="/services" target="_blank" rel="noopener noreferrer" className="hover:text-[#E99400]">All Services</Link></li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="text-white font-bold mb-6 uppercase text-sm tracking-widest">Contact</h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#E99400] shrink-0 mt-0.5" />
                <span className="text-sm">{contact.office}</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-[#E99400] shrink-0" />
                <a href={`mailto:${contact.email}`} className="hover:text-[#E99400] text-sm">{contact.email}</a>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-[#E99400] shrink-0" />
                <span className="text-sm">{contact.phone}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between gap-4 border-t border-slate-800 pt-8">
          <p className="text-sm text-slate-500">
            © {new Date().getFullYear()} Efficacious India Limited. All rights reserved.
          </p>
          {hasAnySocial && (
            <div className="flex items-center gap-6">
              {isValidSocialLink(contact?.socials?.linkedin) && (
                <a
                  href={contact.socials.linkedin}
                  className="text-slate-400 hover:text-[#E99400] transition-colors"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                >
                  <Linkedin size={20} />
                </a>
              )}
              {isValidSocialLink(contact?.socials?.twitter) && (
                <a
                  href={contact.socials.twitter}
                  className="text-slate-400 hover:text-[#E99400] transition-colors"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Twitter"
                >
                  <Twitter size={20} />
                </a>
              )}
              {isValidSocialLink(contact?.socials?.facebook) && (
                <a
                  href={contact.socials.facebook}
                  className="text-slate-400 hover:text-[#E99400] transition-colors"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                >
                  <Facebook size={20} />
                </a>
              )}
              {isValidSocialLink(contact?.socials?.instagram) && (
                <a
                  href={contact.socials.instagram}
                  className="text-slate-400 hover:text-[#E99400] transition-colors"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                >
                  <Instagram size={20} />
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </footer>
  );
};

export default Footer;