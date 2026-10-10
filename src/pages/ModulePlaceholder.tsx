import React from 'react';

/* ============================================================
 * PAGES PLACEHOLDER
 *
 * Utilisée pour les modules dont le backend n'expose pas encore
 * de routes fonctionnelles (ou dont la page n'est pas
 * reconstruite). Sera remplacée module par module par de
 * vraies pages CRUD.
 * ============================================================ */

interface ModulePlaceholderProps {
    title?: string;
    description?: string;
}

const ModulePlaceholder: React.FC<ModulePlaceholderProps> = ({
    title,
    description,
}) => (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-6">
        <div className="w-16 h-16 rounded-2xl bg-theme-1/10 flex items-center justify-center mb-5">
            <svg
                className="w-8 h-8 text-theme-1"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                viewBox="0 0 24 24"
            >
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M11.42 15.17 17.25 21A2.652 2.652 0 0 0 21 17.25l-5.877-5.877M11.42 15.17l2.496-3.03c.317-.384.74-.626 1.208-.766M11.42 15.17l-4.655 5.653a2.548 2.548 0 1 1-3.586-3.586l6.837-5.63m5.108-.233c.55-.164 1.163-.188 1.743-.14a4.5 4.5 0 0 0 4.486-6.336l-3.276 3.277a3.004 3.004 0 0 1-2.25-2.25l3.276-3.276a4.5 4.5 0 0 0-6.336 4.486c.091 1.076-.071 2.264-.904 2.95l-.102.085"
                />
            </svg>
        </div>

        <h2 className="text-xl font-semibold text-gray-800 mb-2">
            {title ?? 'Module en construction'}
        </h2>

        <p className="text-sm text-gray-500 max-w-md mb-6">
            {description ??
                'Ce module n’est pas encore disponible. Il sera reconstruit à partir des routes du backend.'}
        </p>

        <span className="text-xs font-medium text-theme-1 bg-theme-1/10 rounded-full px-3 py-1">
            Bientôt disponible
        </span>
    </div>
);

export default ModulePlaceholder;