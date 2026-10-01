
import React, {useEffect} from 'react';
import { AlertTriangle, X, CheckCircle, Info, AlertCircle } from 'lucide-react';

// Types pour les props
interface ConfirmDialogProps {
    /**
     * Contrôle l'affichage du dialogue
     */
    isOpen: boolean;

    /**
     * Titre du dialogue
     */
    title: string;

    /**
     * Message à afficher
     */
    message: string | React.ReactNode;

    /**
     * Fonction appelée lors de la confirmation
     */
    onConfirm: () => void;

    /**
     * Fonction appelée lors de l'annulation
     */
    onCancel: () => void;

    /**
     * Texte du bouton de confirmation
     * @default 'Supprimer'
     */
    confirmText?: string;

    /**
     * Texte du bouton d'annulation
     * @default 'Annuler'
     */
    cancelText?: string;

    /**
     * Classes CSS pour le bouton de confirmation
     * @default 'bg-red-500 hover:bg-red-600 text-white'
     */
    confirmClass?: string;

    /**
     * Classes CSS pour le bouton d'annulation
     * @default 'border border-gray-300 text-gray-700 hover:bg-gray-50'
     */
    cancelClass?: string;

    /**
     * Type de dialogue (détermine l'icône et la couleur)
     * @default 'danger'
     */
    type?: 'danger' | 'success' | 'info' | 'warning';

    /**
     * Icône personnalisée (remplace l'icône par défaut du type)
     */
    icon?: React.ReactNode;

    /**
     * Désactive le bouton de confirmation
     * @default false
     */
    confirmDisabled?: boolean;

    /**
     * Désactive le bouton d'annulation
     * @default false
     */
    cancelDisabled?: boolean;

    /**
     * Montre/masque le bouton d'annulation
     * @default true
     */
    showCancelButton?: boolean;

    /**
     * ID pour l'accessibilité
     */
    id?: string;
}

// Mapping des types à leurs styles
const typeConfig = {
    danger: {
        icon: <AlertTriangle className="w-5 h-5 text-red-500" />,
        bgColor: 'bg-red-100',
        textColor: 'text-red-500',
        confirmClass: 'bg-red-500 hover:bg-red-600 text-white',
    },
    success: {
        icon: <CheckCircle className="w-5 h-5 text-green-500" />,
        bgColor: 'bg-green-100',
        textColor: 'text-green-500',
        confirmClass: 'bg-green-500 hover:bg-green-600 text-white',
    },
    info: {
        icon: <Info className="w-5 h-5 text-blue-500" />,
        bgColor: 'bg-blue-100',
        textColor: 'text-blue-500',
        confirmClass: 'bg-blue-500 hover:bg-blue-600 text-white',
    },
    warning: {
        icon: <AlertCircle className="w-5 h-5 text-orange-500" />,
        bgColor: 'bg-orange-100',
        textColor: 'text-orange-500',
        confirmClass: 'bg-orange-500 hover:bg-orange-600 text-white',
    },
};

const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
    isOpen,
    title,
    message,
    onConfirm,
    onCancel,
    confirmText = 'Supprimer',
    cancelText = 'Annuler',
    confirmClass = '',
    cancelClass = '',
    type = 'danger',
    icon,
    confirmDisabled = false,
    cancelDisabled = false,
    showCancelButton = true,
    id = 'confirm-dialog',
}) => {
if (!isOpen) return null;

// Utiliser l'icône personnalisée ou celle du type
const dialogIcon = icon || typeConfig[type].icon;
const bgColor = typeConfig[type].bgColor;
const defaultConfirmClass = typeConfig[type].confirmClass;

// Combiner les classes par défaut avec celles passées en props
const finalConfirmClass = `${defaultConfirmClass} ${confirmClass}`.trim();
const finalCancelClass = `button ${cancelClass}`.trim();

// Dans le composant ConfirmDialog
useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
            onCancel();
        }
    };

    if (isOpen) {
        document.addEventListener('keydown', handleKeyDown);
    }

    return () => {
        document.removeEventListener('keydown', handleKeyDown);
    };
}, [isOpen, onCancel]);

    return (
        <div
            className="fixed inset-0 z-[9998] flex items-center justify-center"
            role="dialog"
            aria-modal="true"
            aria-labelledby={`${id}-title`}
            aria-describedby={`${id}-description`}
        >
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black bg-opacity-40"
                onClick={onCancel}
                aria-hidden="true"
            />

            {/* Modal */}
            <div
                id={id}
                className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 intro-y"
                tabIndex={-1}
            >
                <div className="flex items-start gap-4">
                    {/* Icône */}
                    <div
                        className={`w-10 h-10 rounded-full ${bgColor} flex items-center justify-center flex-none`}
                        aria-hidden="true"
                    >
                        {dialogIcon}
                    </div>

                    {/* Contenu */}
                    <div className="flex-1">
                        <h3
                            id={`${id}-title`}
                            className="text-base font-semibold text-gray-800 mb-1"
                        >
                            {title}
                        </h3>
                        <p
                            id={`${id}-description`}
                            className="text-sm text-gray-500"
                        >
                            {message}
                        </p>
                    </div>

                    {/* Bouton de fermeture */}
                    <button
                        onClick={onCancel}
                        disabled={cancelDisabled}
                        className="text-gray-400 hover:text-gray-600 flex-none"
                        aria-label="Fermer"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                {/* Actions */}
                <div className="flex justify-end gap-3 mt-6">
                    {showCancelButton && (
                        <button
                            onClick={onCancel}
                            disabled={cancelDisabled}
                            className={finalCancelClass}
                            aria-label={cancelText}
                        >
                            {cancelText}
                        </button>
                    )}

                    <button
                        onClick={onConfirm}
                        disabled={confirmDisabled}
                        className={`button shadow-md ${finalConfirmClass}`}
                        aria-label={confirmText}
                    >
                        {confirmText}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConfirmDialog;