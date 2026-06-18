import { useEffect, useRef } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Pill,
  LayoutDashboard,
  MapPin,
  Tablets,
  CalendarCheck,
  Package,
  ArchiveX,
  ClipboardList,
  Bell,
  User,
  Users,
  Building2,
  Truck,
  Tag,
  Settings,
  LogOut,
  Languages,
  X,
} from 'lucide-react';
import { useAuthStore, type AuthUser } from '../../store/authStore';
import { useUIStore } from '../../store/uiStore';

/* ─────────────────────────────────────────────────────────────
   Nav item type
───────────────────────────────────────────────────────────── */
interface NavItem {
  key: string;
  labelKey: string;
  to: string;
  icon: React.ElementType;
}

/* ─────────────────────────────────────────────────────────────
   Role-based nav map
───────────────────────────────────────────────────────────── */
const NAV_ITEMS: Record<AuthUser['role'], NavItem[]> = {
  patient: [
    { key: 'dashboard',     labelKey: 'nav.dashboard',     to: '/dashboard',     icon: LayoutDashboard },
    { key: 'pharmacies',    labelKey: 'nav.pharmacies',    to: '/pharmacies',    icon: MapPin          },
    { key: 'medicines',     labelKey: 'nav.medicines',     to: '/medicines',     icon: Tablets         },
    { key: 'reservations',  labelKey: 'nav.reservations',  to: '/reservations',  icon: CalendarCheck   },
    { key: 'notifications', labelKey: 'nav.notifications', to: '/notifications', icon: Bell            },
    { key: 'profile',       labelKey: 'nav.profile',       to: '/profile',       icon: User            },
  ],
  pharmacy: [
    { key: 'dashboard',    labelKey: 'nav.dashboard',    to: '/dashboard',    icon: LayoutDashboard },
    { key: 'inventory',    labelKey: 'nav.inventory',    to: '/inventory',    icon: ArchiveX        },
    { key: 'reservations', labelKey: 'nav.reservations', to: '/reservations', icon: CalendarCheck   },
    { key: 'orders',       labelKey: 'nav.orders',       to: '/orders',       icon: Package         },
    { key: 'profile',      labelKey: 'nav.profile',      to: '/profile',      icon: User            },
  ],
  supplier: [
    { key: 'dashboard', labelKey: 'nav.dashboard', to: '/dashboard', icon: LayoutDashboard },
    { key: 'orders',    labelKey: 'nav.orders',    to: '/orders',    icon: ClipboardList   },
    { key: 'profile',   labelKey: 'nav.profile',   to: '/profile',   icon: User            },
  ],
  admin: [
    { key: 'dashboard',     labelKey: 'nav.dashboard',     to: '/dashboard',     icon: LayoutDashboard },
    { key: 'users',         labelKey: 'nav.users',         to: '/users',         icon: Users           },
    { key: 'pharmacies',    labelKey: 'nav.pharmacies',    to: '/pharmacies',    icon: Building2       },
    { key: 'suppliers',     labelKey: 'nav.suppliers',     to: '/suppliers',     icon: Truck           },
    { key: 'medicines',     labelKey: 'nav.medicines',     to: '/medicines',     icon: Tablets         },
    { key: 'categories',    labelKey: 'nav.categories',    to: '/categories',    icon: Tag             },
    { key: 'notifications', labelKey: 'nav.notifications', to: '/notifications', icon: Bell            },
    { key: 'settings',      labelKey: 'nav.settings',      to: '/settings',      icon: Settings        },
  ],
};

/* ─────────────────────────────────────────────────────────────
   Role badge colours
───────────────────────────────────────────────────────────── */
const ROLE_BADGE: Record<AuthUser['role'], string> = {
  patient:  'badge-blue',
  pharmacy: 'badge-green',
  supplier: 'badge-purple',
  admin:    'badge-red',
};

const ROLE_LABEL: Record<AuthUser['role'], { fr: string; ar: string }> = {
  patient:  { fr: 'Patient',     ar: 'مريض'  },
  pharmacy: { fr: 'Pharmacie',   ar: 'صيدلية' },
  supplier: { fr: 'Fournisseur', ar: 'مورد'  },
  admin:    { fr: 'Admin',       ar: 'مشرف'  },
};

