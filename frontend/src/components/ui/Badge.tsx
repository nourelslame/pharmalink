import { useTranslation } from 'react-i18next';
import { clsx } from 'clsx';

export type StatusType =
  | 'pending'
  | 'active'
  | 'suspended'
  | 'rejected'
  | 'confirmed'
  | 'ready'
  | 'picked_up'
  | 'cancelled'
  | 'expired'
  | 'accepted'
  | 'processing'
  | 'shipped'
  | 'delivered';

type BadgeColor = 'blue' | 'green' | 'yellow' | 'red' | 'gray' | 'purple';

const statusColorMap: Record<StatusType, BadgeColor> = {
  pending: 'yellow',
  active: 'green',
  suspended: 'red',
  rejected: 'red',
  confirmed: 'blue',
  ready: 'green',
  picked_up: 'purple',
  cancelled: 'red',
  expired: 'gray',
  accepted: 'green',
  processing: 'blue',
  shipped: 'purple',
  delivered: 'green',
};

const dotColorMap: Record<BadgeColor, string> = {
  blue: 'bg-blue-400',
  green: 'bg-emerald-400',
  yellow: 'bg-yellow-400',
  red: 'bg-red-400',
  gray: 'bg-slate-400',
  purple: 'bg-purple-400',
};

const badgeClassMap: Record<BadgeColor, string> = {
  blue: 'badge-blue',
  green: 'badge-green',
  yellow: 'badge-yellow',
  red: 'badge-red',
  gray: 'badge-gray',
  purple: 'badge-purple',
};

interface BadgeProps {
  status: StatusType;
  className?: string;
}

export default function Badge({ status, className }: BadgeProps) {
  const { t } = useTranslation();
  const color = statusColorMap[status];

  return (
    <span className={clsx(badgeClassMap[color], className)}>
      <span
        className={clsx(
          'w-1.5 h-1.5 rounded-full shrink-0',
          dotColorMap[color],
          // Pulse for "in-progress" statuses
          (status === 'pending' || status === 'processing') && 'animate-pulse'
        )}
      />
      {t(`status.${status}`)}
    </span>
  );
}
