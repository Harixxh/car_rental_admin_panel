import { useState, useEffect, useCallback } from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';

const ConfirmDialog = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  actionName,
  showReasonField = false,
  variant = 'danger'
}) => {
  const [reason, setReason] = useState('');

  const handleClose = useCallback(() => {
    setReason('');
    onClose();
  }, [onClose]);

  const handleConfirm = () => {
    onConfirm(reason);
    setReason('');
    onClose();
  };

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && isOpen) {
        handleClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, handleClose]);

  if (!isOpen) return null;

  const Icon = variant === 'danger' ? AlertTriangle : CheckCircle2;
  const iconColorClass = variant === 'danger' ? 'text-rose-600' : 'text-emerald-600';
  const confirmButtonClass = variant === 'danger'
    ? 'bg-rose-600 hover:bg-rose-500'
    : 'bg-blue-600 hover:bg-blue-700';

  return (
    <div className="fixed inset-0 bg-slate-900/60 z-50 backdrop-blur-sm" onClick={handleClose}>
      <div className="fixed inset-0 overflow-y-auto">
        <div className="flex min-h-screen items-center justify-center p-4">
          <div
            className="relative bg-white rounded-2xl shadow-xl ring-1 ring-slate-200 w-full max-w-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5">
              <div className="flex items-start gap-3">
                <Icon className={`h-6 w-6 shrink-0 mt-0.5 ${iconColorClass}`} />
                <div className="flex-1">
                  <h3 className="text-base font-semibold font-display text-slate-900">{title}</h3>
                  <p className="text-sm text-slate-600 mt-1">{message}</p>
                </div>
              </div>

              {showReasonField && (
                <div className="mt-4">
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Reason/Comment</label>
                  <textarea
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    rows="3"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Please provide a reason..."
                  />
                </div>
              )}

              <div className="flex justify-end gap-2 mt-5">
                <button
                  onClick={handleClose}
                  className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirm}
                  className={`px-4 py-2 text-white rounded-lg text-sm font-medium ${confirmButtonClass}`}
                >
                  {actionName || 'Confirm'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;
