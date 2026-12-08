import React, { useState, useEffect, useRef } from 'react';
import {
  Menu,
  X,
  PhoneCall,
  ChevronDown,
  Award,
  ShoppingBag,
  ShieldCheck,
  Users,
  MessageSquare,
  FileText,
  BookOpen,
  MapPin,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Link, useLocation } from 'react-router-dom';

// ─── Dropdown config ────────────────────────────────────────────────────────

interface DropdownItem {
  href: string;
  label: string;
  desc: string;
  icon: React.ElementType;
}

const ABOUT_ITEMS: DropdownItem[] = [
  {
    href: '/#about',
    label: 'Our Legacy',
    desc: "Micmag's architectural partnership across West Africa.",
    icon: Award,
  },
  {
    href: '/#core-values',
    label: 'Core Values',
    desc: 'Material integrity, design artistry, and nationwide trust.',
    icon: ShieldCheck,
  },
  {
    href: '/specifications',
    label: 'CAP Specifications',
    desc: 'Certified paint data sheets & technical yield guides.',
    icon: FileText,
  },
  {
    href: '/team',
    label: 'Our Team',
    desc: 'Meet our paint specialists, designers, and coordinators.',
    icon: Users,
  },
  {
    href: '/blog',
    label: 'Journal',
    desc: 'Design guides, project stories, and specification advice.',
    icon: BookOpen,
  },
];

const CONTACT_ITEMS: DropdownItem[] = [
  {
    href: '/contact',
    label: 'Contact HQ',
    desc: 'Reach our specialists by phone, WhatsApp, or email.',
    icon: MessageSquare,
  },
  {
    href: '/#locations',
    label: '7 Lagos Stores',
    desc: 'Visit our authorized Sandtex & Roca showrooms across Lagos.',
    icon: MapPin,
  },
];

// ─── Dropdown Panel ──────────────────────────────────────────────────────────

function DropdownPanel({
  items,
  align = 'center',
  onClose,
  onLinkClick,
}: {
  items: DropdownItem[];
  align?: 'center' | 'right';
  onClose: () => void;
  onLinkClick: (href: string, e: React.MouseEvent) => void;
}) {
  const alignClass =
    align === 'right' ? 'right-0' : 'left-1/2 -translate-x-1/2';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 6, scale: 0.97 }}
      transition={{ duration: 0.16, ease: 'easeOut' }}
      className={`absolute top-[calc(100%+10px)] ${alignClass} w-80 bg-white/98 backdrop-blur-xl shadow-[0_20px_50px_rgba(13,22,41,0.14)] border border-[#0d1629]/10 rounded-2xl overflow-hidden z-[120] text-left`}
    >
      {/* Top luxury hairline accent */}
      <div className="h-[2px] w-full bg-gradient-to-r from-[#0d1629] via-[#c9a84c] to-[#0d1629]" />

      <div className="p-2.5 space-y-0.5">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              to={item.href}
              onClick={(e) => {
                onClose();
                onLinkClick(item.href, e);
              }}
              className="group/item flex items-start gap-3 p-2.5 rounded-xl hover:bg-[#faf8f5] transition-colors duration-150 cursor-pointer"
            >
              <span className="flex-shrink-0 p-2 bg-[#faf8f5] text-[#1a2c5b] rounded-lg border border-[#0d1629]/8 transition-colors duration-200 group-hover/item:bg-[#0d1629] group-hover/item:text-[#c9a84c] group-hover/item:border-[#0d1629] mt-0.5">
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
              <div className="flex-1 min-w-0">
                <span className="block text-[12px] font-bold text-[#0d1629] group-hover/item:text-[#1a2c5b] transition-colors font-sans">
                  {item.label}
                </span>
                <p className="text-[11px] text-neutral-500 leading-snug mt-0.5">{item.desc}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </motion.div>
  );
}

// ─── Main Header ─────────────────────────────────────────────────────────────

