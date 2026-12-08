import React, { useState, useEffect, useRef } from 'react';
import { Menu, X, PhoneCall, ChevronDown, Award, ShoppingBag, Sparkles, ShieldCheck, Users, MessageSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Link, useLocation } from 'react-router-dom';

// ─── Dropdown config ────────────────────────────────────────────────────────

const ABOUT_ITEMS = [
  {
    href: '/#about',
    label: 'Our Legacy & Brand',
    desc: 'MICMAG\'s premium partnership roots across West Africa.',
    icon: Award,
    color: { bg: 'bg-red-50', text: 'text-brand-red', hover: 'group-hover/item:bg-brand-red group-hover/item:text-white', border: 'border-red-100/40', hoverText: 'group-hover/item:text-brand-red' },
  },
  {
    href: '/#core-values',
    label: 'Our Core Values',
    desc: 'Material integrity, design artistry, and nationwide trust.',
    icon: ShieldCheck,
    color: { bg: 'bg-blue-50', text: 'text-blue-600', hover: 'group-hover/item:bg-blue-600 group-hover/item:text-white', border: 'border-blue-100/40', hoverText: 'group-hover/item:text-blue-700' },
  },
  {
    href: '/specifications',
    label: 'CAP Plc Specifications',
    desc: 'Certified paint data sheets & builder yield calculators.',
    icon: Sparkles,
    badge: true,
    color: { bg: 'bg-amber-50', text: 'text-amber-700', hover: 'group-hover/item:bg-amber-600 group-hover/item:text-white', border: 'border-amber-100/40', hoverText: 'group-hover/item:text-amber-800' },
  },
];

const CONTACT_ITEMS = [
  {
    href: '/contact',
    label: 'Contact HQ',
    desc: 'Reach our Lagos stores by phone, WhatsApp, or in person.',
    icon: MessageSquare,
    color: { bg: 'bg-emerald-50', text: 'text-emerald-600', hover: 'group-hover/item:bg-emerald-600 group-hover/item:text-white', border: 'border-emerald-100/40', hoverText: 'group-hover/item:text-emerald-700' },
  },
  {
    href: '/team',
    label: 'Our Team',
    desc: 'Meet our paint specialists, designers, and project coordinators.',
    icon: Users,
    color: { bg: 'bg-purple-50', text: 'text-purple-600', hover: 'group-hover/item:bg-purple-600 group-hover/item:text-white', border: 'border-purple-100/40', hoverText: 'group-hover/item:text-purple-700' },
  },
];

// ─── Dropdown Panel ──────────────────────────────────────────────────────────

interface DropdownItem {
  href: string;
  label: string;
  desc: string;
  icon: React.ElementType;
  badge?: boolean;
  color: { bg: string; text: string; hover: string; border: string; hoverText: string };
}

function DropdownPanel({
  items,
  onClose,
  onLinkClick,
}: {
  items: DropdownItem[];
  onClose: () => void;
  onLinkClick: (href: string, e: React.MouseEvent) => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 6, scale: 0.97 }}
      transition={{ duration: 0.16, ease: 'easeOut' }}
      className="absolute top-[calc(100%+10px)] left-1/2 -translate-x-1/2 w-72 bg-white shadow-2xl border border-neutral-200/80 rounded-xl overflow-hidden z-[120] text-left"
    >
      {/* Top accent bar */}
      <div className="h-[3px] w-full bg-gradient-to-r from-micmag-red via-brand-red-deep to-brand-red" />

      <div className="p-3 space-y-1">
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
              className="group/item flex items-start gap-3 p-2.5 rounded-lg hover:bg-neutral-50 transition-all duration-150 cursor-pointer"
            >
              <span className={`flex-shrink-0 p-2 ${item.color.bg} ${item.color.text} rounded-lg border ${item.color.border} transition-all duration-200 ${item.color.hover} mt-0.5`}>
                <Icon className="w-3.5 h-3.5" />
              </span>
              <div className="flex-1 min-w-0">
                <span className={`flex items-center gap-1.5 text-[11.5px] font-black text-brand-charcoal ${item.color.hoverText} transition-colors font-sans`}>
                  {item.label}
                  {item.badge && <span className="inline-block w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />}
                </span>
                <p className="text-[10px] text-[#78716c] font-light leading-relaxed mt-0.5">{item.desc}</p>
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

  // Simple flat nav links (no dropdown)
  const flatLinks: { name: string; href: string; badge?: string }[] = [
    { name: 'Home', href: '/' },
    { name: 'Products', href: '/collections' },
    { name: 'Showroom', href: '/showroom', badge: 'NEW' },
    { name: 'Estimator', href: '/calculator', badge: 'FREE' },
    { name: 'Blog', href: '/blog' },
    { name: 'Locations', href: '/#locations' },
  ];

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
          <Link to="/" className="flex items-center gap-2.5 group flex-shrink-0">
            <img src="./Logo.png" alt="Micmag Logo" className="transition-transform duration-300 group-hover:scale-105" style={{ width: '55px', height: '49px' }} />
            <div className="flex flex-col text-left">
              <span className="text-[23px] font-serif font-black tracking-[0.14em] uppercase leading-none" style={{ color: '#1c1917' }}>MICMAG</span>
              <span className="text-[8.5px] font-sans font-bold text-micmag-red uppercase tracking-widest mt-0.5 opacity-90">Homes & Fittings</span>
            </div>
          </Link>

          {/* ── Desktop Nav ── */}
          <ul className="hidden lg:flex items-center gap-7 xl:gap-9 list-none m-0 p-0 h-10">

            {/* Flat links */}
            {flatLinks.map((link) => {
              const isActive = link.href === '/'
                ? location.pathname === '/' && !location.hash
                : link.href.startsWith('/#')
                  ? location.pathname === '/' && location.hash === link.href.slice(1)
                  : location.pathname.startsWith(link.href);
              return (
                <li key={link.name} className="relative h-full flex items-center">
                  <div className="relative group/link py-1 flex items-center gap-1.5">
                    <Link
                      to={link.href}
                      aria-current={isActive ? 'page' : undefined}
                      onClick={(e) => handleLinkClick(link.href, e)}
                      className={`text-[11px] xl:text-[0.79rem] font-bold tracking-[0.12em] uppercase transition-colors duration-200 ${
                        isActive ? 'text-micmag-red' : 'text-[#1c1917] hover:text-micmag-red'
                      }`}
                    >
                      {link.name}
                    </Link>
                    {link.badge && (
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[8px] font-black tracking-wider uppercase"
                        style={{ background: '#1a2c5b', color: '#f0d898' }}>
                        {link.badge}
                      </span>
                    )}
                    <span className={`absolute bottom-[-4px] left-0 h-[2px] bg-gradient-to-r from-[#c9a84c] via-[#b45309] to-micmag-red transition-all duration-300 ${
                      isActive ? 'w-full' : 'w-0 group-hover/link:w-full'
                    }`} />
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
                  className="text-[11px] xl:text-[0.79rem] font-bold tracking-[0.12em] uppercase transition-colors duration-300 hover:text-micmag-red"
                  style={{ color: '#1c1917' }}
                >
                  About
                </Link>
                <button
                  type="button"
                  onClick={() => setOpenDropdown((prev) => (prev === 'about' ? null : 'about'))}
                  aria-expanded={openDropdown === 'about'}
                  aria-haspopup="true"
                  aria-label="Toggle About submenu"
                  className="p-1 -mr-1 rounded hover:bg-neutral-100 cursor-pointer flex items-center justify-center"
                >
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-300 ${openDropdown === 'about' ? 'rotate-180 text-micmag-red' : 'text-neutral-500'}`} aria-hidden="true" />
                </button>
                <span className="absolute bottom-[-4px] left-0 w-0 h-[2px] bg-gradient-to-r from-[#c9a84c] via-[#b45309] to-micmag-red transition-all duration-300 group-hover/link:w-full" />
              </div>

              <AnimatePresence>
                {openDropdown === 'about' && (
                  <div onMouseEnter={() => openMenu('about')} onMouseLeave={scheduleClose}>
                    <DropdownPanel items={ABOUT_ITEMS} onClose={closeDropdown} onLinkClick={handleLinkClick} />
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
                  className="text-[11px] xl:text-[0.79rem] font-bold tracking-[0.12em] uppercase transition-colors duration-300 hover:text-micmag-red"
                  style={{ color: '#1c1917' }}
                >
                  Contact
                </Link>
                <button
                  type="button"
                  onClick={() => setOpenDropdown((prev) => (prev === 'contact' ? null : 'contact'))}
                  aria-expanded={openDropdown === 'contact'}
                  aria-haspopup="true"
                  aria-label="Toggle Contact submenu"
                  className="p-1 -mr-1 rounded hover:bg-neutral-100 cursor-pointer flex items-center justify-center"
                >
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-300 ${openDropdown === 'contact' ? 'rotate-180 text-micmag-red' : 'text-neutral-500'}`} aria-hidden="true" />
                </button>
                <span className="absolute bottom-[-4px] left-0 w-0 h-[2px] bg-gradient-to-r from-[#c9a84c] via-[#b45309] to-micmag-red transition-all duration-300 group-hover/link:w-full" />
              </div>

              <AnimatePresence>
                {openDropdown === 'contact' && (
                  <div onMouseEnter={() => openMenu('contact')} onMouseLeave={scheduleClose}>
                    <DropdownPanel items={CONTACT_ITEMS} onClose={closeDropdown} onLinkClick={handleLinkClick} />
                  </div>
                )}
              </AnimatePresence>
            </li>

          </ul>

          {/* ── Desktop CTA ── */}
          <div className="hidden lg:flex items-center gap-3">
            <a
              href="tel:+2347052940445"
              className="flex items-center gap-1.5 text-[11px] font-bold uppercase hover:text-micmag-red transition-colors duration-200"
              style={{ color: '#1c1917' }}
            >
              <PhoneCall className="w-3.5 h-3.5 text-micmag-red" />
              <span className="hidden xl:inline tracking-wider">Call Us</span>
            </a>

            <Link
              to="/collections"
              className="flex items-center gap-1.5 rounded-[10px] font-bold tracking-[0.1em] uppercase transition-all duration-300 shadow-sm hover:shadow-md bg-[#0d1629] hover:bg-[#1a2c5b] text-white border border-[#c9a84c]/40 px-3.5 py-2 text-[10.5px]"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-[#c9a84c]" aria-hidden="true" />
              Order Now
            </Link>
          </div>

          {/* ── Mobile hamburger ── */}
          <button
            className="lg:hidden min-w-[44px] min-h-[44px] flex items-center justify-center p-2 relative z-[110] text-brand-charcoal hover:bg-neutral-100 active:bg-neutral-200 transition-colors rounded-lg cursor-pointer"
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
                backgroundColor: 'rgba(253, 253, 251, 0.97)', 
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
                borderLeft: '1px solid rgba(0, 0, 0, 0.08)'
              }}
            >
              <div className="space-y-1 text-left overflow-y-auto pb-4 no-scrollbar">

                    {/* Home */}
                    <Link to="/" onClick={(e) => { closeMenu(); handleLinkClick('/', e); }}
                      className="flex items-center justify-between py-3 border-b border-neutral-200 text-sm font-black tracking-[0.08em] uppercase text-brand-charcoal hover:text-micmag-red transition-colors">
                      <span>Home</span><span className="text-neutral-400 text-xs">→</span>
                    </Link>

                    {/* Products */}
                    <Link to="/collections" onClick={closeMenu}
                      className="flex items-center justify-between py-3 border-b border-neutral-200 text-sm font-black tracking-[0.08em] uppercase text-brand-charcoal hover:text-micmag-red transition-colors">
                      <span>Products</span><span className="text-neutral-400 text-xs">→</span>
                    </Link>

                    {/* Showroom */}
                    <Link to="/showroom" onClick={closeMenu}
                      className="flex items-center justify-between py-3 border-b border-neutral-200 text-sm font-black tracking-[0.08em] uppercase text-brand-charcoal hover:text-micmag-red transition-colors">
                      <span>Showroom</span>
                      <span className="inline-flex items-center gap-1 text-[8px] font-black px-1.5 py-0.5 rounded uppercase tracking-wider" style={{ background: '#1a2c5b', color: '#c9a84c' }}>NEW →</span>
                    </Link>

                    {/* Estimator */}
                    <Link to="/calculator" onClick={closeMenu}
                      className="flex items-center justify-between py-3 border-b border-neutral-200 text-sm font-black tracking-[0.08em] uppercase text-brand-charcoal hover:text-micmag-red transition-colors">
                      <span>Estimator</span>
                      <span className="inline-flex items-center gap-1 text-[8px] font-black px-1.5 py-0.5 rounded uppercase tracking-wider" style={{ background: '#b45309', color: '#ffffff' }}>FREE →</span>
                    </Link>


                    <Link to="/#locations" onClick={(e) => { closeMenu(); handleLinkClick('/#locations', e); }}
                      className="flex items-center justify-between py-3 border-b border-neutral-200 text-sm font-black tracking-[0.08em] uppercase text-brand-charcoal hover:text-micmag-red transition-colors">
                      <span>Locations</span><span className="text-neutral-400 text-xs">→</span>
                    </Link>

                    {/* About section */}
                    <div className="py-2 border-b border-neutral-200">
                      <Link to="/#about" onClick={(e) => { closeMenu(); handleLinkClick('/#about', e); }}
                        className="flex items-center justify-between text-sm font-black tracking-[0.08em] uppercase text-brand-charcoal hover:text-micmag-red transition-colors pb-2">
                        <span>About</span>
                      </Link>
                      <div className="pl-3 border-l-2 border-brand-charcoal/10 space-y-0.5">
                        {ABOUT_ITEMS.map(item => (
                          <Link key={item.href} to={item.href} onClick={(e) => { closeMenu(); handleLinkClick(item.href, e); }}
                            className="flex items-center gap-2 min-h-[44px] py-2 text-[11px] font-bold uppercase text-brand-charcoal/80 hover:text-micmag-red tracking-wider transition-colors">
                            <item.icon className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
                            {item.label}
                          </Link>
                        ))}
                      </div>
                    </div>

                    {/* Contact section */}
                    <div className="py-2">
                      <Link to="/contact" onClick={closeMenu}
                        className="flex items-center justify-between text-sm font-black tracking-[0.08em] uppercase text-brand-charcoal hover:text-micmag-red transition-colors pb-2">
                        <span>Contact</span>
                      </Link>
                      <div className="pl-3 border-l-2 border-brand-charcoal/10 space-y-0.5">
                        {CONTACT_ITEMS.map(item => (
                          <Link key={item.href} to={item.href} onClick={closeMenu}
                            className="flex items-center gap-2 min-h-[44px] py-2 text-[11px] font-bold uppercase text-brand-charcoal/80 hover:text-micmag-red tracking-wider transition-colors">
                            <item.icon className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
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
                      <a href="tel:+2347052940445" className="text-sm font-black text-brand-charcoal hover:text-micmag-red transition-colors inline-block mt-0.5">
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
