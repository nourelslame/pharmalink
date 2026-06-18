import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Phone,
  Loader2,
  ShieldCheck,
  Pill,
  ArrowRight,
  AlertCircle,
  UserRound,
  Store,
  Truck,
  Languages,
  ChevronLeft,
} from 'lucide-react';
import clsx from 'clsx';
import api from '../../lib/api';

// ─── Algerian Phone Regex ─────────────────────────────────────────────────────
// Accepts: +213XXXXXXXXX | 0XXXXXXXXX (9 digits after prefix)
const ALGERIAN_PHONE_REGEX = /^(\+213|0)(5|6|7)\d{8}$/;

// ─── Zod Schema ──────────────────────────────────────────────────────────────
const registerSchema = z
  .object({
    fullName: z
      .string()
      .min(2, 'Le nom complet doit contenir au moins 2 caractères')
      .max(60, 'Le nom ne peut pas dépasser 60 caractères'),
    email: z
      .string()
      .min(1, 'Email requis')
      .email("Format d'email invalide"),
    password: z
      .string()
      .min(8, 'Le mot de passe doit contenir au moins 8 caractères')
      .regex(/[A-Z]/, 'Doit contenir au moins une majuscule')
      .regex(/[0-9]/, 'Doit contenir au moins un chiffre'),
    confirmPassword: z.string().min(1, 'Confirmation requise'),
    phone: z
      .string()
      .min(1, 'Numéro de téléphone requis')
      .regex(ALGERIAN_PHONE_REGEX, 'Format invalide. Ex: +213XXXXXXXXX ou 0XXXXXXXXX'),
    role: z.enum(['patient', 'pharmacy', 'supplier'], {
      required_error: 'Veuillez sélectionner un rôle',
    }),
    preferredLanguage: z.enum(['fr', 'ar']),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Les mots de passe ne correspondent pas',
    path: ['confirmPassword'],
  });

type RegisterFormData = z.infer<typeof registerSchema>;

// ─── Types ────────────────────────────────────────────────────────────────────
type Role = 'patient' | 'pharmacy' | 'supplier';
type Lang = 'fr' | 'ar';

interface RoleOption {
  value: Role;
  labelFr: string;
  labelAr: string;
  description: string;
  icon: any;
  gradient: string;
  glow: string;
  border: string;
}

// ─── Role Options ─────────────────────────────────────────────────────────────
const ROLES: RoleOption[] = [
  {
    value: 'patient',
    labelFr: 'Patient',
    labelAr: 'مريض',
    description: 'Accédez aux médicaments et ordonnances',
    icon: UserRound,
    gradient: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
    glow: 'rgba(59,130,246,0.3)',
    border: 'rgba(59,130,246,0.5)',
  },
  {
    value: 'pharmacy',
    labelFr: 'Pharmacie',
    labelAr: 'صيدلية',
    description: 'Gérez vos stocks et commandes',
    icon: Store,
    gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
    glow: 'rgba(16,185,129,0.3)',
    border: 'rgba(16,185,129,0.5)',
  },
  {
    value: 'supplier',
    labelFr: 'Fournisseur',
    labelAr: 'مورد',
    description: 'Distribuez vos produits pharmaceutiques',
    icon: Truck,
    gradient: 'linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)',
    glow: 'rgba(139,92,246,0.3)',
    border: 'rgba(139,92,246,0.5)',
  },
];

const LANGUAGES: { value: Lang; label: string; flag: string }[] = [
  { value: 'fr', label: 'Français', flag: '🇫🇷' },
  { value: 'ar', label: 'عربية', flag: '🇩🇿' },
];

// ─── Animated Background Orbs ─────────────────────────────────────────────────
const BackgroundOrbs = () => (
  <div className="fixed inset-0 overflow-hidden pointer-events-none">
    <motion.div
      className="absolute -top-60 -right-40 w-[500px] h-[500px] rounded-full opacity-15"
      style={{
        background: 'radial-gradient(circle, #8b5cf6 0%, transparent 70%)',
        filter: 'blur(80px)',
      }}
      animate={{ scale: [1, 1.15, 1], y: [0, -30, 0] }}
      transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
    />
    <motion.div
      className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full opacity-20"
      style={{
        background: 'radial-gradient(circle, #10b981 0%, transparent 70%)',
        filter: 'blur(60px)',
      }}
      animate={{ scale: [1.2, 1, 1.2], x: [0, 20, 0] }}
      transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
    />
    <motion.div
      className="absolute top-1/3 left-1/4 w-72 h-72 rounded-full opacity-10"
      style={{
        background: 'radial-gradient(circle, #3b82f6 0%, transparent 70%)',
        filter: 'blur(70px)',
      }}
      animate={{ scale: [1, 1.25, 1] }}
      transition={{ duration: 13, repeat: Infinity, ease: 'easeInOut' }}
    />
  </div>
);

