import { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Menu,
  Bell,
  ChevronDown,
  User,
  LogOut,
  Settings,
  Shield,
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useUIStore } from '../../store/uiStore';

/* ─────────────────────────────────────────────────────────────
   Dynamic page title map (route → translation key)
───────────────────────────────────────────────────────────── */
const PAGE_TITLE_MAP: Record<string, string> = {
  '/dashboard':     'dashboard.title',
  '/pharmacies':    'pharmacies.title',
  '/medicines':     'medicines.title',
  '/reservations':  'reservations.title',
  '/orders':        'orders.title',
  '/inventory':     'inventory.title',
  '/suppliers':     'suppliers.title',
  '/notifications': 'notifications.title',
  '/profile':       'profile.title',
  '/users':         'nav.users',
  '/categories':    'nav.categories',
  '/settings':      'nav.settings',
};

/* ─────────────────────────────────────────────────────────────
   Topbar
───────────────────────────────────────────────────────────── */
export default function Topbar() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuthStore();
  const { toggleSidebar } = useUIStore();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notifOpen,    setNotifOpen]    = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const notifRef    = useRef<HTMLDivElement>(null);

  /* Mock unread notification count – replace with real data */
  const unreadCount = 3;

  /* Resolve page title */
  const pageTitle = (() => {
    const path  = '/' + location.pathname.split('/').filter(Boolean)[0];
    const key   = PAGE_TITLE_MAP[path];
    return key ? t(key) : 'PharmaLink DZ';
  })();

  /* Avatar initials */
  const initials = user?.fullName
    ? user.fullName.split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase()
    : 'U';

  /* Close dropdowns on outside click */
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = () => {
    setDropdownOpen(false);
    logout();
    navigate('/auth/login', { replace: true });
  };

  /* ── Dropdown animation ── */
  const dropdownVariants = {
    hidden: { opacity: 0, y: -8, scale: 0.95 },
    show:   { opacity: 1, y: 0,  scale: 1    },
  };

  return (
    <header
      className="glass-dark sticky top-0 z-20 flex items-center gap-4 px-4 sm:px-6 h-16"
      style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}
    >
      {/* ── Hamburger (mobile) ── */}
      <button
        onClick={toggleSidebar}
        className="lg:hidden p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/8 transition-all duration-200"
        aria-label="Ouvrir le menu"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* ── Page title ── */}
      <div className="flex-1 min-w-0">
        <motion.h1
          key={pageTitle}
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="text-base sm:text-lg font-semibold text-white truncate"
        >
          {pageTitle}
        </motion.h1>
        <p className="hidden sm:block text-[11px] text-slate-500 mt-0.5">
          PharmaLink DZ &middot; {i18n.language === 'ar' ? 'منصة الدواء الجزائري' : 'Plateforme pharmaceutique algérienne'}
        </p>
      </div>

      {/* ── Right controls ── */}
      <div className="flex items-center gap-2">

        {/* Notification bell */}
        <div ref={notifRef} className="relative">
          <button
            onClick={() => {
              setNotifOpen((o) => !o);
              setDropdownOpen(false);
            }}
            className="relative p-2.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/8 transition-all duration-200"
            aria-label={t('notifications.title')}
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] flex items-center justify-center
                  px-1 rounded-full text-[10px] font-bold text-white"
                style={{ background: 'linear-gradient(135deg, #ef4444, #dc2626)', boxShadow: '0 2px 8px rgba(239,68,68,0.5)' }}
              >
                {unreadCount > 9 ? '9+' : unreadCount}
              </motion.span>
            )}
          </button>

          {/* Notification mini-panel */}
          <AnimatePresence>
            {notifOpen && (
              <motion.div
                variants={dropdownVariants}
                initial="hidden"
                animate="show"
                exit="hidden"
                transition={{ duration: 0.18, ease: 'easeOut' }}
                className="glass absolute end-0 mt-2 w-80 rounded-2xl overflow-hidden z-50"
                style={{ boxShadow: '0 20px 60px rgba(0,0,0,0.6)', border: '1px solid rgba(255,255,255,0.08)' }}
              >
                <div className="flex items-center justify-between px-4 py-3 border-b border-white/8">
                  <span className="text-sm font-semibold text-white">{t('notifications.title')}</span>
                  {unreadCount > 0 && (
                    <span className="badge-blue text-[10px]">
                      {unreadCount} {t('notifications.unread')}
                    </span>
                  )}
                </div>

                <div className="py-2 max-h-72 overflow-y-auto no-scrollbar">
                  {/* Placeholder notifications – replace with real data */}
                  {[
                    { id: 1, icon: '💊', title: 'Réservation confirmée', time: 'il y a 5 min', unread: true  },
                    { id: 2, icon: '📦', title: 'Commande expédiée',    time: 'il y a 1h',   unread: true  },
                    { id: 3, icon: '⚠️',  title: 'Stock faible détecté', time: 'il y a 3h',   unread: true  },
                  ].map((n) => (
                    <button
                      key={n.id}
                      className="w-full flex items-start gap-3 px-4 py-3 hover:bg-white/5 transition-colors text-start"
                    >
                      <span className="text-lg flex-shrink-0 leading-none mt-0.5">{n.icon}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-slate-200 font-medium truncate">{n.title}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{n.time}</p>
                      </div>
                      {n.unread && (
                        <span className="w-2 h-2 rounded-full bg-blue-400 flex-shrink-0 mt-1.5" />
                      )}
                    </button>
                  ))}
                </div>

                <div className="px-4 py-2 border-t border-white/5">
                  <button
                    onClick={() => {
                      setNotifOpen(false);
                      navigate('/notifications');
                    }}
                    className="w-full text-center text-xs font-medium text-blue-400 hover:text-blue-300 transition-colors py-1"
                  >
                    {t('common.viewAll')} →
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Divider */}
        <div className="w-px h-6 bg-white/10 hidden sm:block" />

        {/* User avatar dropdown */}
        <div ref={dropdownRef} className="relative">
          <button
            onClick={() => {
              setDropdownOpen((o) => !o);
              setNotifOpen(false);
            }}
            className="flex items-center gap-2.5 px-2 py-1.5 rounded-xl hover:bg-white/8 transition-all duration-200 group"
            aria-label="Menu utilisateur"
          >
            {/* Avatar */}
            {user?.avatar ? (
              <img
                src={user.avatar}
                alt={user.fullName}
                className="w-8 h-8 rounded-full object-cover ring-2 ring-blue-500/30"
              />
            ) : (
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                style={{
                  background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
                  boxShadow: '0 2px 8px rgba(59,130,246,0.35)',
                }}
              >
                {initials}
              </div>
            )}

            <div className="hidden sm:block text-start">
              <p className="text-sm font-semibold text-white leading-tight truncate max-w-[120px]">
                {user?.fullName ?? '—'}
              </p>
              <p className="text-[10px] text-slate-500 capitalize leading-tight">
                {user?.role ?? ''}
              </p>
            </div>

            <ChevronDown
              className={`w-4 h-4 text-slate-500 transition-transform duration-200 hidden sm:block
                ${dropdownOpen ? 'rotate-180' : ''}`}
            />
          </button>

          {/* Dropdown menu */}
          <AnimatePresence>
            {dropdownOpen && (
              <motion.div
                variants={dropdownVariants}
                initial="hidden"
                animate="show"
                exit="hidden"
                transition={{ duration: 0.18, ease: 'easeOut' }}
                className="glass absolute end-0 mt-2 w-56 rounded-2xl overflow-hidden z-50"
                style={{ boxShadow: '0 20px 60px rgba(0,0,0,0.6)', border: '1px solid rgba(255,255,255,0.08)' }}
              >
                {/* User info header */}
                <div className="px-4 py-3 border-b border-white/8">
                  <p className="text-sm font-semibold text-white truncate">{user?.fullName}</p>
                  <p className="text-xs text-slate-400 truncate mt-0.5">{user?.email}</p>
                </div>

                {/* Menu items */}
                <div className="py-1.5">
                  <button
                    onClick={() => { setDropdownOpen(false); navigate('/profile'); }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-300
                      hover:text-white hover:bg-white/5 transition-colors"
                  >
                    <User className="w-4 h-4 text-slate-500" />
                    {t('profile.title')}
                  </button>

                  {user?.role === 'admin' && (
                    <button
                      onClick={() => { setDropdownOpen(false); navigate('/settings'); }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-300
                        hover:text-white hover:bg-white/5 transition-colors"
                    >
                      <Settings className="w-4 h-4 text-slate-500" />
                      {t('nav.settings')}
                    </button>
                  )}

                  {user?.role === 'admin' && (
                    <button
                      onClick={() => { setDropdownOpen(false); navigate('/dashboard'); }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-300
                        hover:text-white hover:bg-white/5 transition-colors"
                    >
                      <Shield className="w-4 h-4 text-slate-500" />
                      {t('nav.admin')}
                    </button>
                  )}
                </div>

                {/* Logout */}
                <div className="py-1.5 border-t border-white/8">
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-400
                      hover:text-red-300 hover:bg-red-500/10 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    {t('nav.logout')}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
