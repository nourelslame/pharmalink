import { AlertTriangle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { clsx } from 'clsx';
import Modal from './Modal';

type ConfirmType = 'danger' | 'default';

interface ConfirmDialogProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  title?: string;
  message: string;
  type?: ConfirmType;
  confirmLabel?: string;
  cancelLabel?: string;
  isLoading?: boolean;
}

export default function ConfirmDialog({
  isOpen,
  onConfirm,
  onCancel,
  title,
  message,
  type = 'default',
  confirmLabel,
  cancelLabel,
  isLoading = false,
}: ConfirmDialogProps) {
  const { t } = useTranslation();

  const isDanger = type === 'danger';

  const resolvedTitle =
    title ?? (isDanger ? t('common.delete') : t('common.confirm'));

  return (
    <Modal isOpen={isOpen} onClose={onCancel} title={resolvedTitle} size="sm">
      <div className="flex flex-col gap-5">
        {/* Icon + message */}
        <div className="flex items-start gap-4">
          {isDanger && (
            <span
              className={clsx(
                'flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-full',
                'bg-red-500/15 border border-red-500/30'
              )}
            >
              <AlertTriangle size={20} className="text-red-400" />
            </span>
          )}
          <p className="text-sm text-slate-300 leading-relaxed pt-0.5">
            {message}
          </p>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-1">
          <button
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={isLoading}
          >
            {cancelLabel ?? t('common.cancel')}
          </button>
          <button
            className={clsx(
              'btn',
              isDanger ? 'btn-danger' : 'btn-primary',
              isLoading && 'opacity-60 cursor-not-allowed'
            )}
            onClick={onConfirm}
            disabled={isLoading}
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <span
                  className="inline-block w-3.5 h-3.5 rounded-full border-2 border-white/30 border-t-white animate-spin"
                />
                {t('common.loading')}
              </span>
            ) : (
              confirmLabel ?? t('common.confirm')
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
}
