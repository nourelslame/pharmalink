import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
  Pill,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import clsx from 'clsx';
import { useAuthStore } from '../../store/authStore';
import api from '../../lib/api';

// ─── Zod Schema ──────────────────────────────────────────────────────────────
const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'Email requis')
    .email("Format d'email invalide"),
  password: z
    .string()
    .min(6, 'Mot de passe doit contenir au moins 6 caractères'),
  rememberMe: z.boolean().optional(),
});

type LoginFormData = z.infer<typeof loginSchema>;

// ─── API Response Type ────────────────────────────────────────────────────────
interface LoginResponse {
  data: {
    user: import('../../store/authStore').AuthUser;
    accessToken: string;
  };
  message: string;
}

// ─── Animated Background Orbs ────────────────────────────────────────────────
const BackgroundOrbs = () => (
  <div className="fixed inset-0 overflow-hidden pointer-events-none">
    <motion.div
      className="absolute -top-40 -left-40 w-96 h-96 rounded-full opacity-20"
      style={{
        background: 'radial-gradient(circle, #3b82f6 0%, transparent 70%)',
        filter: 'blur(60px)',
      }}
      animate={{
        scale: [1, 1.2, 1],
        x: [0, 30, 0],
        y: [0, -20, 0],
      }}
      transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
    />
    <motion.div
      className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full opacity-15"
      style={{
        background: 'radial-gradient(circle, #8b5cf6 0%, transparent 70%)',
        filter: 'blur(60px)',
      }}
      animate={{
        scale: [1.2, 1, 1.2],
        x: [0, -20, 0],
        y: [0, 20, 0],
      }}
      transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
    />
    <motion.div
      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full opacity-10"
      style={{
        background: 'radial-gradient(circle, #10b981 0%, transparent 70%)',
        filter: 'blur(80px)',
      }}
      animate={{ scale: [1, 1.3, 1] }}
      transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
    />
  </div>
);

// ─── Field Error Message ──────────────────────────────────────────────────────
const FieldError = ({ message }: { message?: string }) => (
  <AnimatePresence>
    {message && (
      <motion.p
        initial={{ opacity: 0, y: -4 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -4 }}
        transition={{ duration: 0.2 }}
        className="flex items-center gap-1.5 mt-1.5 text-xs text-red-400"
      >
        <AlertCircle size={12} />
        {message}
      </motion.p>
    )}
  </AnimatePresence>
);