// ─── Field Error ──────────────────────────────────────────────────────────────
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

// ─── Password Strength ────────────────────────────────────────────────────────
function getPasswordStrength(pw: string): { score: number; label: string; color: string } {
  if (!pw) return { score: 0, label: '', color: '' };
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  if (pw.length >= 12) score++;

  if (score <= 1) return { score, label: 'Très faible', color: '#ef4444' };
  if (score === 2) return { score, label: 'Faible', color: '#f97316' };
  if (score === 3) return { score, label: 'Moyen', color: '#eab308' };
  if (score === 4) return { score, label: 'Fort', color: '#22c55e' };
  return { score: 5, label: 'Très fort', color: '#10b981' };
}

// ─── Main Component ───────────────────────────────────────────────────────────
export function RegisterPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [passwordValue, setPasswordValue] = useState('');

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
      phone: '',
      role: undefined,
      preferredLanguage: (i18n.language?.startsWith('ar') ? 'ar' : 'fr') as Lang,
    },
  });

  const selectedRole = watch('role');
  const selectedLang = watch('preferredLanguage');
  const passwordStrength = getPasswordStrength(passwordValue);

  const onSubmit = async (data: RegisterFormData) => {
    setIsLoading(true);
    try {
      await api.post('/auth/register', {
        fullName: data.fullName,
        email: data.email,
        password: data.password,
        role: data.role,
        phone: data.phone,
        preferredLanguage: data.preferredLanguage,
      });
      toast.success(t('auth.registerSuccess', 'Compte créé avec succès !'), {
        description: t(
          'auth.checkEmail',
          'Vérifiez votre email pour activer votre compte'
        ),
      });
      navigate('/auth/login', { replace: true });
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      const message =
        error?.response?.data?.message ??
        t('auth.registerError', "Une erreur s'est produite. Veuillez réessayer.");
      toast.error(t('auth.registerFailed', "Échec de l'inscription"), {
        description: message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  // ─── Animation Variants ──────────────────────────────────────────────────
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.08, delayChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: 'easeOut' } },
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 py-10 relative bg-mesh">
      <BackgroundOrbs />

      {/* Grid texture */}
      <div
        className="fixed inset-0 opacity-[0.025] pointer-events-none"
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
        className="relative z-10 w-full max-w-lg"
      >
        {/* ── Logo + Brand ──────────────────────────────────────────────────── */}
        <motion.div variants={itemVariants} className="text-center mb-7">
          <motion.div
            className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-3 relative"
            style={{
              background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
              boxShadow: '0 8px 28px rgba(99,102,241,0.4)',
            }}
            whileHover={{ scale: 1.05, rotate: -3 }}
            transition={{ type: 'spring', stiffness: 300 }}
          >
            <Pill size={26} className="text-white" />
            <motion.div
              className="absolute -top-1 -right-1 w-5 h-5 bg-emerald-400 rounded-full flex items-center justify-center"
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <ShieldCheck size={11} className="text-white" />
            </motion.div>
          </motion.div>

          <h1 className="text-2xl font-bold tracking-tight">
            <span className="gradient-text">PharmaLink</span>
            <span className="text-white ml-2">DZ</span>
          </h1>
          <p className="text-slate-400 text-sm mt-1 font-medium">
            {t('auth.createYourAccount', 'Créez votre compte')}
          </p>
        </motion.div>

        {/* ── Glass Card ────────────────────────────────────────────────────── */}
        <motion.div
          variants={itemVariants}
          className="glass rounded-2xl p-7"
          style={{ boxShadow: '0 25px 50px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.1)' }}
        >
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">

            {/* ── Role Selector ────────────────────────────────────────────── */}
            <motion.div variants={itemVariants}>
              <p className="label mb-3">
                {t('auth.selectRole', 'Sélectionnez votre rôle')}
              </p>
              <div className="grid grid-cols-3 gap-3">
                {ROLES.map((role) => {
                  const Icon = role.icon;
                  const isSelected = selectedRole === role.value;
                  return (
                    <motion.button
                      key={role.value}
                      type="button"
                      onClick={() => setValue('role', role.value, { shouldValidate: true })}
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      className={clsx(
                        'relative flex flex-col items-center gap-2 p-3.5 rounded-xl border transition-all duration-200 cursor-pointer text-center',
                        isSelected
                          ? 'border-opacity-80'
                          : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.06] hover:border-white/20'
                      )}
                      style={
                        isSelected
                          ? {
                              background: `linear-gradient(135deg, ${role.glow.replace('0.3', '0.15')} 0%, transparent 100%)`,
                              borderColor: role.border,
                              boxShadow: `0 4px 20px ${role.glow}`,
                            }
                          : {}
                      }
                    >
                      <div
                        className="w-9 h-9 rounded-xl flex items-center justify-center"
                        style={
                          isSelected
                            ? { background: role.gradient, boxShadow: `0 4px 12px ${role.glow}` }
                            : { background: 'rgba(255,255,255,0.06)' }
                        }
                      >
                        <Icon
                          size={18}
                          className={isSelected ? 'text-white' : 'text-slate-400'}
                        />
                      </div>
                      <div>
                        <p
                          className={clsx(
                            'text-xs font-semibold leading-tight',
                            isSelected ? 'text-white' : 'text-slate-400'
                          )}
                        >
                          {role.labelFr}
                        </p>
                        <p className="text-[10px] text-slate-500 leading-tight mt-0.5 hidden sm:block">
                          {role.description}
                        </p>
                      </div>
                      {isSelected && (
                        <motion.div
                          layoutId="roleCheck"
                          className="absolute top-2 right-2 w-4 h-4 rounded-full flex items-center justify-center"
                          style={{ background: role.gradient }}
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                        >
                          <ShieldCheck size={10} className="text-white" />
                        </motion.div>
                      )}
                    </motion.button>
                  );
                })}
              </div>
              {errors.role && (
                <p className="flex items-center gap-1.5 mt-2 text-xs text-red-400">
                  <AlertCircle size={12} />
                  {errors.role.message}
                </p>
              )}
            </motion.div>

            {/* ── Full Name ─────────────────────────────────────────────────── */}
            <motion.div variants={itemVariants}>
              <label htmlFor="fullName" className="label">
                {t('auth.fullName', 'Nom complet')}
              </label>
              <div className="relative">
                <User
                  size={16}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                />
                <input
                  id="fullName"
                  type="text"
                  autoComplete="name"
                  placeholder={t('auth.fullNamePlaceholder', 'Mohamed Benali')}
                  {...register('fullName')}
                  className={clsx('input pl-11', errors.fullName && 'input-error')}
                />
              </div>
              <FieldError message={errors.fullName?.message} />
            </motion.div>

            {/* ── Email ─────────────────────────────────────────────────────── */}
            <motion.div variants={itemVariants}>
              <label htmlFor="reg-email" className="label">
                {t('auth.email', 'Adresse email')}
              </label>
              <div className="relative">
                <Mail
                  size={16}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                />
                <input
                  id="reg-email"
                  type="email"
                  autoComplete="email"
                  placeholder="votre@email.com"
                  {...register('email')}
                  className={clsx('input pl-11', errors.email && 'input-error')}
                />
              </div>
              <FieldError message={errors.email?.message} />
            </motion.div>

            {/* ── Phone ─────────────────────────────────────────────────────── */}
            <motion.div variants={itemVariants}>
              <label htmlFor="phone" className="label">
                {t('auth.phone', 'Numéro de téléphone')}
              </label>
              <div className="relative">
                <Phone
                  size={16}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                />
                <input
                  id="phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="+213 6XX XXX XXX"
                  {...register('phone')}
                  className={clsx('input pl-11', errors.phone && 'input-error')}
                />
              </div>
              <FieldError message={errors.phone?.message} />
              <p className="text-[11px] text-slate-600 mt-1">
                {t('auth.phoneHint', 'Format algérien : +213XXXXXXXXX ou 0XXXXXXXXX')}
              </p>
            </motion.div>

            {/* ── Password ──────────────────────────────────────────────────── */}
            <motion.div variants={itemVariants}>
              <label htmlFor="reg-password" className="label">
                {t('auth.password', 'Mot de passe')}
              </label>
              <div className="relative">
                <Lock
                  size={16}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                />
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="••••••••"
                  {...register('password', {
                    onChange: (e) => setPasswordValue(e.target.value),
                  })}
                  className={clsx(
                    'input pl-11 pr-11',
                    errors.password && 'input-error'
                  )}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition-colors"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {/* Password strength bar */}
              {passwordValue && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mt-2"
                >
                  <div className="flex gap-1 mb-1">
                    {[1, 2, 3, 4, 5].map((bar) => (
                      <div
                        key={bar}
                        className="h-1 flex-1 rounded-full transition-all duration-300"
                        style={{
                          background:
                            passwordStrength.score >= bar
                              ? passwordStrength.color
                              : 'rgba(255,255,255,0.08)',
                        }}
                      />
                    ))}
                  </div>
                  <p className="text-[11px]" style={{ color: passwordStrength.color }}>
                    {passwordStrength.label}
                  </p>
                </motion.div>
              )}
              <FieldError message={errors.password?.message} />
            </motion.div>

            {/* ── Confirm Password ──────────────────────────────────────────── */}
            <motion.div variants={itemVariants}>
              <label htmlFor="confirmPassword" className="label">
                {t('auth.confirmPassword', 'Confirmer le mot de passe')}
              </label>
              <div className="relative">
                <Lock
                  size={16}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                />
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="••••••••"
                  {...register('confirmPassword')}
                  className={clsx(
                    'input pl-11 pr-11',
                    errors.confirmPassword && 'input-error'
                  )}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((p) => !p)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition-colors"
                >
                  {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <FieldError message={errors.confirmPassword?.message} />
            </motion.div>

            {/* ── Language Preference ───────────────────────────────────────── */}
            <motion.div variants={itemVariants}>
              <label className="label flex items-center gap-2">
                <Languages size={14} className="text-slate-400" />
                {t('auth.preferredLanguage', 'Langue préférée')}
              </label>
              <div className="grid grid-cols-2 gap-3">
                {LANGUAGES.map((lang) => {
                  const isSelected = selectedLang === lang.value;
                  return (
                    <motion.button
                      key={lang.value}
                      type="button"
                      onClick={() =>
                        setValue('preferredLanguage', lang.value, { shouldValidate: true })
                      }
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className={clsx(
                        'flex items-center gap-3 p-3 rounded-xl border transition-all duration-200',
                        isSelected
                          ? 'border-blue-500/50 bg-blue-500/10 text-white'
                          : 'border-white/10 bg-white/[0.03] text-slate-400 hover:bg-white/[0.06] hover:border-white/20'
                      )}
                      style={
                        isSelected
                          ? { boxShadow: '0 4px 16px rgba(59,130,246,0.2)' }
                          : {}
                      }
                    >
                      <span className="text-xl">{lang.flag}</span>
                      <span className="text-sm font-medium">{lang.label}</span>
                      {isSelected && (
                        <motion.div
                          className="ml-auto w-4 h-4 rounded-full bg-blue-500 flex items-center justify-center"
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                        >
                          <ShieldCheck size={10} className="text-white" />
                        </motion.div>
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>

            {/* ── Submit ────────────────────────────────────────────────────── */}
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
                      {t('auth.creatingAccount', 'Création en cours...')}
                    </motion.span>
                  ) : (
                    <motion.span
                      key="idle"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex items-center gap-2"
                    >
                      {t('auth.createAccount', 'Créer mon compte')}
                      <ArrowRight size={18} />
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            </motion.div>
          </form>

          {/* ── Back to Login ─────────────────────────────────────────────── */}
          <div className="relative my-5">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/10" />
            </div>
            <div className="relative flex justify-center">
              <span className="px-4 text-xs text-slate-500">
                {t('auth.alreadyAccount', 'Vous avez déjà un compte ?')}
              </span>
            </div>
          </div>

          <Link
            to="/auth/login"
            className="btn-secondary w-full flex items-center justify-center gap-2 font-semibold text-sm py-3 rounded-xl"
          >
            <ChevronLeft size={16} />
            {t('auth.backToLogin', 'Se connecter')}
          </Link>
        </motion.div>

        {/* ── Footer ──────────────────────────────────────────────────────── */}
        <motion.p
          variants={itemVariants}
          className="text-center text-xs text-slate-600 mt-5"
        >
          {t('auth.termsNotice', 'En créant un compte, vous acceptez nos')}{' '}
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
