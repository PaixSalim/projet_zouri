// components/CasaManagement.tsx
import React, { useState, useRef, useEffect } from 'react';
import { useToast } from '../../contexts/ToastContext.tsx';
import { getApiErrorMessage } from '../../utils/apiError';
import {
    Home,
    Globe,
    Mail,
    Phone,
    Plus,
    Users,
    Edit2,
    Trash2,
    X,
    Building,
    RefreshCw,
    Search,
    Eye,
    Upload,
    BarChart3,
    Settings,
    UserPlus,
    FileText,
    MoreVertical,
    ChevronLeft,
    ChevronRight,
    ChevronDown,
    Filter,
    Image as ImageIcon,
    Palette,
    PauseCircle,
    PlayCircle,
    Calendar,
    Globe2,
    Hash,
    Type,
    User,
    MapPin,
    MailCheck,
    PhoneCall,
    Link,
    FileDigit,
    ShieldCheck,
} from 'lucide-react';
import { useCasaManagement } from './hooks/useCasaManagement';
import { Casa, CasaConfig, CasaManagementProps } from './types/casa';
import type { TypePlan } from './types/abonnement';
import { PAYS } from '../../utils/constants';
import ConfirmDialog from "../../components/ConfirmDialog.tsx";

const CasaManagement: React.FC<CasaManagementProps> = ({

    hasPermission,
    isSuperAdmin,
    handleGererUsers,
}) => {
    const toast = useToast();
    const {
        // États
        casas,
        loading,
        saving,
        error,
        setError,
        search,
        setSearch,
        showForm,
        editing,
        form,
        confirm,
        setConfirm,
        page,
        setPage,
        size,
        totalElements,
        totalPages,
        stats,
        plans,
        selectedPlan,
        // Permissions
        canCreate,
        canUpdate,
        canDelete,
        canRead,
        canReadUsers,
        canProvision,
        // Données
        filtered,
        // Fonctions
        loadCasas,
        loadStats,
        loadPlans,
        handlePageChange,
        handleSizeChange,
        openCreate,
        openEdit,
        closeForm,
        updateFormField,
        updateConfigField,
        handlePlanChange,
        handleSubmit,
        handleDelete,
        handleConfirmDelete,
        handleChangePlan,
        handleSuspend,
        handleReactivate,
        safeIsSuperAdmin,
        handleProvisionByAdmin,
        handleSelfRegistration,
        handleUploadLogo,
        // Helpers
        getPlanLabel,
        getPlanStyle,
        getStatusLabel,
        getStatusStyle,
        formatLimit,
        hasActiveAbonnement,
        getDaysRemaining,
        PLANS,
        CASA_STATUSES,
    } = useCasaManagement({
        hasPermission,
        isSuperAdmin,
    });

    // État pour le menu déroulant des actions
    const [actionMenu, setActionMenu] = useState<number | null>(null);
    const [showProvisionModal, setShowProvisionModal] = useState<boolean>(false);
    const [showSelfRegistrationModal, setShowSelfRegistrationModal] = useState<boolean>(false);
    const [showPlanModal, setShowPlanModal] = useState<Casa | null>(null);
    const [planModalPlan, setPlanModalPlan] = useState<string>('STARTER');
    // Vrai : le modal sert à réactiver une entreprise expirée (nouvel abonnement)
    const [planModalRenouveler, setPlanModalRenouveler] = useState(false);
    
    const [provisionForm, setProvisionForm] = useState({
        intituleCasa: '',
        adminNom: '',
        adminUsername: '',
        adminEmail: '',
        mailCasa: '',
        telCasa: '',
        adresseCasa: '',
        typePlan: 'TRIAL' as const,
    });
    const [selfRegistrationForm, setSelfRegistrationForm] = useState({
        intituleCasa: '',
        adminNom: '',
        adminUsername: '',
        adminEmail: '',
        adminPassword: '',
        telCasa: '',
        adresseCasa: '',
    });

    // État pour l'upload de logo
    const [logoFile, setLogoFile] = useState<File | null>(null);
    const [logoPreview, setLogoPreview] = useState<string | null>(null);
    const [isUploadingLogo, setIsUploadingLogo] = useState<boolean>(false);

    // Référence pour le menu déroulant
    const actionMenuRef = useRef<HTMLDivElement>(null);

    // Fermer le menu si on clique à l'extérieur
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (actionMenuRef.current && !actionMenuRef.current.contains(event.target as Node)) {
                setActionMenu(null);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    // Nettoyer la preview du logo
    useEffect(() => {
        return () => {
            if (logoPreview) {
                URL.revokeObjectURL(logoPreview);
            }
        };
    }, [logoPreview]);

    // Toggle du menu d'actions
    const toggleActionMenu = (casaId: number | null) => {
        setActionMenu(actionMenu === casaId ? null : casaId);
    };

    // Gestion de l'upload de logo
    const handleLogoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        // Vérifier la taille (2 Mo max)
        if (file.size > 2 * 1024 * 1024) {
            setError('Le logo ne doit pas dépasser 2 Mo.');
            return;
        }

        // Vérifier le type
        const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
        if (!validTypes.includes(file.type)) {
            setError('Types de logo autorisés : PNG, JPEG, JPG, WEBP.');
            return;
        }

        setLogoFile(file);
        setLogoPreview(URL.createObjectURL(file));
    };

    // Upload du logo
    const handleLogoUpload = async (casaId: number) => {
        if (!logoFile || !casaId) return;

        try {
            setIsUploadingLogo(true);
            await handleUploadLogo(casaId, logoFile);
            setLogoFile(null);
            setLogoPreview(null);
            setError('');
        } catch (err) {
            console.error('Erreur upload logo:', err);
        } finally {
            setIsUploadingLogo(false);
        }
    };

    // Ouvrir le modal de changement de plan
    const openChangePlan = (casa: Casa) => {
        setPlanModalPlan(casa.plan || 'STARTER');
        setPlanModalRenouveler(false);
        setShowPlanModal(casa);
        toggleActionMenu(null);
    };

    // Entreprise expirée : choisir le plan du nouvel abonnement (l'essai gratuit est exclu)
    const openRenouvellement = (casa: Casa) => {
        setPlanModalPlan(casa.plan && casa.plan !== 'TRIAL' ? casa.plan : 'STARTER');
        setPlanModalRenouveler(true);
        setShowPlanModal(casa);
        toggleActionMenu(null);
    };

    // Rendu des icônes pour les stats
    const renderStatIcon = (iconName: string) => {
        const icons: Record<string, React.ElementType> = {
            Home,
            Globe,
            Mail,
            Phone,
            Building,
            Trash2,
        };
        return icons[iconName] || Home;
    };

    // Rendu du badge de statut avec abonnement
    const renderStatusBadge = (casa: Casa) => {
        const hasAbonnement = hasActiveAbonnement(casa);
        const daysRemaining = getDaysRemaining(casa);

        if (!hasAbonnement || !casa.abonnementActif) {
            const key = casa.status as keyof typeof CASA_STATUSES;
            const entry = key ? CASA_STATUSES[key] : undefined;
            return (
                <span
                    className={`inline-flex items-center px-2.5 py-1 rounded text-xs font-medium ${
                        entry?.color || getStatusStyle('INACTIF')
                    }`}
                >
          {entry?.label || key || '—'}
        </span>
            );
        }

        const { statut } = casa.abonnementActif;

        if (statut === 'ESSAI') {
            if (daysRemaining > 0) {
                return (
                    <span className="inline-flex items-center px-2.5 py-1 rounded text-xs font-medium bg-blue-100 text-blue-700">
            Essai ({daysRemaining}j restants)
          </span>
                );
            } else {
                return (
                    <span className="inline-flex items-center px-2.5 py-1 rounded text-xs font-medium bg-orange-100 text-orange-700">
            Essai expiré
          </span>
                );
            }
        }

        if (statut === 'ACTIF' || statut === 'EN_RETARD') {
            if (daysRemaining > 0) {
                return (
                    <span className="inline-flex items-center px-2.5 py-1 rounded text-xs font-medium bg-green-100 text-green-700">
            {daysRemaining}j restants
          </span>
                );
            } else {
                return (
                    <span className="inline-flex items-center px-2.5 py-1 rounded text-xs font-medium bg-red-100 text-red-700">
            Expiré
          </span>
                );
            }
        }

        return (
            <span
                className={`inline-flex items-center px-2.5 py-1 rounded text-xs font-medium ${getStatusStyle(
                    statut
                )}`}
            >
        {getStatusLabel(statut)}
      </span>
        );
    };

    // Rendu du badge de plan
    const renderPlanBadge = (casa: Casa) => {
        if (casa.abonnementActif?.plan) {
            return (
                <span
                    className={`inline-flex items-center px-2.5 py-1 rounded text-xs font-medium ${getPlanStyle(
                        casa.plan
                    )}`}
                >
          {casa.abonnementActif.plan.nom}
        </span>
            );
        }
        return (
            <span
                className={`inline-flex items-center px-2.5 py-1 rounded text-xs font-medium ${getPlanStyle(
                    casa.plan
                )}`}
            >
        {getPlanLabel(casa.plan)}
      </span>
        );
    };

    return (
        <div className="grid grid-cols-12 gap-6">
            {/* ======================================================
       * CONFIRMATION SUPPRESSION
       * ====================================================== */}
            <ConfirmDialog
                isOpen={confirm.open}
                title={
                    confirm.type === 'force-delete'
                        ? 'Supprimer définitivement l\'entreprise'
                        : 'Supprimer l\'entreprise'
                }
                message={
                    confirm.type === 'force-delete'
                        ? `Êtes-vous sûr de vouloir supprimer définitivement l'entreprise "${confirm.item?.intituleCasa || ''}" ? Cette action est irréversible.`
                        : `Êtes-vous sûr de vouloir supprimer l'entreprise "${confirm.item?.intituleCasa || ''}" ?`
                }
                onConfirm={handleConfirmDelete}
                onCancel={() => setConfirm({ open: false, item: null, type: null })}
                type={confirm.type === 'force-delete' ? 'danger' : 'warning'}
                confirmText={confirm.type === 'force-delete' ? 'Supprimer définitivement' : 'Supprimer'}
                confirmClass="bg-red-500 hover:bg-red-600"
            />

            {/* ======================================================
       * MODAL PROVISIONING (Admin)
       * ====================================================== */}
            {showProvisionModal && canProvision && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="provision-modal-title"
                >
                    <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6">
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h3 id="provision-modal-title" className="text-lg font-medium text-gray-800">
                                    Créer une nouvelle entreprise (Admin)
                                </h3>
                                <p className="text-sm text-gray-500 mt-1">
                                    Provisioning d'un nouveau tenant avec un administrateur
                                </p>
                            </div>
                            <button
                                onClick={() => setShowProvisionModal(false)}
                                className="text-gray-400 hover:text-gray-600"
                                aria-label="Fermer"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form
                            onSubmit={async (e) => {
                                e.preventDefault();
                                try {
                                    await handleProvisionByAdmin(provisionForm, provisionForm.typePlan as any);
                                    toast.success(`Entreprise créée. Un e-mail d'activation a été envoyé à ${provisionForm.adminEmail}.`);
                                    setShowProvisionModal(false);
                                    setProvisionForm({
                                        intituleCasa: '',
                                        adminNom: '',
                                        adminUsername: '',
                                        adminEmail: '',
                                        mailCasa: '',
                                        telCasa: '',
                                        adresseCasa: '',
                                        typePlan: 'TRIAL',
                                    });
                                } catch (err) {
                                    console.error('Erreur provisioning:', err);
                                    toast.error(getApiErrorMessage(err, "Création de l'entreprise impossible"));
                                }
                            }}
                            className="space-y-4"
                        >
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-600 mb-1">
                                        Intitulé de l'entreprise <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        className="input w-full"
                                        value={provisionForm.intituleCasa}
                                        onChange={(e) =>
                                            setProvisionForm({ ...provisionForm, intituleCasa: e.target.value })
                                        }
                                        placeholder="Nom de l'entreprise"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-600 mb-1">
                                        Plan <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        className="input w-full"
                                        value={provisionForm.typePlan}
                                        onChange={(e) =>
                                            setProvisionForm({ ...provisionForm, typePlan: e.target.value as any })
                                        }
                                        required
                                    >
                                        {Object.entries(PLANS).map(([key, plan]) => (
                                            <option key={key} value={key}>
                                                {plan.label} - {plan.description}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-600 mb-1">
                                        Nom de l'administrateur <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        className="input w-full"
                                        value={provisionForm.adminNom}
                                        onChange={(e) =>
                                            setProvisionForm({ ...provisionForm, adminNom: e.target.value })
                                        }
                                        placeholder="Nom complet"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-600 mb-1">
                                        Nom d'utilisateur <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        className="input w-full"
                                        value={provisionForm.adminUsername}
                                        onChange={(e) =>
                                            setProvisionForm({ ...provisionForm, adminUsername: e.target.value })
                                        }
                                        placeholder="Nom d'utilisateur"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-600 mb-1">
                                        Email de l'administrateur <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="email"
                                        className="input w-full"
                                        value={provisionForm.adminEmail}
                                        onChange={(e) =>
                                            setProvisionForm({ ...provisionForm, adminEmail: e.target.value })
                                        }
                                        placeholder="admin@entreprise.com"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-600 mb-1">
                                        Email de l'entreprise
                                    </label>
                                    <input
                                        type="email"
                                        className="input w-full"
                                        value={provisionForm.mailCasa}
                                        onChange={(e) =>
                                            setProvisionForm({ ...provisionForm, mailCasa: e.target.value })
                                        }
                                        placeholder="contact@entreprise.com"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-600 mb-1">
                                        Téléphone
                                    </label>
                                    <input
                                        type="tel"
                                        className="input w-full"
                                        value={provisionForm.telCasa}
                                        onChange={(e) =>
                                            setProvisionForm({ ...provisionForm, telCasa: e.target.value })
                                        }
                                        placeholder="+226 12 34 56 78"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-600 mb-1">
                                        Adresse
                                    </label>
                                    <input
                                        type="text"
                                        className="input w-full"
                                        value={provisionForm.adresseCasa}
                                        onChange={(e) =>
                                            setProvisionForm({ ...provisionForm, adresseCasa: e.target.value })
                                        }
                                        placeholder="Adresse complète"
                                    />
                                </div>
                            </div>

                            <div className="flex justify-end gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowProvisionModal(false)}
                                    className="button border border-gray-300 text-gray-700 hover:bg-gray-50"
                                >
                                    Annuler
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 disabled:opacity-60"
                                >
                                    {saving ? (
                                        <>
                                            <span className="animate-spin inline-block rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2" />
                                            Création en cours...
                                        </>
                                    ) : (
                                        'Créer l’entreprise'
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ======================================================
       * MODAL SELF-REGISTRATION
       * ====================================================== */}
            {showSelfRegistrationModal && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="self-registration-modal-title"
                >
                    <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6">
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h3 id="self-registration-modal-title" className="text-lg font-medium text-gray-800">
                                    Inscription automatique
                                </h3>
                                <p className="text-sm text-gray-500 mt-1">
                                    Créez votre entreprise et votre compte administrateur
                                </p>
                            </div>
                            <button
                                onClick={() => setShowSelfRegistrationModal(false)}
                                className="text-gray-400 hover:text-gray-600"
                                aria-label="Fermer"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form
                            onSubmit={async (e) => {
                                e.preventDefault();
                                try {
                                    await handleSelfRegistration(selfRegistrationForm, 'TRIAL');
                                    setShowSelfRegistrationModal(false);
                                    setSelfRegistrationForm({
                                        intituleCasa: '',
                                        adminNom: '',
                                        adminUsername: '',
                                        adminEmail: '',
                                        adminPassword: '',
                                        telCasa: '',
                                        adresseCasa: '',
                                    });
                                } catch (err) {
                                    console.error('Erreur self-registration:', err);
                                    toast.error(getApiErrorMessage(err, "Inscription impossible"));
                                }
                            }}
                            className="space-y-4"
                        >
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-600 mb-1">
                                        Intitulé de l'entreprise <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        className="input w-full"
                                        value={selfRegistrationForm.intituleCasa}
                                        onChange={(e) =>
                                            setSelfRegistrationForm({ ...selfRegistrationForm, intituleCasa: e.target.value })
                                        }
                                        placeholder="Nom de l'entreprise"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-600 mb-1">
                                        Nom de l'administrateur <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        className="input w-full"
                                        value={selfRegistrationForm.adminNom}
                                        onChange={(e) =>
                                            setSelfRegistrationForm({ ...selfRegistrationForm, adminNom: e.target.value })
                                        }
                                        placeholder="Nom complet"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-600 mb-1">
                                        Nom d'utilisateur <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        className="input w-full"
                                        value={selfRegistrationForm.adminUsername}
                                        onChange={(e) =>
                                            setSelfRegistrationForm({ ...selfRegistrationForm, adminUsername: e.target.value })
                                        }
                                        placeholder="Nom d'utilisateur"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-600 mb-1">
                                        Email <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="email"
                                        className="input w-full"
                                        value={selfRegistrationForm.adminEmail}
                                        onChange={(e) =>
                                            setSelfRegistrationForm({ ...selfRegistrationForm, adminEmail: e.target.value })
                                        }
                                        placeholder="admin@entreprise.com"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-600 mb-1">
                                        Mot de passe <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="password"
                                        className="input w-full"
                                        value={selfRegistrationForm.adminPassword}
                                        onChange={(e) =>
                                            setSelfRegistrationForm({ ...selfRegistrationForm, adminPassword: e.target.value })
                                        }
                                        placeholder="Mot de passe (8 caractères minimum)"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-600 mb-1">
                                        Téléphone
                                    </label>
                                    <input
                                        type="tel"
                                        className="input w-full"
                                        value={selfRegistrationForm.telCasa}
                                        onChange={(e) =>
                                            setSelfRegistrationForm({ ...selfRegistrationForm, telCasa: e.target.value })
                                        }
                                        placeholder="+226 12 34 56 78"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-600 mb-1">
                                    Adresse
                                </label>
                                <input
                                    type="text"
                                    className="input w-full"
                                    value={selfRegistrationForm.adresseCasa}
                                    onChange={(e) =>
                                        setSelfRegistrationForm({ ...selfRegistrationForm, adresseCasa: e.target.value })
                                    }
                                    placeholder="Adresse complète"
                                />
                            </div>

                            <div className="flex justify-end gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowSelfRegistrationModal(false)}
                                    className="button border border-gray-300 text-gray-700 hover:bg-gray-50"
                                >
                                    Annuler
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 disabled:opacity-60"
                                >
                                    {saving ? (
                                        <>
                                            <span className="animate-spin inline-block rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2" />
                                            Inscription en cours...
                                        </>
                                    ) : (
                                        "S'inscrire"
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ======================================================
       * HEADER
       * ====================================================== */}
            <div className="col-span-12">
                <div className="intro-y flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h2 className="text-lg font-medium truncate">Gestion des entreprises</h2>
                        <p className="text-xs text-gray-500 mt-1">
                            Gestion des organisations, abonnements et utilisateurs
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {canProvision && (
                            <button
                                type="button"
                                onClick={() => setShowProvisionModal(true)}
                                className="button text-white bg-green-500 hover:bg-green-600"
                            >
                                <UserPlus className="w-4 h-4 mr-2" />
                                Nouveau Tenant
                            </button>
                        )}

                        <button
                            type="button"
                            onClick={() => setShowSelfRegistrationModal(true)}
                            className="button text-white bg-blue-500 hover:bg-blue-600"
                        >
                            <Settings className="w-4 h-4 mr-2" />
                            Auto-inscription
                        </button>

                        {canCreate && (
                            <button
                                type="button"
                                onClick={openCreate}
                                className="button text-white bg-theme-1 shadow-md hover:bg-theme-2"
                            >
                                <Plus className="w-4 h-4 mr-2" />
                                Nouvelle entreprise
                            </button>
                        )}

                        <button
                            type="button"
                            onClick={() => loadCasas(true)}
                            disabled={loading}
                            title="Actualiser"
                            className="button border border-gray-300 text-gray-600 hover:bg-gray-50"
                        >
                            <RefreshCw
                                className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`}
                            />
                        </button>
                    </div>
                </div>
            </div>

            {/* ======================================================
       * ERREUR GLOBALE
       * ====================================================== */}
            {error && !showForm && !showProvisionModal && !showSelfRegistrationModal && !showPlanModal && (
                <div className="col-span-12 intro-y">
                    <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm flex items-start">
                        <span className="mr-2">⚠</span>
                        <span>{error}</span>
                    </div>
                </div>
            )}

            {/* ======================================================
       * STATISTIQUES
       * ====================================================== */}
            {stats && (
                <div className="col-span-12">
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                        <div className="report-box zoom-in">
                            <div className="box p-5">
                                <div className="flex items-center">
                                    <Home className="report-box__icon text-theme-1 bg-theme-36" />
                                </div>
                                <div className="text-3xl font-bold leading-8 mt-4">
                                    {stats.total}
                                </div>
                                <div className="text-base text-gray-500 mt-1">Total</div>
                            </div>
                        </div>

                        <div className="report-box zoom-in">
                            <div className="box p-5">
                                <div className="flex items-center">
                                    <Building className="report-box__icon text-green-600 bg-green-100" />
                                </div>
                                <div className="text-3xl font-bold leading-8 mt-4">
                                    {stats.activesDerniers30Jours}
                                </div>
                                <div className="text-base text-gray-500 mt-1">
                                    Actives (30j)
                                </div>
                            </div>
                        </div>

                        <div className="report-box zoom-in">
                            <div className="box p-5">
                                <div className="flex items-center">
                                    <Globe className="report-box__icon text-theme-9 bg-theme-18" />
                                </div>
                                <div className="text-3xl font-bold leading-8 mt-4">
                                    {filtered.filter((c) => c.steWeb).length}
                                </div>
                                <div className="text-base text-gray-500 mt-1">
                                    Avec site web
                                </div>
                            </div>
                        </div>

                        <div className="report-box zoom-in">
                            <div className="box p-5">
                                <div className="flex items-center">
                                    <Mail className="report-box__icon text-theme-11 bg-theme-14" />
                                </div>
                                <div className="text-3xl font-bold leading-8 mt-4">
                                    {filtered.filter((c) => c.mailCasa).length}
                                </div>
                                <div className="text-base text-gray-500 mt-1">
                                    Avec email
                                </div>
                            </div>
                        </div>

                        <div className="report-box zoom-in">
                            <div className="box p-5">
                                <div className="flex items-center">
                                    <Phone className="report-box__icon text-purple-600 bg-purple-100" />
                                </div>
                                <div className="text-3xl font-bold leading-8 mt-4">
                                    {filtered.filter((c) => c.telCasa).length}
                                </div>
                                <div className="text-base text-gray-500 mt-1">
                                    Avec téléphone
                                </div>
                            </div>
                        </div>

                        <div className="report-box zoom-in">
                            <div className="box p-5">
                                <div className="flex items-center">
                                    <Trash2 className="report-box__icon text-red-600 bg-red-100" />
                                </div>
                                <div className="text-3xl font-bold leading-8 mt-4">
                                    {stats.supprimées}
                                </div>
                                <div className="text-base text-gray-500 mt-1">
                                    Supprimées
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* ======================================================
                * TABLEAU
                * ====================================================== 
            * */}
            <div className="col-span-12 intro-y">
                <div className="box overflow-hidden">
                    {/* Filtres et recherche */}
                    <div className="flex flex-col md:flex-row md:items-center gap-3 p-5 border-b border-gray-100">
                        <div className="mr-auto">
                            <h3 className="font-medium text-gray-700">Liste des entreprises</h3>
                            <p className="text-xs text-gray-400 mt-1">
                                {totalElements} entreprise{totalElements !== 1 ? 's' : ''} (
                                {filtered.length} visible{filtered.length !== 1 ? 's' : ''})
                            </p>
                        </div>

                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                className="input w-64 pl-9"
                                placeholder="Rechercher..."
                                value={search}
                                onChange={(event) => {
                                    setSearch(event.target.value);
                                    setPage(0);
                                }}
                            />
                        </div>

                        <div className="flex items-center gap-2">
                            <select
                                className="input"
                                value={size}
                                onChange={(e) => handleSizeChange(Number(e.target.value))}
                            >
                                <option value={10}>10 / page</option>
                                <option value={20}>20 / page</option>
                                <option value={50}>50 / page</option>
                                <option value={100}>100 / page</option>
                            </select>
                        </div>
                    </div>

                    {/* Tableau */}
                    <div className="overflow-x-auto">
                        <table className="table table-report w-full" aria-label="Liste des entreprises">
                            <thead>
                                <tr>
                                    <th scope="col" className="whitespace-nowrap">
                                        <div className="flex items-center">
                                            <Building className="w-4 h-4 mr-1" />
                                            Entreprise
                                        </div>
                                    </th>
                                    <th scope="col" className="whitespace-nowrap">
                                        <div className="flex items-center">
                                            <Hash className="w-4 h-4 mr-1" />
                                            Code
                                        </div>
                                    </th>
                                    <th scope="col" className="whitespace-nowrap">
                                        <div className="flex items-center">
                                            <BarChart3 className="w-4 h-4 mr-1" />
                                            Plan
                                        </div>
                                    </th>
                                    <th scope="col" className="whitespace-nowrap">
                                        <div className="flex items-center">
                                            <ShieldCheck className="w-4 h-4 mr-1" />
                                            Statut
                                        </div>
                                    </th>
                                    <th scope="col" className="whitespace-nowrap">
                                        <div className="flex items-center">
                                            <MailCheck className="w-4 h-4 mr-1" />
                                            Email
                                        </div>
                                    </th>
                                    <th scope="col" className="whitespace-nowrap">
                                        <div className="flex items-center">
                                            <PhoneCall className="w-4 h-4 mr-1" />
                                            Téléphone
                                        </div>
                                    </th>
                                    <th scope="col" className="whitespace-nowrap">
                                        <div className="flex items-center">
                                            <MapPin className="w-4 h-4 mr-1" />
                                            Ville
                                        </div>
                                    </th>
                                    <th scope="col" className="text-center whitespace-nowrap">
                                        <div className="flex items-center justify-center">
                                            <Settings className="w-4 h-4 mr-1" />
                                            Actions
                                        </div>
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {loading ? (
                                    <tr>
                                        <td colSpan={8} className="text-center py-10">
                                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-theme-1 mx-auto" />
                                            <p className="text-sm text-gray-400 mt-3">
                                                Chargement des entreprises...
                                            </p>
                                        </td>
                                    </tr>
                                ) : filtered.length === 0 ? (
                                    <tr>
                                        <td colSpan={8} className="text-center py-10 text-gray-400">
                                            <Building className="w-10 h-10 mx-auto mb-3 opacity-30" />
                                            <p>
                                                {search
                                                    ? 'Aucune entreprise ne correspond à votre recherche.'
                                                    : 'Aucune entreprise trouvée.'}
                                            </p>
                                        </td>
                                    </tr>
                                ) : (
                                    filtered.map((casa: Casa) => (
                                        <tr key={casa.id} className="intro-x">
                                            {/* ENTREPRISE */}
                                            <td className="w-64">
                                                <div className="flex items-center">
                                                    {logoPreview && casa.id === form.id ? (
                                                        <img
                                                            src={logoPreview}
                                                            alt="Logo preview"
                                                            className="w-9 h-9 rounded-full object-cover mr-3 flex-none border border-gray-200"
                                                        />
                                                    ) : casa.config?.logo ? (
                                                        <img
                                                            src={`data:${casa.config.logoContentType};base64,${casa.config.logo}`}
                                                            alt={casa.intituleCasa}
                                                            className="w-9 h-9 rounded-full object-cover mr-3 flex-none border border-gray-200"
                                                            onError={(e) => {
                                                                (e.currentTarget as HTMLImageElement).style.display = 'none';
                                                            }}
                                                        />
                                                    ) : (
                                                        <div
                                                            className="w-9 h-9 rounded-full flex items-center justify-center text-white font-bold mr-3 flex-none"
                                                            style={{
                                                                backgroundColor:
                                                                    casa.config?.couleurPrincipale ||
                                                                    '#1C3FAA',
                                                            }}
                                                        >
                                                            {(casa.intituleCasa || '?')
                                                                .charAt(0)
                                                                .toUpperCase()}
                                                        </div>
                                                    )}

                                                    <div className="min-w-0 flex-1">
                                                        <div className="font-medium text-gray-800 truncate">
                                                            {casa.intituleCasa || '—'}
                                                        </div>
                                                        {casa.adresseCasa && (
                                                            <div className="text-xs text-gray-400 truncate">
                                                                {casa.adresseCasa}
                                                            </div>
                                                        )}
                                                        {(casa.ville || casa.pays) && (
                                                            <div className="text-xs text-gray-400 truncate">
                                                                {casa.ville} {casa.ville && casa.pays ? ',' : ''} {casa.pays}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>

                                            {/* CODE */}
                                            <td className="text-gray-600 font-mono text-sm whitespace-nowrap">
                                                {casa.codeCasa || '—'}
                                            </td>

                                            {/* PLAN */}
                                            <td className="whitespace-nowrap">
                                                {renderPlanBadge(casa)}
                                            </td>

                                            {/* STATUT */}
                                            <td className="whitespace-nowrap">
                                                {renderStatusBadge(casa)}
                                            </td>

                                            {/* EMAIL */}
                                            <td className="text-gray-600 whitespace-nowrap">
                                                {casa.mailCasa || '—'}
                                            </td>

                                            {/* TÉLÉPHONE */}
                                            <td className="text-gray-600 whitespace-nowrap">
                                                {casa.telCasa || '—'}
                                            </td>

                                            {/* VILLE */}
                                            <td className="text-gray-600 whitespace-nowrap">
                                                {casa.ville || '—'}
                                            </td>

                                            {/* ACTIONS */}
                                            <td className="whitespace-nowrap">
                                                <div className="relative">
                                                    <button
                                                        type="button"
                                                        onClick={() => toggleActionMenu(casa.id || 0)}
                                                        className="button button--sm border border-gray-300 text-gray-600 hover:bg-gray-50"
                                                        aria-label="Plus d'actions"
                                                        aria-expanded={actionMenu === casa.id}
                                                        aria-controls={`actions-menu-${casa.id}`}
                                                    >
                                                        <MoreVertical className="w-4 h-4" />
                                                    </button>

                                                    {/* Menu déroulant des actions */}
                                                    {actionMenu === casa.id && (
                                                        <div
                                                            ref={actionMenuRef}
                                                            id={`actions-menu-${casa.id}`}
                                                            className="absolute right-0 mt-1 w-56 bg-white rounded-lg shadow-lg border border-gray-200 z-20 py-1"
                                                        >
                                                            {canReadUsers && handleGererUsers && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                        handleGererUsers();
                                                                        toggleActionMenu(null);
                                                                    }}
                                                                    className="w-full flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                                                                >
                                                                    <Users className="w-4 h-4 mr-2" />
                                                                    Gérer les utilisateurs
                                                                </button>
                                                            )}

                                                            {canUpdate && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                        openEdit(casa);
                                                                        toggleActionMenu(null);
                                                                    }}
                                                                    className="w-full flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                                                                >
                                                                    <Edit2 className="w-4 h-4 mr-2" />
                                                                    Modifier
                                                                </button>
                                                            )}

                                                            {canDelete && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                        handleDelete(casa);
                                                                        toggleActionMenu(null);
                                                                    }}
                                                                    className="w-full flex items-center px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                                                                >
                                                                    <Trash2 className="w-4 h-4 mr-2" />
                                                                    Supprimer
                                                                </button>
                                                            )}

                                                            <div className="border-t border-gray-200 my-1" />

                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    // Logique pour voir les détails
                                                                    toggleActionMenu(null);
                                                                }}
                                                                className="w-full flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                                                            >
                                                                <Eye className="w-4 h-4 mr-2" />
                                                                Voir les détails
                                                            </button>

                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    // Logique pour exporter
                                                                    toggleActionMenu(null);
                                                                }}
                                                                className="w-full flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                                                            >
                                                                <FileText className="w-4 h-4 mr-2" />
                                                                Exporter
                                                            </button>

                                                            <div className="border-t border-gray-200 my-1" />

<button
                                                type="button"
                                                onClick={() => openChangePlan(casa)}
                                                className="w-full flex items-center px-4 py-2 text-sm text-purple-600 hover:bg-purple-50"
                                            >
                                                <BarChart3 className="w-4 h-4 mr-2" />
                                                Changer de plan
                                            </button>

                                            {/* Suspension : bloque l'accès aux données des utilisateurs de l'entreprise */}
                                            {safeIsSuperAdmin() && casa.statutAbonnement === 'EXPIRE' && (
                                                <button
                                                    type="button"
                                                    onClick={() => openRenouvellement(casa)}
                                                    className="w-full flex items-center px-4 py-2 text-sm text-green-700 hover:bg-green-50"
                                                >
                                                    <PlayCircle className="w-4 h-4 mr-2" />
                                                    Réactiver (nouvel abonnement)
                                                </button>
                                            )}
                                            {safeIsSuperAdmin() && casa.statutAbonnement === 'SUSPENDU' && (
                                                <button
                                                    type="button"
                                                    onClick={async () => {
                                                        toggleActionMenu(null);
                                                        try {
                                                            await handleReactivate(casa);
                                                            toast.success(`${casa.intituleCasa} est réactivée.`);
                                                        } catch (err) {
                                                            toast.error(getApiErrorMessage(err, 'Réactivation impossible'));
                                                        }
                                                    }}
                                                    className="w-full flex items-center px-4 py-2 text-sm text-green-700 hover:bg-green-50"
                                                >
                                                    <PlayCircle className="w-4 h-4 mr-2" />
                                                    Réactiver
                                                </button>
                                            )}
                                            {safeIsSuperAdmin() && casa.statutAbonnement && casa.statutAbonnement !== 'SUSPENDU'
                                                && ['ESSAI', 'ACTIF', 'EN_RETARD'].includes(casa.statutAbonnement) && (
                                                <button
                                                    type="button"
                                                    onClick={async () => {
                                                        toggleActionMenu(null);
                                                        const motif = window.prompt(
                                                            `Suspendre ${casa.intituleCasa} ? Ses utilisateurs n'auront plus accès aux données.\n\nMotif (facultatif) :`,
                                                            ''
                                                        );
                                                        if (motif === null) return; // annulé
                                                        try {
                                                            await handleSuspend(casa, motif.trim() || undefined);
                                                            toast.success(`${casa.intituleCasa} est suspendue.`);
                                                        } catch (err) {
                                                            toast.error(getApiErrorMessage(err, 'Suspension impossible'));
                                                        }
                                                    }}
                                                    className="w-full flex items-center px-4 py-2 text-sm text-orange-600 hover:bg-orange-50"
                                                >
                                                    <PauseCircle className="w-4 h-4 mr-2" />
                                                    Suspendre
                                                </button>
                                            )}
                                                        </div>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {!loading && totalPages > 1 && (
                        <div className="flex flex-col md:flex-row items-center justify-between p-4 border-t border-gray-100">
                            <div className="text-sm text-gray-500 mb-4 md:mb-0">
                                Affichage {page * size + 1} à {Math.min((page + 1) * size, totalElements)} sur{' '}
                                {totalElements} entrées
                            </div>

                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => handlePageChange(page - 1)}
                                    disabled={page === 0}
                                    className="button border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                                    aria-label="Page précédente"
                                >
                                    <ChevronLeft className="w-4 h-4" />
                                </button>

                                <div className="flex gap-1">
                                    {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                                        let pageNum = i;
                                        if (page > 2) {
                                            if (i === 0) pageNum = 0;
                                            else if (i === 4) pageNum = totalPages - 1;
                                            else pageNum = page + i - 2;
                                        }
                                        return (
                                            <button
                                                key={pageNum}
                                                type="button"
                                                onClick={() => handlePageChange(pageNum)}
                                                className={`button ${
                                                    pageNum === page
                                                        ? 'bg-theme-1 text-white'
                                                        : 'border border-gray-300 text-gray-600 hover:bg-gray-50'
                                                }`}
                                                aria-label={`Page ${pageNum + 1}`}
                                                aria-current={pageNum === page ? 'page' : undefined}
                                            >
                                                {pageNum === 0 && page > 2
                                                    ? '...'
                                                    : pageNum === totalPages - 1 && page < totalPages - 3
                                                        ? '...'
                                                        : pageNum + 1}
                                            </button>
                                        );
                                    })}
                                </div>

                                <button
                                    type="button"
                                    onClick={() => handlePageChange(page + 1)}
                                    disabled={page >= totalPages - 1}
                                    className="button border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                                    aria-label="Page suivante"
                                >
                                    <ChevronRight className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* ======================================================
       * MODAL CREATE / UPDATE
       * ====================================================== */}
            {showForm && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="modal-title"
                >
                    {/* BACKDROP */}
                    <div
                        className="absolute inset-0"
                        onClick={closeForm}
                    />

                    {/* MODAL */}
                    <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[92vh] overflow-y-auto">
                        {/* HEADER */}
                        <div className="sticky top-0 z-10 bg-white flex items-center justify-between p-6 border-b border-gray-100">
                            <div>
                                <h3
                                    id="modal-title"
                                    className="text-lg font-medium text-gray-800 flex items-center gap-2"
                                >
                                    <Building className="w-5 h-5 text-theme-1" />
                                    {editing ? `Modifier ${form.intituleCasa}` : 'Nouvelle entreprise'}
                                </h3>
                                <p className="text-xs text-gray-400 mt-1">
                                    {editing
                                        ? 'Modifier les informations de l’entreprise'
                                        : 'Créer une nouvelle organisation'}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={closeForm}
                                disabled={saving}
                                className="text-gray-400 hover:text-gray-600"
                                aria-label="Fermer le modal"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* FORMULAIRE */}
                        <form onSubmit={handleSubmit} className="p-6 space-y-6">
                            {error && (
                                <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">
                                    {error}
                                </div>
                            )}

                            {/* =================================================
               * IDENTITE
               * ================================================= */}
                            <section>
                                <h4 className="font-medium text-gray-700 mb-4 flex items-center gap-2">
                                    <User className="w-4 h-4" />
                                    Informations générales
                                </h4>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label
                                            htmlFor="intituleCasa"
                                            className="block text-sm font-medium text-gray-600 mb-1"
                                        >
                                            Intitulé <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            id="intituleCasa"
                                            type="text"
                                            className="input w-full"
                                            value={form.intituleCasa || ''}
                                            onChange={(event) =>
                                                updateFormField('intituleCasa', event.target.value)
                                            }
                                            placeholder="Nom de l'entreprise"
                                            required
                                            aria-required="true"
                                        />
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="codeCasa"
                                            className="block text-sm font-medium text-gray-600 mb-1"
                                        >
                                            <div className="flex items-center gap-1">
                                                <Hash className="w-4 h-4" />
                                                Code Casa
                                            </div>
                                        </label>
                                        <input
                                            id="codeCasa"
                                            type="text"
                                            className="input w-full bg-gray-50"
                                            value={form.codeCasa || ''}
                                            readOnly
                                            placeholder={
                                                editing ? 'Code entreprise' : 'Généré automatiquement'
                                            }
                                        />
                                        {!editing && (
                                            <p className="text-xs text-gray-400 mt-1">
                                                Le code sera généré automatiquement par le backend.
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                                    <div>
                                        <label
                                            htmlFor="telCasa"
                                            className="block text-sm font-medium text-gray-600 mb-1"
                                        >
                                            <div className="flex items-center gap-1">
                                                <PhoneCall className="w-4 h-4" />
                                                Téléphone
                                            </div>
                                        </label>
                                        <input
                                            id="telCasa"
                                            type="tel"
                                            className="input w-full"
                                            value={form.telCasa || ''}
                                            onChange={(event) =>
                                                updateFormField('telCasa', event.target.value)
                                            }
                                            placeholder="+226 12 34 56 78"
                                        />
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="mailCasa"
                                            className="block text-sm font-medium text-gray-600 mb-1"
                                        >
                                            <div className="flex items-center gap-1">
                                                <MailCheck className="w-4 h-4" />
                                                Email
                                            </div>
                                        </label>
                                        <input
                                            id="mailCasa"
                                            type="email"
                                            className="input w-full"
                                            value={form.mailCasa || ''}
                                            onChange={(event) =>
                                                updateFormField('mailCasa', event.target.value)
                                            }
                                            placeholder="contact@entreprise.com"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                                    <div>
                                        <label
                                            htmlFor="ville"
                                            className="block text-sm font-medium text-gray-600 mb-1"
                                        >
                                            <div className="flex items-center gap-1">
                                                <MapPin className="w-4 h-4" />
                                                Ville
                                            </div>
                                        </label>
                                        <input
                                            id="ville"
                                            type="text"
                                            className="input w-full"
                                            value={form.ville || ''}
                                            onChange={(event) =>
                                                updateFormField('ville', event.target.value)
                                            }
                                            placeholder="Ville"
                                        />
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="pays"
                                            className="block text-sm font-medium text-gray-600 mb-1"
                                        >
                                            <div className="flex items-center gap-1">
                                                <Globe2 className="w-4 h-4" />
                                                Pays
                                            </div>
                                        </label>
                                        <select
                                            id="pays"
                                            className="input w-full"
                                            value={form.pays || ''}
                                            onChange={(event) =>
                                                updateFormField('pays', event.target.value)
                                            }
                                        >
                                            <option value="">Sélectionner un pays</option>
                                            {PAYS.map((pays) => (
                                                <option key={pays.code} value={pays.nom}>
                                                    {pays.nom}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div className="mt-4">
                                    <label
                                        htmlFor="adresseCasa"
                                        className="block text-sm font-medium text-gray-600 mb-1"
                                    >
                                        <div className="flex items-center gap-1">
                                            <Type className="w-4 h-4" />
                                            Adresse
                                        </div>
                                    </label>
                                    <input
                                        id="adresseCasa"
                                        type="text"
                                        className="input w-full"
                                        value={form.adresseCasa || ''}
                                        onChange={(event) =>
                                            updateFormField('adresseCasa', event.target.value)
                                        }
                                        placeholder="Adresse complète"
                                    />
                                </div>

                                <div className="mt-4">
                                    <label
                                        htmlFor="steWeb"
                                        className="block text-sm font-medium text-gray-600 mb-1"
                                    >
                                        <div className="flex items-center gap-1">
                                            <Link className="w-4 h-4" />
                                            Site web
                                        </div>
                                    </label>
                                    <input
                                        id="steWeb"
                                        type="url"
                                        className="input w-full"
                                        value={form.steWeb || ''}
                                        onChange={(event) =>
                                            updateFormField('steWeb', event.target.value)
                                        }
                                        placeholder="https://..."
                                    />
                                </div>

                                <div className="mt-4">
                                    <label
                                        htmlFor="description"
                                        className="block text-sm font-medium text-gray-600 mb-1"
                                    >
                                        <div className="flex items-center gap-1">
                                            <FileDigit className="w-4 h-4" />
                                            Description
                                        </div>
                                    </label>
                                    <textarea
                                        id="description"
                                        className="input w-full"
                                        rows={3}
                                        value={form.description || ''}
                                        onChange={(event) =>
                                            updateFormField('description', event.target.value)
                                        }
                                        placeholder="Description de l'entreprise..."
                                    />
                                </div>
                            </section>

                            {/* =================================================
               * INFORMATIONS LEGALES
               * ================================================= */}
                            <section className="border-t border-gray-100 pt-5">
                                <h4 className="font-medium text-gray-700 mb-4 flex items-center gap-2">
                                    <ShieldCheck className="w-4 h-4" />
                                    Informations légales
                                </h4>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div>
                                        <label
                                            htmlFor="nif"
                                            className="block text-sm font-medium text-gray-600 mb-1"
                                        >
                                            <div className="flex items-center gap-1">
                                                <FileDigit className="w-4 h-4" />
                                                NIF
                                            </div>
                                        </label>
                                        <input
                                            id="nif"
                                            type="text"
                                            className="input w-full"
                                            value={form.nif || ''}
                                            onChange={(event) =>
                                                updateFormField('nif', event.target.value)
                                            }
                                        />
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="rccm"
                                            className="block text-sm font-medium text-gray-600 mb-1"
                                        >
                                            <div className="flex items-center gap-1">
                                                <FileDigit className="w-4 h-4" />
                                                RCCM
                                            </div>
                                        </label>
                                        <input
                                            id="rccm"
                                            type="text"
                                            className="input w-full"
                                            value={form.rccm || ''}
                                            onChange={(event) =>
                                                updateFormField('rccm', event.target.value)
                                            }
                                        />
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="idNat"
                                            className="block text-sm font-medium text-gray-600 mb-1"
                                        >
                                            <div className="flex items-center gap-1">
                                                <FileDigit className="w-4 h-4" />
                                                ID National
                                            </div>
                                        </label>
                                        <input
                                            id="idNat"
                                            type="text"
                                            className="input w-full"
                                            value={form.idNat || ''}
                                            onChange={(event) =>
                                                updateFormField('idNat', event.target.value)
                                            }
                                        />
                                    </div>
                                </div>
                            </section>

                            {/* =================================================
               * ABONNEMENT
               * ================================================= */}
                            <section className="border-t border-gray-100 pt-5">
                                <div className="flex items-center justify-between mb-4">
                                    <div>
                                        <h4 className="font-medium text-gray-700 flex items-center gap-2">
                                            <BarChart3 className="w-4 h-4" />
                                            Abonnement
                                        </h4>
                                        <p className="text-xs text-gray-400 mt-1">
                                            {editing
                                                ? 'Modifiez le plan de cette entreprise'
                                                : 'Sélectionnez un plan pour cette entreprise'}
                                        </p>
                                    </div>
                                    {editing && form.abonnementActif && (
                                        <div className="text-right">
                                            <div className="text-sm font-medium text-gray-700">Abonnement actuel</div>
                                            <div className="text-xs text-gray-500">
                                                {form.abonnementActif.plan?.nom || 'Aucun'}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div>
                                    <label
                                        htmlFor="plan"
                                        className="block text-sm font-medium text-gray-600 mb-1"
                                    >
                                        <div className="flex items-center gap-1">
                                            <BarChart3 className="w-4 h-4" />
                                            Plan
                                        </div>
                                        {!editing && <span className="text-red-500">*</span>}
                                    </label>
                                    <select
                                        id="plan"
                                        className="input w-full"
                                        value={form.plan || 'TRIAL'}
                                        onChange={handlePlanChange}
                                        disabled={editing}
                                        aria-required={!editing}
                                    >
                                        {Object.entries(PLANS).map(([key, plan]) => (
                                            <option key={key} value={key}>
                                                {plan.label} - {plan.description}
                                            </option>
                                        ))}
                                    </select>
                                    {editing && (
                                        <p className="text-xs text-gray-400 mt-1">
                                            Le plan ne peut pas être modifié ici. Utilisez le menu "Changer de plan".
                                        </p>
                                    )}
                                </div>

                                {/* Carte du plan sélectionné */}
                                {selectedPlan && (
                                    <div className="mt-4 p-4 rounded-xl bg-gray-50 border border-gray-200">
                                        <div className="flex items-center justify-between mb-4">
                                            <div>
                                                <div className="text-sm font-semibold text-gray-800">
                                                    Plan {selectedPlan.label}
                                                </div>
                                                <div className="text-xs text-gray-500 mt-1">
                                                    {selectedPlan.description}
                                                </div>
                                            </div>
                                            <span
                                                className={`px-2.5 py-1 rounded text-xs font-medium ${getPlanStyle(
                                                    form.plan
                                                )}`}
                                            >
                        {form.plan}
                      </span>
                                        </div>

                                        <div className="grid grid-cols-3 gap-3">
                                            <div className="bg-white rounded-lg p-3 border border-gray-100">
                                                <div className="text-xs text-gray-400 flex items-center gap-1">
                                                    <User className="w-3 h-3" />
                                                    Utilisateurs
                                                </div>
                                                <div className="font-semibold text-gray-800 mt-1">
                                                    {formatLimit(selectedPlan.utilisateursMax)}
                                                </div>
                                            </div>

                                            <div className="bg-white rounded-lg p-3 border border-gray-100">
                                                <div className="text-xs text-gray-400 flex items-center gap-1">
                                                    <Type className="w-3 h-3" />
                                                    Stockage
                                                </div>
                                                <div className="font-semibold text-gray-800 mt-1">
                                                    {formatLimit(selectedPlan.stockageMaxGo, ' Go')}
                                                </div>
                                            </div>

                                            <div className="bg-white rounded-lg p-3 border border-gray-100">
                                                <div className="text-xs text-gray-400 flex items-center gap-1">
                                                    <FileDigit className="w-3 h-3" />
                                                    Enregistrements
                                                </div>
                                                <div className="font-semibold text-gray-800 mt-1">
                                                    {formatLimit(selectedPlan.maxEnregistrements)}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="mt-3 text-xs text-gray-400">
                                            Les limites sont définies par le plan et ne peuvent pas être modifiées ici.
                                        </div>
                                    </div>
                                )}
                            </section>

                            {/* =================================================
               * CONFIGURATION REGIONALE
               * ================================================= */}
                            <section className="border-t border-gray-100 pt-5">
                                <h4 className="font-medium text-gray-700 mb-4 flex items-center gap-2">
                                    <Settings className="w-4 h-4" />
                                    Configuration régionale
                                </h4>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label
                                            htmlFor="devise"
                                            className="block text-sm font-medium text-gray-600 mb-1"
                                        >
                                            <div className="flex items-center gap-1">
                                                <Type className="w-4 h-4" />
                                                Devise
                                            </div>
                                        </label>
                                        <input
                                            id="devise"
                                            type="text"
                                            className="input w-full"
                                            value={form.config?.devise || 'XOF'}
                                            maxLength={3}
                                            onChange={(event) =>
                                                updateConfigField(
                                                    'devise' as keyof NonNullable<Casa['config']>,
                                                    event.target.value.toUpperCase()
                                                )
                                            }
                                            placeholder="XOF"
                                        />
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="langue"
                                            className="block text-sm font-medium text-gray-600 mb-1"
                                        >
                                            <div className="flex items-center gap-1">
                                                <Globe2 className="w-4 h-4" />
                                                Langue
                                            </div>
                                        </label>
                                        <select
                                            id="langue"
                                            className="input w-full"
                                            value={form.config?.langue || 'fr'}
                                            onChange={(event) =>
                                                updateConfigField(
                                                    'langue' as keyof NonNullable<Casa['config']>,
                                                    event.target.value
                                                )
                                            }
                                        >
                                            <option value="fr">Français</option>
                                            <option value="en">English</option>
                                            <option value="es">Español</option>
                                            <option value="pt">Português</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="mt-4">
                                    <label
                                        htmlFor="fuseauHoraire"
                                        className="block text-sm font-medium text-gray-600 mb-1"
                                    >
                                        <div className="flex items-center gap-1">
                                            <Calendar className="w-4 h-4" />
                                            Fuseau horaire
                                        </div>
                                    </label>
                                    <select
                                        id="fuseauHoraire"
                                        className="input w-full"
                                        value={form.config?.fuseauHoraire || 'Africa/Ouagadougou'}
                                        onChange={(event) =>
                                            updateConfigField('fuseauHoraire', event.target.value)
                                        }
                                    >
                                        <option value="Africa/Ouagadougou">UTC+00:00 — Ouagadougou</option>
                                        <option value="Africa/Abidjan">UTC+00:00 — Abidjan</option>
                                        <option value="Africa/Dakar">UTC+00:00 — Dakar</option>
                                        <option value="Africa/Lagos">UTC+01:00 — Lagos</option>
                                        <option value="Africa/Algiers">UTC+01:00 — Alger</option>
                                        <option value="Africa/Kinshasa">UTC+01:00 — Kinshasa</option>
                                        <option value="Africa/Lubumbashi">UTC+02:00 — Lubumbashi</option>
                                        <option value="Africa/Nairobi">UTC+03:00 — Nairobi</option>
                                        <option value="Europe/Paris">UTC+01:00 — Paris</option>
                                        <option value="Europe/London">UTC+00:00 — Londres</option>
                                        <option value="America/New_York">UTC-05:00 — New York</option>
                                    </select>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                                    <div>
                                        <label
                                            htmlFor="formatDate"
                                            className="block text-sm font-medium text-gray-600 mb-1"
                                        >
                                            <div className="flex items-center gap-1">
                                                <Calendar className="w-4 h-4" />
                                                Format de date
                                            </div>
                                        </label>
                                        <select
                                            id="formatDate"
                                            className="input w-full"
                                            value={form.config?.formatDate || 'dd/MM/yyyy'}
                                            onChange={(event) =>
                                                updateConfigField('formatDate', event.target.value)
                                            }
                                        >
                                            <option value="dd/MM/yyyy">31/12/2024</option>
                                            <option value="MM/dd/yyyy">12/31/2024</option>
                                            <option value="yyyy-MM-dd">2024-12-31</option>
                                            <option value="dd.MM.yyyy">31.12.2024</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="exerciceDebutMois"
                                            className="block text-sm font-medium text-gray-600 mb-1"
                                        >
                                            <div className="flex items-center gap-1">
                                                <Calendar className="w-4 h-4" />
                                                Début exercice
                                            </div>
                                        </label>
                                        <select
                                            id="exerciceDebutMois"
                                            className="input w-full"
                                            value={form.config?.exerciceDebutMois || 1}
                                            onChange={(event) =>
                                                updateConfigField('exerciceDebutMois', Number(event.target.value))
                                            }
                                        >
                                            {[
                                                'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
                                                'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
                                            ].map((month, index) => (
                                                <option key={index + 1} value={index + 1}>
                                                    {month}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                                    <div>
                                        <label
                                            htmlFor="separateurDecimal"
                                            className="block text-sm font-medium text-gray-600 mb-1"
                                        >
                                            <div className="flex items-center gap-1">
                                                <Type className="w-4 h-4" />
                                                Séparateur décimal
                                            </div>
                                        </label>
                                        <input
                                            id="separateurDecimal"
                                            type="text"
                                            className="input w-full"
                                            value={form.config?.separateurDecimal || ','}
                                            maxLength={1}
                                            onChange={(event) =>
                                                updateConfigField('separateurDecimal', event.target.value)
                                            }
                                            placeholder=","
                                        />
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="separateurMillier"
                                            className="block text-sm font-medium text-gray-600 mb-1"
                                        >
                                            <div className="flex items-center gap-1">
                                                <Type className="w-4 h-4" />
                                                Séparateur milliers
                                            </div>
                                        </label>
                                        <input
                                            id="separateurMillier"
                                            type="text"
                                            className="input w-full"
                                            value={form.config?.separateurMillier || ' '}
                                            maxLength={1}
                                            onChange={(event) =>
                                                updateConfigField('separateurMillier', event.target.value)
                                            }
                                            placeholder=" "
                                        />
                                    </div>
                                </div>
                            </section>

                            {/* =================================================
               * PERSONNALISATION
               * ================================================= */}
                            <section className="border-t border-gray-100 pt-5">
                                <h4 className="font-medium text-gray-700 mb-4 flex items-center gap-2">
                                    <Palette className="w-4 h-4" />
                                    Personnalisation
                                </h4>

                                <div className="flex items-start gap-4">
                                    <div className="flex-shrink-0">
                                        {logoPreview ? (
                                            <img
                                                src={logoPreview}
                                                alt="Logo preview"
                                                className="w-20 h-20 rounded-lg object-cover border border-gray-200"
                                            />
                                        ) : form.config?.logo ? (
                                            <img
                                                src={`data:${form.config.logoContentType};base64,${form.config.logo}`}
                                                alt="Logo actuel"
                                                className="w-20 h-20 rounded-lg object-cover border border-gray-200"
                                            />
                                        ) : (
                                            <div
                                                className="w-20 h-20 rounded-lg flex items-center justify-center bg-gray-100 border border-gray-200"
                                            >
                                                <ImageIcon className="w-8 h-8 text-gray-400" />
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex-1">
                                        <label className="block text-sm font-medium text-gray-600 mb-1 flex items-center gap-1">
                                            <ImageIcon className="w-4 h-4" />
                                            Logo (PNG, JPG, WEBP - 2 Mo max)
                                        </label>
                                        <input
                                            type="file"
                                            accept="image/png,image/jpeg,image/jpg,image/webp"
                                            onChange={handleLogoChange}
                                            className="block w-full text-sm text-gray-500
                        file:mr-4 file:py-2 file:px-4
                        file:rounded-md file:border-0
                        file:text-sm file:font-semibold
                        file:bg-blue-50 file:text-blue-700
                        hover:file:bg-blue-100"
                                        />
                                        {logoFile && (
                                            <button
                                                type="button"
                                                onClick={() => handleLogoUpload(form.id || 0)}
                                                disabled={isUploadingLogo}
                                                className="mt-2 button text-white bg-blue-500 hover:bg-blue-600 disabled:opacity-60"
                                            >
                                                {isUploadingLogo ? (
                                                    <>
                                                        <span className="animate-spin inline-block rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2" />
                                                        Téléchargement...
                                                    </>
                                                ) : (
                                                    <>
                                                        <Upload className="w-4 h-4 mr-2" />
                                                        Télécharger le logo
                                                    </>
                                                )}
                                            </button>
                                        )}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                                    <div>
                                        <label
                                            htmlFor="couleurPrincipale"
                                            className="block text-sm font-medium text-gray-600 mb-1"
                                        >
                                            <div className="flex items-center gap-1">
                                                <Palette className="w-4 h-4" />
                                                Couleur principale
                                            </div>
                                        </label>
                                        <div className="flex gap-2">
                                            <input
                                                id="couleurPrincipale"
                                                type="color"
                                                className="w-10 h-10 rounded border border-gray-300 cursor-pointer p-0.5"
                                                value={
                                                    form.config?.couleurPrincipale || '#1C3FAA'
                                                }
                                                onChange={(event) =>
                                                    updateConfigField('couleurPrincipale', event.target.value)
                                                }
                                            />
                                            <input
                                                type="text"
                                                className="input flex-1"
                                                value={form.config?.couleurPrincipale || '#1C3FAA'}
                                                maxLength={7}
                                                onChange={(event) =>
                                                    updateConfigField('couleurPrincipale', event.target.value)
                                                }
                                                placeholder="#1C3FAA"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="couleurSecondaire"
                                            className="block text-sm font-medium text-gray-600 mb-1"
                                        >
                                            <div className="flex items-center gap-1">
                                                <Palette className="w-4 h-4" />
                                                Couleur secondaire
                                            </div>
                                        </label>
                                        <div className="flex gap-2">
                                            <input
                                                id="couleurSecondaire"
                                                type="color"
                                                className="w-10 h-10 rounded border border-gray-300 cursor-pointer p-0.5"
                                                value={
                                                    form.config?.couleurSecondaire || '#172E7C'
                                                }
                                                onChange={(event) =>
                                                    updateConfigField('couleurSecondaire', event.target.value)
                                                }
                                            />
                                            <input
                                                type="text"
                                                className="input flex-1"
                                                value={form.config?.couleurSecondaire || '#172E7C'}
                                                maxLength={7}
                                                onChange={(event) =>
                                                    updateConfigField('couleurSecondaire', event.target.value)
                                                }
                                                placeholder="#172E7C"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </section>

                            {/* =================================================
               * ACTIONS
               * ================================================= */}
                            <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                                <button
                                    type="button"
                                    onClick={closeForm}
                                    disabled={saving}
                                    className="button border border-gray-300 text-gray-700 hover:bg-gray-50"
                                >
                                    Annuler
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 disabled:opacity-60 disabled:cursor-not-allowed"
                                >
                                    {saving ? (
                                        <>
                                            <span className="animate-spin inline-block rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2" />
                                            Enregistrement...
                                        </>
                                    ) : (
                                        editing ? 'Mettre à jour' : 'Créer l’entreprise'
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ======================================================
       * MODAL CHANGER DE PLAN
       * ====================================================== */}
            {showPlanModal && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="plan-modal-title"
                >
                    <div className="absolute inset-0" onClick={() => setShowPlanModal(null)} />
                    <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h3 id="plan-modal-title" className="text-lg font-medium text-gray-800">
                                    {planModalRenouveler ? 'Réactiver avec un nouvel abonnement' : 'Changer le plan'}
                                </h3>
                                <p className="text-sm text-gray-500 mt-1">
                                    {planModalRenouveler
                                        ? `${showPlanModal.intituleCasa} — abonnement expiré (${getPlanLabel(showPlanModal.plan)}). Une première facture mensuelle sera émise.`
                                        : <>{showPlanModal.intituleCasa} — plan actuel :{' '}{getPlanLabel(showPlanModal.plan)}</>}
                                </p>
                            </div>
                            <button
                                onClick={() => setShowPlanModal(null)}
                                className="text-gray-400 hover:text-gray-600"
                                aria-label="Fermer"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <label
                            htmlFor="plan-modal-plan"
                            className="block text-sm font-medium text-gray-600 mb-1"
                        >
                            Nouveau plan <span className="text-red-500">*</span>
                        </label>
                        <select
                            id="plan-modal-plan"
                            className="input w-full"
                            value={planModalPlan}
                            onChange={(event) => setPlanModalPlan(event.target.value)}
                        >
                            {Object.entries(PLANS)
                                .filter(([key]) => !planModalRenouveler || key !== 'TRIAL')
                                .map(([key, plan]) => (
                                <option key={key} value={key}>
                                    {plan.label} - {plan.description}
                                </option>
                            ))}
                        </select>

                        <div className="flex justify-end gap-3 mt-6">
                            <button
                                type="button"
                                onClick={() => setShowPlanModal(null)}
                                className="button border border-gray-300 text-gray-700 hover:bg-gray-50"
                            >
                                Annuler
                            </button>
                            <button
                                type="button"
                                disabled={saving || (!planModalRenouveler && planModalPlan === showPlanModal.plan)}
                                onClick={async () => {
                                    try {
                                        if (planModalRenouveler) {
                                            await handleReactivate(showPlanModal, planModalPlan as TypePlan);
                                            toast.success(`${showPlanModal.intituleCasa} est réactivée.`);
                                        } else {
                                            await handleChangePlan(
                                                showPlanModal,
                                                planModalPlan as TypePlan
                                            );
                                        }
                                        setShowPlanModal(null);
                                        setError('');
                                    } catch (err) {
                                        console.error('Erreur changement de plan:', err);
                                    toast.error(getApiErrorMessage(err, "Changement de plan impossible"));
                                    }
                                }}
                                className="button text-white bg-purple-600 hover:bg-purple-700 disabled:opacity-60"
                            >
                                {saving ? (
                                    <>
                                        <span className="animate-spin inline-block rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2" />
                                        Changement...
                                    </>
                                ) : (
                                    'Confirmer'
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CasaManagement;