// ─── Main Component ───────────────────────────────────────────────────────────
export function LoginPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '', rememberMe: false },
  });

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    try {
      const response = await api.post<LoginResponse>('/auth/login', {
        email: data.email,
        password: data.password,
      });
      const { user, accessToken } = response.data.data;
      setAuth(user, accessToken);
      toast.success(t('auth.loginSuccess', 'Connexion réussie !'), {
        description: t('auth.welcomeBack', 'Bienvenue, {{name}}', { name: user.fullName }),
      });
      navigate('/dashboard', { replace: true });
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      const message =
        error?.response?.data?.message ??
        t('auth.loginError', 'Email ou mot de passe incorrect');
      toast.error(t('auth.loginFailed', 'Échec de la connexion'), {
        description: message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  // ─── Animation Variants ─────────────────────────────────────────────────
  const containerVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: 'easeOut', staggerChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative bg-mesh">
      <BackgroundOrbs />

      {/* Grid texture overlay */}
      <div
        className="fixed inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }}
      />

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="relative z-10 w-full max-w-md"
      >
        {/* ── Logo + Brand ─────────────────────────────────────────────────── */}
        <motion.div variants={itemVariants} className="text-center mb-8">
          <motion.div
            className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4 relative"
            style={{
              background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
              boxShadow: '0 8px 32px rgba(59,130,246,0.4)',
            }}
            whileHover={{ scale: 1.05, rotate: 3 }}
            transition={{ type: 'spring', stiffness: 300 }}
          >
            <Pill size={30} className="text-white" />
            <motion.div
              className="absolute -top-1 -right-1 w-5 h-5 bg-emerald-400 rounded-full flex items-center justify-center"
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <ShieldCheck size={11} className="text-white" />
            </motion.div>
          </motion.div>

          <h1 className="text-3xl font-bold tracking-tight">
            <span className="gradient-text">PharmaLink</span>
            <span className="text-white ml-2">DZ</span>
          </h1>
          <p className="text-slate-400 text-sm mt-1.5 font-medium">
            {t('auth.loginSubtitle', 'Plateforme pharmaceutique algérienne')}
          </p>
        </motion.div>

        {/* ── Glass Card ───────────────────────────────────────────────────── */}
        <motion.div
          variants={itemVariants}
          className="glass rounded-2xl p-8"
          style={{ boxShadow: '0 25px 50px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.1)' }}
        >
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-white">
              {t('auth.welcomeTitle', 'Bienvenue')}
            </h2>
            <p className="text-slate-400 text-sm mt-1">
              {t('auth.signInContinue', 'Connectez-vous pour continuer')}
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
            {/* ── Email Field ─────────────────────────────────────────────── */}
            <motion.div variants={itemVariants}>
              <label htmlFor="email" className="label">
                {t('auth.email', 'Adresse email')}
              </label>
              <div className="relative">
                <Mail
                  size={16}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="votre@email.com"
                  {...register('email')}
                  className={clsx(
                    'input pl-11',
                    errors.email && 'input-error'
                  )}
                />
              </div>
              <FieldError message={errors.email?.message} />
            </motion.div>

            {/* ── Password Field ──────────────────────────────────────────── */}
            <motion.div variants={itemVariants}>
              <label htmlFor="password" className="label">
                {t('auth.password', 'Mot de passe')}
              </label>
              <div className="relative">
                <Lock
                  size={16}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  {...register('password')}
                  className={clsx(
                    'input pl-11 pr-11',
                    errors.password && 'input-error'
                  )}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition-colors"
                  aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <FieldError message={errors.password?.message} />
            </motion.div>

            {/* ── Remember Me + Forgot ────────────────────────────────────── */}
            <motion.div
              variants={itemVariants}
              className="flex items-center justify-between"
            >
              <label className="flex items-center gap-2.5 cursor-pointer group">
                <div className="relative">
                  <input
                    type="checkbox"
                    {...register('rememberMe')}
                    className="sr-only peer"
                    id="rememberMe"
                  />
                  <div
                    className={clsx(
                      'w-4.5 h-4.5 w-[18px] h-[18px] rounded border transition-all duration-200',
                      'border-white/20 bg-white/5',
                      'peer-checked:bg-blue-600 peer-checked:border-blue-600',
                      'group-hover:border-white/40'
                    )}
                  />
                  <motion.div
                    className="absolute inset-0 flex items-center justify-center pointer-events-none"
                    initial={false}
                  >
                    <svg
                      className="w-3 h-3 text-white opacity-0 peer-checked:opacity-100 transition-opacity"
                      viewBox="0 0 12 12"
                      fill="none"
                    >
                      <path
                        d="M2 6l3 3 5-5"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </motion.div>
                </div>
                <span className="text-sm text-slate-400 group-hover:text-slate-200 transition-colors select-none">
                  {t('auth.rememberMe', 'Se souvenir de moi')}
                </span>
              </label>

              <Link
                to="/auth/forgot-password"
                className="text-sm text-blue-400 hover:text-blue-300 transition-colors font-medium"
              >
                {t('auth.forgotPassword', 'Mot de passe oublié ?')}
              </Link>
            </motion.div>

            {/* ── Submit Button ───────────────────────────────────────────── */}
            <motion.div variants={itemVariants} className="pt-1">
              <motion.button
                type="submit"
                disabled={isLoading}
                className="btn-primary w-full btn-lg relative overflow-hidden"
                whileHover={{ scale: isLoading ? 1 : 1.01 }}
                whileTap={{ scale: isLoading ? 1 : 0.98 }}
              >
                <AnimatePresence mode="wait">
                  {isLoading ? (
                    <motion.span
                      key="loading"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex items-center gap-2"
                    >
                      <Loader2 size={18} className="animate-spin" />
                      {t('auth.signingIn', 'Connexion en cours...')}
                    </motion.span>
                  ) : (
                    <motion.span
                      key="idle"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex items-center gap-2"
                    >
                      {t('auth.signIn', 'Se connecter')}
                      <ArrowRight size={18} />
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            </motion.div>
          </form>

          {/* ── Divider ──────────────────────────────────────────────────── */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/10" />
            </div>
            <div className="relative flex justify-center">
              <span className="px-4 text-xs text-slate-500" style={{ background: 'transparent' }}>
                {t('auth.noAccount', "Pas encore de compte ?")}
              </span>
            </div>
          </div>

          {/* ── Register Link ─────────────────────────────────────────────── */}
          <Link
            to="/auth/register"
            className="btn-secondary w-full flex items-center justify-center gap-2 font-semibold text-sm py-3 rounded-xl"
          >
            {t('auth.createAccount', 'Créer un compte')}
            <ArrowRight size={16} />
          </Link>
        </motion.div>

        {/* ── Footer ──────────────────────────────────────────────────────── */}
        <motion.p
          variants={itemVariants}
          className="text-center text-xs text-slate-600 mt-6"
        >
          {t('auth.termsNotice', 'En vous connectant, vous acceptez nos')}{' '}
          <Link to="/terms" className="text-slate-500 hover:text-slate-400 underline transition-colors">
            {t('auth.terms', "Conditions d'utilisation")}
          </Link>{' '}
          {t('auth.and', 'et')}{' '}
          <Link to="/privacy" className="text-slate-500 hover:text-slate-400 underline transition-colors">
            {t('auth.privacy', 'Politique de confidentialité')}
          </Link>
        </motion.p>
      </motion.div>
    </div>
  );
}