export default function Header() {
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<'about' | 'contact' | null>(null);
  const dropdownTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const openMenu = (name: 'about' | 'contact') => {
    if (dropdownTimer.current) clearTimeout(dropdownTimer.current);
    setOpenDropdown(name);
  };

  const scheduleClose = () => {
    dropdownTimer.current = setTimeout(() => setOpenDropdown(null), 160);
  };

  const closeDropdown = () => {
    if (dropdownTimer.current) clearTimeout(dropdownTimer.current);
    setOpenDropdown(null);
  };

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? 'hidden' : 'unset';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isMenuOpen]);

  useEffect(() => {
    if (!isMenuOpen && !openDropdown) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsMenuOpen(false);
        setOpenDropdown(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMenuOpen, openDropdown]);

  const closeMenu = () => setIsMenuOpen(false);

  const handleLinkClick = (href: string, e: React.MouseEvent) => {
    const isHomePage = window.location.pathname === '/';
    
    // Check if the link is a homepage hash link
    if (isHomePage && href.startsWith('/#')) {
      e.preventDefault();
      const targetHash = href.substring(1); // e.g. '#about'
      const hashIdMap: Record<string, string> = {
        '#about': 'about',
        '#core-values': 'core-values',
        '#why': 'why',
        '#locations': 'service-locations',
        '#journal': 'architectural-journal',
      };
      const targetId = hashIdMap[targetHash];
      if (targetId) {
        const el = document.getElementById(targetId);
        if (el) {
          const offset = el.getBoundingClientRect().top + window.scrollY - 120;
          window.scrollTo({ top: offset, behavior: 'smooth' });
          // Update URL hash without causing standard jumpy scroll behavior
          window.history.pushState(null, '', href);
        }
      }
    } else if (isHomePage && href === '/') {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      window.history.pushState(null, '', '/');
    }
  };

  // Conversion-first 3 flat primary links (+ 2 dropdown groups = 5 total)
  const flatLinks: { name: string; href: string }[] = [
    { name: 'Products', href: '/collections' },
    { name: 'Showroom', href: '/showroom' },
    { name: 'Estimator', href: '/calculator' },
  ];

  const isAboutActive =
    ['/specifications', '/team', '/blog'].some((p) => location.pathname.startsWith(p)) ||
    (location.pathname === '/' && ['#about', '#core-values'].includes(location.hash));

  const isContactActive =
    location.pathname.startsWith('/contact') ||
    (location.pathname === '/' && location.hash === '#locations');

  return (
    <header className="fixed top-0 left-0 right-0 z-[100] flex flex-col w-full font-sans">
      <motion.nav
        id="navbar"
        aria-label="Primary Navigation"
        className={`w-full transition-all duration-500 relative z-[110] ${
          scrolled ? 'shadow-md border border-neutral-200/80' : 'shadow-sm border border-neutral-200/60'
        }`}
        style={{
          backgroundColor: scrolled ? 'rgba(255, 255, 255, 0.94)' : 'rgba(250, 248, 245, 0.92)',
          borderRadius: '18px',
          margin: '5px',
          width: 'calc(100% - 10px)',
          paddingTop: '6px',
          paddingBottom: '6px',
          backdropFilter: 'blur(18px)',
          WebkitBackdropFilter: 'blur(18px)',
        }}
      >
        <div className="relative z-10 w-full max-w-7xl mx-auto flex items-center justify-between px-4 sm:px-6 lg:px-8">

          {/* Logo */}
          <Link
            to="/"
            onClick={(e) => handleLinkClick('/', e)}
            className="flex items-center gap-2.5 group flex-shrink-0"
          >
            <img src="./Logo.png" alt="Micmag Logo" className="transition-transform duration-300 group-hover:scale-105" style={{ width: '55px', height: '49px' }} />
            <div className="flex flex-col text-left">
              <span className="text-[23px] font-serif font-black tracking-[0.14em] uppercase leading-none text-[#0d1629]">MICMAG</span>
              <span className="text-[8.5px] font-sans font-bold text-[#9a7b2c] uppercase tracking-widest mt-0.5">Homes & Fittings</span>
            </div>
          </Link>

          {/* ── Desktop Nav (5 Top-Level Items) ── */}
          <ul className="hidden lg:flex items-center gap-8 xl:gap-10 list-none m-0 p-0 h-10">

            {/* 3 Primary Conversion Links */}
            {flatLinks.map((link) => {
              const isActive = location.pathname.startsWith(link.href);
              return (
                <li key={link.name} className="relative h-full flex items-center">
                  <div className="relative group/link py-1 flex items-center">
                    <Link
                      to={link.href}
                      aria-current={isActive ? 'page' : undefined}
                      onClick={(e) => handleLinkClick(link.href, e)}
                      className={`text-[11px] xl:text-[0.79rem] font-bold tracking-[0.12em] uppercase transition-colors duration-200 ${
                        isActive ? 'text-[#0d1629]' : 'text-[#1c1917]/80 hover:text-[#0d1629]'
                      }`}
                    >
                      {link.name}
                    </Link>
                    <span
                      className={`absolute bottom-[-4px] left-0 h-[1.5px] bg-[#c9a84c] transition-all duration-300 ${
                        isActive ? 'w-full' : 'w-0 group-hover/link:w-full'
                      }`}
                    />
                  </div>
                </li>
              );
            })}

            {/* About dropdown */}
            <li
              className="relative h-full flex items-center"
              onMouseEnter={() => openMenu('about')}
              onMouseLeave={scheduleClose}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                  closeDropdown();
                }
              }}
            >
              <div className="relative group/link py-1 flex items-center gap-1">
                <Link
                  to="/#about"
                  onClick={(e) => {
                    closeDropdown();
                    handleLinkClick('/#about', e);
                  }}
                  className={`text-[11px] xl:text-[0.79rem] font-bold tracking-[0.12em] uppercase transition-colors duration-200 ${
                    isAboutActive ? 'text-[#0d1629]' : 'text-[#1c1917]/80 hover:text-[#0d1629]'
                  }`}
                >
                  About
                </Link>
                <button
                  type="button"
                  onClick={() => setOpenDropdown((prev) => (prev === 'about' ? null : 'about'))}
                  aria-expanded={openDropdown === 'about'}
                  aria-haspopup="true"
                  aria-label="Toggle About submenu"
                  className="p-1 -mr-1 rounded hover:bg-[#0d1629]/5 cursor-pointer flex items-center justify-center"
                >
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-300 ${
                      openDropdown === 'about' ? 'rotate-180 text-[#c9a84c]' : 'text-neutral-500'
                    }`}
                    aria-hidden="true"
                  />
                </button>
                <span
                  className={`absolute bottom-[-4px] left-0 h-[1.5px] bg-[#c9a84c] transition-all duration-300 ${
                    isAboutActive || openDropdown === 'about' ? 'w-full' : 'w-0 group-hover/link:w-full'
                  }`}
                />
              </div>

              <AnimatePresence>
                {openDropdown === 'about' && (
                  <div onMouseEnter={() => openMenu('about')} onMouseLeave={scheduleClose}>
                    <DropdownPanel items={ABOUT_ITEMS} align="center" onClose={closeDropdown} onLinkClick={handleLinkClick} />
                  </div>
                )}
              </AnimatePresence>
            </li>

            {/* Contact dropdown */}
            <li
              className="relative h-full flex items-center"
              onMouseEnter={() => openMenu('contact')}
              onMouseLeave={scheduleClose}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                  closeDropdown();
                }
              }}
            >
              <div className="relative group/link py-1 flex items-center gap-1">
                <Link
                  to="/contact"
                  onClick={(e) => {
                    closeDropdown();
                    handleLinkClick('/contact', e);
                  }}
                  className={`text-[11px] xl:text-[0.79rem] font-bold tracking-[0.12em] uppercase transition-colors duration-200 ${
                    isContactActive ? 'text-[#0d1629]' : 'text-[#1c1917]/80 hover:text-[#0d1629]'
                  }`}
                >
                  Contact
                </Link>
                <button
                  type="button"
                  onClick={() => setOpenDropdown((prev) => (prev === 'contact' ? null : 'contact'))}
                  aria-expanded={openDropdown === 'contact'}
                  aria-haspopup="true"
                  aria-label="Toggle Contact submenu"
                  className="p-1 -mr-1 rounded hover:bg-[#0d1629]/5 cursor-pointer flex items-center justify-center"
                >
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-300 ${
                      openDropdown === 'contact' ? 'rotate-180 text-[#c9a84c]' : 'text-neutral-500'
                    }`}
                    aria-hidden="true"
                  />
                </button>
                <span
                  className={`absolute bottom-[-4px] left-0 h-[1.5px] bg-[#c9a84c] transition-all duration-300 ${
                    isContactActive || openDropdown === 'contact' ? 'w-full' : 'w-0 group-hover/link:w-full'
                  }`}
                />
              </div>

              <AnimatePresence>
                {openDropdown === 'contact' && (
                  <div onMouseEnter={() => openMenu('contact')} onMouseLeave={scheduleClose}>
                    <DropdownPanel items={CONTACT_ITEMS} align="right" onClose={closeDropdown} onLinkClick={handleLinkClick} />
                  </div>
                )}
              </AnimatePresence>
            </li>

          </ul>

          {/* ── Desktop CTA ── */}
          <div className="hidden lg:flex items-center gap-4">
            <a
              href="tel:+2347052940445"
              aria-label="Call Micmag Homes"
              className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-[#1c1917]/80 hover:text-[#0d1629] transition-colors duration-200"
            >
              <PhoneCall className="w-3.5 h-3.5 text-[#1a2c5b]" aria-hidden="true" />
              <span className="hidden xl:inline tracking-wider">Call Us</span>
            </a>

            <Link
              to="/collections"
              className="flex items-center gap-1.5 rounded-xl font-bold tracking-[0.1em] uppercase transition-all duration-300 shadow-sm hover:shadow-md bg-[#0d1629] hover:bg-[#1a2c5b] text-white border border-[#c9a84c]/40 px-4 py-2.5 text-[11px]"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-[#c9a84c]" aria-hidden="true" />
              Order Now
            </Link>
          </div>

          {/* ── Mobile hamburger ── */}
          <button
            className="lg:hidden min-w-[44px] min-h-[44px] flex items-center justify-center p-2 relative z-[110] text-[#0d1629] hover:bg-neutral-100 active:bg-neutral-200 transition-colors rounded-lg cursor-pointer"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label={isMenuOpen ? 'Close Navigation Menu' : 'Open Navigation Menu'}
            aria-expanded={isMenuOpen}
          >
            {isMenuOpen ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
          </button>

        </div>
      </motion.nav>

      {/* ── Mobile slide-over ── */}
      <AnimatePresence>
        {isMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 0.4 }} exit={{ opacity: 0 }}
              onClick={closeMenu}
              className="fixed inset-0 z-[101] bg-black lg:hidden"
            />

            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Mobile Navigation"
              initial={{ opacity: 0, x: '100%' }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="lg:hidden fixed inset-y-0 right-0 z-[105] w-full max-w-[320px] h-[100dvh] shadow-2xl pt-24 px-6 flex flex-col justify-between pb-8"
              style={{
                borderRadius: '20px 0 0 20px',
                backgroundColor: 'rgba(250, 248, 245, 0.98)',
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
                borderLeft: '1px solid rgba(13, 22, 41, 0.08)',
              }}
            >
              <div className="space-y-1 text-left overflow-y-auto pb-4 no-scrollbar">

                    {/* Primary 3 Conversion Links */}
                    {flatLinks.map((link) => {
                      const isActive = location.pathname.startsWith(link.href);
                      return (
                        <Link
                          key={link.name}
                          to={link.href}
                          onClick={closeMenu}
                          className={`flex items-center justify-between min-h-[44px] py-3 border-b border-neutral-200/80 text-sm font-black tracking-[0.08em] uppercase transition-colors ${
                            isActive ? 'text-[#0d1629]' : 'text-brand-charcoal hover:text-[#1a2c5b]'
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            {isActive && <span className="w-1.5 h-1.5 rounded-full bg-[#c9a84c]" aria-hidden="true" />}
                            {link.name}
                          </span>
                          <span className="text-neutral-400 text-xs" aria-hidden="true">→</span>
                        </Link>
                      );
                    })}

                    {/* About section */}
                    <div className="py-2.5 border-b border-neutral-200/80">
                      <Link
                        to="/#about"
                        onClick={(e) => { closeMenu(); handleLinkClick('/#about', e); }}
                        className="flex items-center justify-between min-h-[44px] text-sm font-black tracking-[0.08em] uppercase text-[#0d1629] hover:text-[#1a2c5b] transition-colors pb-1"
                      >
                        <span>About</span>
                      </Link>
                      <div className="pl-3 border-l-2 border-[#c9a84c]/40 space-y-0.5">
                        {ABOUT_ITEMS.map((item) => (
                          <Link
                            key={item.href}
                            to={item.href}
                            onClick={(e) => { closeMenu(); handleLinkClick(item.href, e); }}
                            className="flex items-center gap-2.5 min-h-[44px] py-2 text-[11px] font-bold uppercase text-[#1c1917]/80 hover:text-[#0d1629] tracking-wider transition-colors"
                          >
                            <item.icon className="w-3.5 h-3.5 flex-shrink-0 text-[#1a2c5b]" aria-hidden="true" />
                            {item.label}
                          </Link>
                        ))}
                      </div>
                    </div>

                    {/* Contact section */}
                    <div className="py-2.5">
                      <Link
                        to="/contact"
                        onClick={closeMenu}
                        className="flex items-center justify-between min-h-[44px] text-sm font-black tracking-[0.08em] uppercase text-[#0d1629] hover:text-[#1a2c5b] transition-colors pb-1"
                      >
                        <span>Contact</span>
                      </Link>
                      <div className="pl-3 border-l-2 border-[#c9a84c]/40 space-y-0.5">
                        {CONTACT_ITEMS.map((item) => (
                          <Link
                            key={item.href}
                            to={item.href}
                            onClick={(e) => { closeMenu(); handleLinkClick(item.href, e); }}
                            className="flex items-center gap-2.5 min-h-[44px] py-2 text-[11px] font-bold uppercase text-[#1c1917]/80 hover:text-[#0d1629] tracking-wider transition-colors"
                          >
                            <item.icon className="w-3.5 h-3.5 flex-shrink-0 text-[#1a2c5b]" aria-hidden="true" />
                            {item.label}
                          </Link>
                        ))}
                      </div>
                    </div>

                  </div>

                  {/* Mobile footer */}
                  <div className="space-y-3 mt-auto pt-4 shrink-0">
                    <div className="border-t border-neutral-200 pt-4 text-left">
                      <div className="text-[10px] font-mono uppercase text-brand-charcoal/60 tracking-wider">Direct line</div>
                      <a href="tel:+2347052940445" className="text-sm font-black text-[#0d1629] hover:text-[#1a2c5b] transition-colors inline-block mt-0.5">
                        +234 (0) 705 294 0445
                      </a>
                    </div>
                    <Link
                      to="/collections"
                      onClick={closeMenu}
                      className="w-full min-h-[44px] flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-black tracking-[0.14em] uppercase transition-all duration-300 shadow-md bg-[#0d1629] hover:bg-[#1a2c5b] text-white border border-[#c9a84c]/40 shrink-0"
                    >
                      <ShoppingBag className="w-4 h-4 text-[#c9a84c]" aria-hidden="true" />
                      Order Now
                    </Link>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
    </header>
  );
}
