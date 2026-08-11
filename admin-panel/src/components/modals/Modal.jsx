import { useEffect } from 'react';
import { X } from 'lucide-react';

const Modal = ({ isOpen, onClose, title, children, size = 'md' }) => {
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sizeClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    '2xl': 'max-w-2xl',
    '3xl': 'max-w-3xl',
    full: 'max-w-full'
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 z-50 backdrop-blur-sm" onClick={onClose}>
      <div className="fixed inset-0 overflow-y-auto">
        <div className="flex min-h-screen items-center justify-center p-4">
          <div
            className={`relative bg-white rounded-2xl shadow-xl ring-1 ring-slate-200 w-full ${sizeClasses[size] || sizeClasses.md}`}
            onClick={(e) => e.stopPropagation()}
          >
            {title && (
              <div className="border-b border-slate-200 p-5 flex items-start justify-between">
                <h3 className="text-base font-semibold font-display text-slate-900">{title}</h3>
                <button
                  onClick={onClose}
                  className="text-slate-400 hover:text-slate-600 p-1 -m-1 focus:outline-none transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            )}

            <div className="p-5">
              {children}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Modal;