/* ─────────────────────────────────────────────────────────────
   Sidebar
───────────────────────────────────────────────────────────── */
export default function Sidebar() {
  const { t, i18n } = useTranslation();
  const navigate    = useNavigate();
  const { user, logout } = useAuthStore();
  const { sidebarOpen, setSidebarOpen } = useUIStore();
  const isRTL = i18n.language === 'ar';

  const role    = user?.role ?? 'patient';
  const navItems = NAV_ITEMS[role];

  /* Close on outside click (mobile) */
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (sidebarOpen && ref.current && !ref.current.contains(e.target as Node)) {
        setSidebarOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [sidebarOpen, setSidebarOpen]);

  /* Language toggle */
  const toggleLanguage = () => {
    const next = i18n.language === 'fr' ? 'ar' : 'fr';
    i18n.changeLanguage(next);
    document.documentElement.dir  = next === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = next;
    localStorage.setItem('lang', next);
  };

  const handleLogout = () => {
    logout();
    navigate('/auth/login', { replace: true });
  };

  /* Initial avatar letters */
  const initials = user?.fullName
    ? user.fullName
        .split(' ')
        .slice(0, 2)
        .map((w) => w[0])
        .join('')
        .toUpperCase()
    : 'U';

  /* ─── Animation variants ─── */
  const sidebarVariants = {
    open:   { x: 0,    opacity: 1 },
    closed: { x: isRTL ? '100%' : '-100%', opacity: 0 },
  };

  return (
    <>
      {/* Mobile overlay backdrop */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            key="overlay"
            className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* ─── Sidebar panel ─── */}
      <motion.aside
        ref={ref}
        className={`sidebar ${sidebarOpen ? 'open' : ''}`}
        variants={sidebarVariants}
        initial={false}
        animate={sidebarOpen ? 'open' : undefined}
        transition={{ type: 'spring', stiffness: 300, damping: 32 }}
        aria-label="Navigation principale"
      >
        {/* ── LOGO ── */}
        <div className="flex items-center justify-between px-5 py-5 border-b border-white/5">
          <NavLink to="/dashboard" className="flex items-center gap-3 group" onClick={() => setSidebarOpen(false)}>
            {/* Pill icon with glow */}
            <div className="relative flex-shrink-0">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                   style={{
                     background: 'linear-gradient(135deg, #3b82f6 0%, #6366f1 100%)',
                     boxShadow: '0 4px 15px rgba(59, 130, 246, 0.4)',
                   }}>
                <Pill className="w-5 h-5 text-white" strokeWidth={2.5} />
              </div>
              <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-400 rounded-full border-2 border-slate-900 animate-pulse" />
            </div>
            <div>
              <span className="font-bold text-white text-sm tracking-tight leading-none block">
                PharmaLink
              </span>
              <span className="text-[10px] font-semibold tracking-widest text-blue-400 uppercase leading-none">
                DZ Platform
              </span>
            </div>
          </NavLink>

          {/* Close on mobile */}
          <button
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            onClick={() => setSidebarOpen(false)}
            aria-label="Fermer le menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* ── NAV LINKS ── */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto no-scrollbar">
          {/* Section label */}
          <p className="px-4 pb-2 text-[10px] font-semibold uppercase tracking-widest text-slate-600 select-none">
            {t('nav.admin', 'Menu')}
          </p>

          {navItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.key}
                initial={{ opacity: 0, x: isRTL ? 20 : -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.04, duration: 0.25 }}
              >
                <NavLink
                  to={item.to}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `nav-link group relative overflow-hidden ${isActive ? 'active' : ''}`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {/* Active glow line */}
                      {isActive && (
                        <motion.span
                          layoutId="active-pill"
                          className="absolute inset-y-1 start-0 w-0.5 rounded-full bg-blue-400"
                          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                        />
                      )}

                      {/* Icon */}
                      <span className={`relative flex-shrink-0 w-5 h-5 transition-colors duration-200
                        ${isActive ? 'text-blue-400' : 'text-slate-500 group-hover:text-slate-300'}`}>
                        <Icon className="w-5 h-5" />
                      </span>

                      {/* Label */}
                      <span className="truncate text-sm">{t(item.labelKey)}</span>
                    </>
                  )}
                </NavLink>
              </motion.div>
            );
          })}
        </nav>

        {/* ── LANGUAGE TOGGLE ── */}
        <div className="px-3 pb-2">
          <button
            onClick={toggleLanguage}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium
              text-slate-400 hover:text-white hover:bg-white/5 transition-all duration-200 group"
            aria-label="Changer de langue / تغيير اللغة"
          >
            <Languages className="w-4 h-4 text-slate-500 group-hover:text-blue-400 transition-colors" />
            <span className="flex-1 text-start">
              {i18n.language === 'fr' ? 'عربي' : 'Français'}
            </span>
            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider
              bg-blue-500/15 text-blue-400 border border-blue-500/20">
              {i18n.language === 'fr' ? 'AR' : 'FR'}
            </span>
          </button>
        </div>

        {/* ── USER PANEL ── */}
        <div className="px-3 pb-4 border-t border-white/5 pt-3">
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-white/3">
            {/* Avatar */}
            {user?.avatar ? (
              <img
                src={user.avatar}
                alt={user.fullName}
                className="w-9 h-9 rounded-full object-cover ring-2 ring-blue-500/30 flex-shrink-0"
              />
            ) : (
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
                style={{
                  background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
                  boxShadow: '0 2px 8px rgba(59,130,246,0.35)',
                }}
              >
                {initials}
              </div>
            )}

            {/* Name & role */}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white truncate leading-tight">
                {user?.fullName ?? '—'}
              </p>
              <span className={`${ROLE_BADGE[role]} text-[10px] py-0.5 mt-0.5 inline-flex`}>
                {ROLE_LABEL[role][i18n.language as 'fr' | 'ar'] ?? ROLE_LABEL[role].fr}
              </span>
            </div>
          </div>

          {/* Logout button */}
          <button
            onClick={handleLogout}
            className="mt-2 w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium
              text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200 group"
          >
            <LogOut className="w-4 h-4 group-hover:text-red-400 transition-colors" />
            <span>{t('nav.logout')}</span>
          </button>
        </div>
      </motion.aside>
    </>
  );
}
