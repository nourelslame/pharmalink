import { motion } from 'framer-motion';
import { type LucideIcon } from 'lucide-react';
import { clsx } from 'clsx';

interface PageHeaderAction {
  label: string;
  onClick: () => void;
  icon?: LucideIcon;
  variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'ghost';
}

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  actions?: PageHeaderAction[];
  /** Extra content in the right slot (e.g. filters, tabs) */
  rightSlot?: React.ReactNode;
  className?: string;
}

const variantClassMap: Record<NonNullable<PageHeaderAction['variant']>, string> = {
  primary: 'btn-primary',
  secondary: 'btn-secondary',
  success: 'btn-success',
  danger: 'btn-danger',
  ghost: 'btn-ghost',
};

const containerVariants = {
  hidden: { opacity: 0, y: -16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] },
  },
};

const actionVariants = {
  hidden: { opacity: 0, x: 12 },
  visible: (i: number) => ({
    opacity: 1,
    x: 0,
    transition: { delay: 0.1 + i * 0.07, duration: 0.35, ease: 'easeOut' },
  }),
};

export default function PageHeader({
  title,
  subtitle,
  actions,
  rightSlot,
  className,
}: PageHeaderProps) {
  return (
    <motion.header
      className={clsx(
        'flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8',
        className
      )}
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Left — title block */}
      <div className="flex flex-col gap-1 min-w-0">
        <h1 className="text-2xl font-bold text-white tracking-tight truncate">
          {title}
        </h1>
        {subtitle && (
          <p className="text-sm text-slate-400 truncate">{subtitle}</p>
        )}
      </div>

      {/* Right — actions + optional slot */}
      {(actions?.length || rightSlot) && (
        <div className="flex items-center gap-3 shrink-0 flex-wrap">
          {rightSlot}
          {actions?.map((action, i) => {
            const ActionIcon = action.icon;
            return (
              <motion.button
                key={action.label}
                custom={i}
                variants={actionVariants}
                initial="hidden"
                animate="visible"
                className={clsx(
                  'btn',
                  variantClassMap[action.variant ?? 'primary']
                )}
                onClick={action.onClick}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
              >
                {ActionIcon && <ActionIcon size={16} />}
                {action.label}
              </motion.button>
            );
          })}
        </div>
      )}
    </motion.header>
  );
}
