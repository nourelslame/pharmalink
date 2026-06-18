import { motion } from 'framer-motion';
import { type LucideIcon, PackageSearch } from 'lucide-react';
import { clsx } from 'clsx';

interface EmptyStateProps {
  /** Lucide icon component. Defaults to PackageSearch. */
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
    variant?: 'primary' | 'secondary';
  };
  className?: string;
}

const containerVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] },
  },
};

const iconVariants = {
  hidden: { scale: 0.7, opacity: 0 },
  visible: {
    scale: 1,
    opacity: 1,
    transition: { delay: 0.1, duration: 0.45, ease: [0.16, 1, 0.3, 1] },
  },
};

const orbVariants = {
  animate: {
    scale: [1, 1.12, 1],
    opacity: [0.15, 0.28, 0.15],
    transition: { duration: 3.5, repeat: Infinity, ease: 'easeInOut' },
  },
};

export default function EmptyState({
  icon: Icon = PackageSearch,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <motion.div
      className={clsx(
        'flex flex-col items-center justify-center gap-6 py-16 px-8 text-center',
        className
      )}
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Animated illustration */}
      <div className="relative">
        {/* Background orbs */}
        <motion.span
          className="absolute inset-0 rounded-full bg-blue-500"
          variants={orbVariants}
          animate="animate"
          style={{ filter: 'blur(24px)', transform: 'scale(1.6)' }}
        />
        <motion.span
          className="absolute inset-0 rounded-full bg-purple-500"
          variants={orbVariants}
          animate="animate"
          style={{
            filter: 'blur(32px)',
            transform: 'scale(2)',
            animationDelay: '1s',
          }}
        />

        {/* Icon container */}
        <motion.div
          className={clsx(
            'relative z-10 flex items-center justify-center',
            'w-20 h-20 rounded-2xl',
            'bg-gradient-to-br from-blue-500/20 to-purple-500/20',
            'border border-white/10 backdrop-blur-sm'
          )}
          variants={iconVariants}
        >
          <Icon size={36} className="text-blue-300" strokeWidth={1.5} />
        </motion.div>
      </div>

      {/* Text content */}
      <div className="flex flex-col items-center gap-2 max-w-xs">
        <h3 className="text-lg font-semibold text-white">{title}</h3>
        {description && (
          <p className="text-sm text-slate-400 leading-relaxed">{description}</p>
        )}
      </div>

      {/* Optional action */}
      {action && (
        <motion.button
          className={clsx(
            'btn',
            action.variant === 'secondary' ? 'btn-secondary' : 'btn-primary'
          )}
          onClick={action.onClick}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.35 }}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
        >
          {action.label}
        </motion.button>
      )}
    </motion.div>
  );
}
