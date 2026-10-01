// components/ConfirmDialog.tsx
import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string | React.ReactNode;
  onConfirm: () => void;
  onCancel: () => void;
  confirmText?: string;
  cancelText?: string;
  confirmClass?: string;
  type?: 'danger' | 'success' | 'info' | 'warning';
  icon?: React.ReactNode;
}

const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  title,
  message,
  onConfirm,
  onCancel,
  confirmText = 'Supprimer',
  cancelText = 'Annuler',
  confirmClass = 'bg-red-500 hover:bg-red-600 text-white',
  type = 'danger',
  icon,
}) => {
  if (!isOpen) return null;

  // Icônes par type
  const typeIcons = {
    danger: <AlertTriangle className="w-5 h-5 text-red-500" />,
    success: <AlertTriangle className="w-5 h-5 text-green-500" />,
    info: <AlertTriangle className="w-5 h-5 text-blue-500" />,
    warning: <AlertTriangle className="w-5 h-5 text-orange-500" />,
  };

  const dialogIcon = icon || typeIcons[type];
  const bgColor = {
    danger: 'bg-red-100',
    success: 'bg-green-100',
    info: 'bg-blue-100',
    warning: 'bg-orange-100',
  }[type];

  return (
    <div className="fixed inset-0 z-[9998] flex items-center justify-center">
      <div className="absolute inset-0 bg-black bg-opacity-40" onClick={onCancel} />
      <div
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 intro-y"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
      >
        <div className="flex items-start gap-4">
          <div className={`w-10 h-10 rounded-full ${bgColor} flex items-center justify-center flex-none`}>
            {dialogIcon}
          </div>
          <div className="flex-1">
            <h3 id="confirm-dialog-title" className="text-base font-semibold text-gray-800 mb-1">
              {title}
            </h3>
            <p className="text-sm text-gray-500">{message}</p>
          </div>
          <button onClick={onCancel} className="text-gray-400 hover:text-gray-600 flex-none" aria-label="Fermer">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <button
            onClick={onCancel}
            className="button border border-gray-300 text-gray-700 hover:bg-gray-50"
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            className={`button shadow-md ${confirmClass}`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;