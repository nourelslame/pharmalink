import { useState, useCallback, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import {
  Search,
  Pill,
  ChevronLeft,
  ChevronRight,
  Store,
  ShieldCheck,
  Filter,
  Loader2,
  PackageSearch,
  ClipboardList,
  Building2,
} from 'lucide-react';
import { useMedicinesList, type MedicineCategory, type Medicine } from '../../hooks/useMedicines';
import { useAuthStore } from '../../store/authStore';

// ─── Constants ─────────────────────────────────────────────────────────────

const CATEGORIES: { value: MedicineCategory | ''; labelFr: string; labelAr: string }[] = [
  { value: '', labelFr: 'Toutes catégories', labelAr: 'جميع الفئات' },
  { value: 'antibiotics', labelFr: 'Antibiotiques', labelAr: 'مضادات حيوية' },
  { value: 'analgesics', labelFr: 'Analgésiques', labelAr: 'مسكنات الألم' },
  { value: 'antihypertensives', labelFr: 'Antihypertenseurs', labelAr: 'خافضات ضغط الدم' },
  { value: 'antidiabetics', labelFr: 'Antidiabétiques', labelAr: 'مضادات السكري' },
  { value: 'antihistamines', labelFr: 'Antihistaminiques', labelAr: 'مضادات الهيستامين' },
  { value: 'vitamins', labelFr: 'Vitamines', labelAr: 'فيتامينات' },
  { value: 'cardiovascular', labelFr: 'Cardiovasculaire', labelAr: 'القلب والأوعية' },
  { value: 'dermatology', labelFr: 'Dermatologie', labelAr: 'الأمراض الجلدية' },
  { value: 'gastrointestinal', labelFr: 'Gastro-intestinal', labelAr: 'الجهاز الهضمي' },
  { value: 'respiratory', labelFr: 'Respiratoire', labelAr: 'الجهاز التنفسي' },
  { value: 'neurology', labelFr: 'Neurologie', labelAr: 'الأعصاب' },
  { value: 'oncology', labelFr: 'Oncologie', labelAr: 'الأورام' },
  { value: 'ophthalmology', labelFr: 'Ophtalmologie', labelAr: 'طب العيون' },
  { value: 'other', labelFr: 'Autre', labelAr: 'أخرى' },
];

const CATEGORY_COLORS: Record<string, string> = {
  antibiotics: 'bg-red-500/20 text-red-300 border-red-500/30',
  analgesics: 'bg-orange-500/20 text-orange-300 border-orange-500/30',
  antihypertensives: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  antidiabetics: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
  antihistamines: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
  vitamins: 'bg-green-500/20 text-green-300 border-green-500/30',
  cardiovascular: 'bg-pink-500/20 text-pink-300 border-pink-500/30',
  dermatology: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
  gastrointestinal: 'bg-teal-500/20 text-teal-300 border-teal-500/30',
  respiratory: 'bg-sky-500/20 text-sky-300 border-sky-500/30',
  neurology: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
  oncology: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
  ophthalmology: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
  other: 'bg-slate-500/20 text-slate-300 border-slate-500/30',
};

const LIMIT = 12;

// ─── Sub-components ────────────────────────────────────────────────────────

function MedicinePlaceholderImage({ name }: { name: string }) {
  const initial = name.charAt(0).toUpperCase();
  return (
    <div className="flex h-full w-full items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-600/20">
      <span className="text-4xl font-black text-emerald-400/60 select-none">{initial}</span>
    </div>
  );
}

interface MedicineCardProps {
  medicine: Medicine;
  index: number;
  isPatient: boolean;
  lang: string;
}

function MedicineCard({ medicine, index, isPatient, lang }: MedicineCardProps) {
  const { t } = useTranslation();
  const displayName = lang === 'ar' && medicine.nameAr ? medicine.nameAr : medicine.nameFr;
  const categoryColor = CATEGORY_COLORS[medicine.category] ?? CATEGORY_COLORS.other;
  const categoryLabel = CATEGORIES.find((c) => c.value === medicine.category);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.35, delay: index * 0.05, ease: 'easeOut' }}
      className="group relative"
    >
      <Link to={`/medicines/${medicine._id}`} className="block h-full">
        <div className="relative h-full overflow-hidden rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl transition-all duration-300 hover:border-emerald-500/40 hover:bg-white/10 hover:shadow-2xl hover:shadow-emerald-500/10 hover:-translate-y-1">
          {/* Image area */}
          <div className="relative h-44 overflow-hidden rounded-t-2xl bg-gradient-to-br from-slate-800/60 to-slate-900/60">
            {medicine.imageUrl ? (
              <img
                src={medicine.imageUrl}
                alt={displayName}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.display = 'none';
                  const sibling = e.currentTarget.nextElementSibling as HTMLElement | null;
                  if (sibling) sibling.style.display = 'flex';
                }}
              />
            ) : null}
            <div
              className={`absolute inset-0 ${medicine.imageUrl ? 'hidden' : 'flex'}`}
              aria-hidden
            >
              <MedicinePlaceholderImage name={medicine.nameFr} />
            </div>

            {/* Prescription badge */}
            {medicine.prescriptionRequired && (
              <div className="absolute top-3 right-3 flex items-center gap-1 rounded-full border border-amber-400/30 bg-amber-500/20 px-2 py-0.5 backdrop-blur-sm">
                <ShieldCheck size={11} className="text-amber-400" />
                <span className="text-[10px] font-semibold text-amber-300">
                  {t('medicines.prescriptionRequired')}
                </span>
              </div>
            )}

            {/* Inactive overlay */}
            {!medicine.isActive && (
              <div className="absolute inset-0 flex items-center justify-center bg-slate-900/70 backdrop-blur-sm">
                <span className="rounded-full border border-red-400/30 bg-red-500/20 px-3 py-1 text-xs font-semibold text-red-300">
                  Discontinué
                </span>
              </div>
            )}
          </div>

          {/* Body */}
          <div className="flex flex-col gap-3 p-4">
            {/* Category */}
            <span
              className={`inline-flex w-fit items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${categoryColor}`}
            >
              {lang === 'ar'
                ? categoryLabel?.labelAr
                : categoryLabel?.labelFr}
            </span>

            {/* Name */}
            <div>
              <h3 className="line-clamp-1 text-base font-bold text-white group-hover:text-emerald-300 transition-colors">
                {displayName}
              </h3>
              <p className="mt-0.5 text-xs text-slate-400 line-clamp-1">{medicine.genericName}</p>
            </div>

            {/* Dosage forms */}
            <div className="flex flex-wrap gap-1.5">
              {medicine.dosageForms.slice(0, 3).map((form) => (
                <span
                  key={form}
                  className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-medium text-slate-300"
                >
                  {form}
                </span>
              ))}
              {medicine.dosageForms.length > 3 && (
                <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-medium text-slate-400">
                  +{medicine.dosageForms.length - 3}
                </span>
              )}
            </div>

            {/* Manufacturer */}
            <div className="flex items-center gap-1.5 text-slate-400">
              <Building2 size={12} />
              <span className="text-xs line-clamp-1">{medicine.manufacturer}</span>
            </div>

            {/* Pharmacy count + Reserve */}
            <div className="mt-1 flex items-center justify-between border-t border-white/5 pt-3">
              <div className="flex items-center gap-1.5">
                <Store size={13} className="text-emerald-400" />
                <span className="text-xs text-slate-300">
                  {t('medicines.availableIn')}{' '}
                  <strong className="text-emerald-400">{medicine.pharmacyCount ?? 0}</strong>{' '}
                  {t('medicines.pharmacies')}
                </span>
              </div>

              {isPatient && (
                <motion.button
                  whileTap={{ scale: 0.94 }}
                  onClick={(e) => {
                    e.preventDefault();
                    // Navigation handled by Link parent; click navigates to detail
                  }}
                  className="flex items-center gap-1 rounded-lg bg-emerald-500/20 px-2.5 py-1 text-xs font-semibold text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30 transition-colors"
                >
                  <ClipboardList size={11} />
                  Réserver
                </motion.button>
              )}
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────

