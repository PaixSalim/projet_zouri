/* import React, { useEffect, useState } from 'react';
import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react';

const ICONS = {
  success: <CheckCircle className="w-5 h-5 text-green-500 flex-none" />,
  error:   <XCircle    className="w-5 h-5 text-red-500   flex-none" />,
  warning: <AlertTriangle className="w-5 h-5 text-yellow-500 flex-none" />,
  info:    <Info       className="w-5 h-5 text-blue-500  flex-none" />,
};

const STYLES = {
  success: 'border-l-4 border-green-500  bg-white',
  error:   'border-l-4 border-red-500    bg-white',
  warning: 'border-l-4 border-yellow-500 bg-white',
  info:    'border-l-4 border-blue-500   bg-white',
};

const ToastItem = ({ toast, onRemove }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Entrée
    const t1 = setTimeout(() => setVisible(true), 10);
    // Sortie avant suppression
    const t2 = setTimeout(() => setVisible(false), toast.duration - 300);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [toast.duration]);

  return (
    <div
      className={`flex items-start gap-3 px-4 py-3 rounded-lg shadow-lg max-w-sm w-full
        transition-all duration-300 ease-in-out
        ${STYLES[toast.type]}
        ${visible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-8'}`}
    >
      {ICONS[toast.type]}
      <div className="flex-1 min-w-0">
        {toast.title && (
          <p className="text-sm font-semibold text-slate-800">{toast.title}</p>
        )}
        <p className="text-sm text-slate-600">{toast.message}</p>
      </div>
      <button
        onClick={() => onRemove(toast.id)}
        className="flex-none text-slate-400 hover:text-slate-600 transition-colors"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

const Toast = ({ toasts, onRemove }) => {
  if (!toasts.length) return null;

  return (
    <div className="fixed top-5 right-5 z-[9999] flex flex-col gap-3 pointer-events-none">
      {toasts.map((toast) => (
        <div key={toast.id} className="pointer-events-auto">
          <ToastItem toast={toast} onRemove={onRemove} />
        </div>
      ))}
    </div>
  );
};

export default Toast;
 */