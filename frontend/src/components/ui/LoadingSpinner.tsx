import { clsx } from 'clsx';

type SpinnerSize = 'sm' | 'md' | 'lg';

interface LoadingSpinnerProps {
  size?: SpinnerSize;
  className?: string;
}

const sizeMap: Record<SpinnerSize, { outer: string; inner: string }> = {
  sm: { outer: 'w-5 h-5', inner: 'w-3 h-3' },
  md: { outer: 'w-9 h-9', inner: 'w-5 h-5' },
  lg: { outer: 'w-14 h-14', inner: 'w-9 h-9' },
};

export default function LoadingSpinner({ size = 'md', className }: LoadingSpinnerProps) {
  const { outer, inner } = sizeMap[size];

  return (
    <span
      role="status"
      aria-label="Chargement…"
      className={clsx('relative inline-flex items-center justify-center', outer, className)}
    >
      {/* Outer ring — gradient sweep */}
      <span
        className={clsx(
          'absolute inset-0 rounded-full animate-spin',
          outer
        )}
        style={{
          background:
            'conic-gradient(from 0deg, transparent 0%, #3b82f6 40%, #818cf8 70%, transparent 100%)',
        }}
      />

      {/* Mid blur glow */}
      <span
        className={clsx(
          'absolute inset-0 rounded-full animate-spin blur-[2px] opacity-50',
          outer
        )}
        style={{
          background:
            'conic-gradient(from 180deg, transparent 0%, #60a5fa 50%, transparent 100%)',
          animationDuration: '1.4s',
        }}
      />

      {/* Inner dark cutout */}
      <span
        className={clsx(
          'relative rounded-full z-10',
          inner
        )}
        style={{
          background: 'linear-gradient(135deg, #0d1117 0%, #0f1923 100%)',
        }}
      />
    </span>
  );
}

/** Centered full-area spinner — useful for page/section loading states */
export function FullPageSpinner() {
  return (
    <div className="flex items-center justify-center w-full min-h-[240px]">
      <div className="flex flex-col items-center gap-4">
        <LoadingSpinner size="lg" />
        <span
          className="text-sm font-medium text-slate-400 animate-pulse"
          style={{ animationDuration: '1.5s' }}
        >
          Chargement…
        </span>
      </div>
    </div>
  );
}