export function MedicinesPage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const user = useAuthStore((s) => s.user);
  const isPatient = user?.role === 'patient';

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [category, setCategory] = useState<MedicineCategory | ''>('');
  const [page, setPage] = useState(1);
  const [filterOpen, setFilterOpen] = useState(false);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const { data, isLoading, isFetching } = useMedicinesList({
    search: debouncedSearch,
    category,
    page,
    limit: LIMIT,
  });

  const medicines = data?.data ?? [];
  const totalPages = data?.totalPages ?? 1;
  const total = data?.total ?? 0;

  const handleCategoryChange = useCallback((val: MedicineCategory | '') => {
    setCategory(val);
    setPage(1);
    setFilterOpen(false);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 px-4 py-8 sm:px-8">
      {/* ── Hero header ─── */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-10 text-center"
      >
        <div className="mb-4 inline-flex items-center justify-center rounded-full border border-emerald-500/30 bg-emerald-500/10 p-4">
          <Pill className="h-8 w-8 text-emerald-400" />
        </div>
        <h1 className="text-4xl font-black text-white">
          {t('medicines.title')}
        </h1>
        <p className="mt-2 text-slate-400">
          {total > 0 ? (
            <>{total} médicaments disponibles dans le catalogue</>
          ) : (
            'Parcourez notre catalogue complet de médicaments'
          )}
        </p>
      </motion.div>

      {/* ── Search + Filter bar ─── */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="mb-8 flex flex-col gap-3 sm:flex-row"
      >
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder={t('medicines.searchPlaceholder')}
            className="w-full rounded-xl border border-white/10 bg-white/5 pl-11 pr-4 py-3 text-sm text-white placeholder-slate-500 backdrop-blur-xl outline-none transition-all focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/20"
          />
          {isFetching && (
            <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-emerald-400" />
          )}
        </div>

        {/* Category filter – desktop dropdown */}
        <div className="relative sm:w-64">
          <button
            onClick={() => setFilterOpen((o) => !o)}
            className="flex w-full items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-300 backdrop-blur-xl transition-all hover:border-emerald-500/40 hover:bg-white/10"
          >
            <div className="flex items-center gap-2">
              <Filter size={14} className="text-emerald-400" />
              {category
                ? (lang === 'ar'
                    ? CATEGORIES.find((c) => c.value === category)?.labelAr
                    : CATEGORIES.find((c) => c.value === category)?.labelFr)
                : (lang === 'ar' ? 'جميع الفئات' : 'Toutes catégories')}
            </div>
            <ChevronLeft
              size={14}
              className={`transition-transform ${filterOpen ? '-rotate-90' : 'rotate-180'}`}
            />
          </button>

          <AnimatePresence>
            {filterOpen && (
              <motion.ul
                initial={{ opacity: 0, y: -6, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.97 }}
                transition={{ duration: 0.18 }}
                className="absolute right-0 z-50 mt-2 max-h-72 w-full overflow-y-auto rounded-xl border border-white/10 bg-slate-800/90 p-1.5 shadow-2xl shadow-black/40 backdrop-blur-xl"
              >
                {CATEGORIES.map((cat) => (
                  <li key={cat.value}>
                    <button
                      onClick={() => handleCategoryChange(cat.value)}
                      className={`w-full rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                        category === cat.value
                          ? 'bg-emerald-500/20 text-emerald-300 font-semibold'
                          : 'text-slate-300 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      {lang === 'ar' ? cat.labelAr : cat.labelFr}
                    </button>
                  </li>
                ))}
              </motion.ul>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* ── Category chips (horizontal scroll) ─── */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="mb-8 flex gap-2 overflow-x-auto pb-2 scrollbar-none"
      >
        {CATEGORIES.map((cat) => (
          <button
            key={cat.value}
            onClick={() => handleCategoryChange(cat.value)}
            className={`flex-shrink-0 rounded-full border px-4 py-1.5 text-xs font-semibold transition-all duration-200 ${
              category === cat.value
                ? 'border-emerald-500/60 bg-emerald-500/20 text-emerald-300 shadow-lg shadow-emerald-500/20'
                : 'border-white/10 bg-white/5 text-slate-400 hover:border-white/20 hover:bg-white/10 hover:text-slate-200'
            }`}
          >
            {lang === 'ar' ? cat.labelAr : cat.labelFr}
          </button>
        ))}
      </motion.div>

      {/* ── Grid / States ─── */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center gap-4 py-32">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          >
            <Loader2 className="h-10 w-10 text-emerald-400" />
          </motion.div>
          <p className="text-slate-400">{t('common.loading')}</p>
        </div>
      ) : medicines.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center justify-center gap-4 py-32"
        >
          <div className="rounded-full border border-white/10 bg-white/5 p-6">
            <PackageSearch className="h-12 w-12 text-slate-500" />
          </div>
          <p className="text-lg font-semibold text-slate-400">
            {t('medicines.noResults')}
          </p>
          {debouncedSearch && (
            <button
              onClick={() => {
                setSearchInput('');
                setDebouncedSearch('');
              }}
              className="text-sm text-emerald-400 hover:underline"
            >
              Effacer la recherche
            </button>
          )}
        </motion.div>
      ) : (
        <AnimatePresence mode="wait">
          <motion.div
            key={`${debouncedSearch}-${category}-${page}`}
            className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            {medicines.map((medicine, index) => (
              <MedicineCard
                key={medicine._id}
                medicine={medicine}
                index={index}
                isPatient={isPatient}
                lang={lang}
              />
            ))}
          </motion.div>
        </AnimatePresence>
      )}

      {/* ── Pagination ─── */}
      {totalPages > 1 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="mt-12 flex items-center justify-center gap-2"
        >
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-300 transition-all hover:border-emerald-500/40 hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft size={16} />
            {t('common.back')}
          </button>

          <div className="flex items-center gap-1">
            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 2)
              .reduce<(number | '...')[]>((acc, p, idx, arr) => {
                if (idx > 0 && typeof arr[idx - 1] === 'number' && (p as number) - (arr[idx - 1] as number) > 1) {
                  acc.push('...');
                }
                acc.push(p);
                return acc;
              }, [])
              .map((p, idx) =>
                p === '...' ? (
                  <span key={`ellipsis-${idx}`} className="px-2 text-slate-500">
                    …
                  </span>
                ) : (
                  <button
                    key={p}
                    onClick={() => setPage(p as number)}
                    className={`h-10 w-10 rounded-xl text-sm font-semibold transition-all ${
                      page === p
                        ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30'
                        : 'border border-white/10 bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {p}
                  </button>
                )
              )}
          </div>

          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-300 transition-all hover:border-emerald-500/40 hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            {t('common.next')}
            <ChevronRight size={16} />
          </button>
        </motion.div>
      )}
    </div>
  );
}
