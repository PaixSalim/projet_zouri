import { useState, useCallback, useEffect, useMemo } from 'react';
import { z } from 'zod';
import {
    Casa,
    CasaDTO,
    CasaStats,
    TenantProvisioningRequest,
    SelfRegistrationRequest,
} from '../types/casa';
import { casaSchema, tenantProvisioningSchema, selfRegistrationSchema } from '../schemas/casaSchema';
import { tenantService, TypePlan } from '../services/tenantService';
import { Page } from '../types/api';
import {
    normalizeCasa,
    casaToForm,
    formToPayload,
    DEFAULT_FORM,
    getPlanLabel,
    getPlanStyle,
    getStatusLabel,
    getStatusStyle,
    formatLimit,
    hasActiveAbonnement,
    getDaysRemaining,
} from '../../../utils/helpers';
import { Plan, Abonnement } from '../types/abonnement';
import { CASA_STATUSES, PLANS } from "../../../utils/constants";
import { useCasa } from '../../../contexts/CasaContext';

// --- Types ---
interface ConfirmState {
    open: boolean;
    item: Casa | null;
    type: 'delete' | 'force-delete' | null;
}

interface UseCasaManagementProps {
    hasPermission?: (permission: string) => boolean;
    isSuperAdmin?: () => boolean;
    onAbonnementChange?: (casa: Casa) => void;
}

export const useCasaManagement = ({
    hasPermission,
    isSuperAdmin,
    onAbonnementChange,
}: UseCasaManagementProps = {}) => {
    // --- Contexte Casa ---
    const { casaId, casa, setCasaId, setCasa, hasCasa, clearCasa } = useCasa();

    // --- Fonctions sûres pour les permissions ---
    const safeHasPermission = useCallback(
        (permission: string): boolean => hasPermission?.(permission) ?? false,
        [hasPermission]
    );

    const safeIsSuperAdmin = useCallback(
        (): boolean => isSuperAdmin?.() ?? false,
        [isSuperAdmin]
    );

    // --- États ---
    const [casas, setCasas] = useState<Casa[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [saving, setSaving] = useState<boolean>(false);
    const [error, setError] = useState<string>('');
    const [search, setSearch] = useState<string>('');
    const [page, setPage] = useState<number>(0);
    const [size, setSize] = useState<number>(20);
    const [totalElements, setTotalElements] = useState<number>(0);
    const [totalPages, setTotalPages] = useState<number>(0);
    const [showForm, setShowForm] = useState<boolean>(false);
    const [editing, setEditing] = useState<boolean>(false);
    const [form, setForm] = useState<Casa>(DEFAULT_FORM);
    const [confirm, setConfirm] = useState<ConfirmState>({
        open: false,
        item: null,
        type: null,
    });
    const [stats, setStats] = useState<CasaStats | null>(null);
    const [plans, setPlans] = useState<Plan[]>([]);
    const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);

    // --- Permissions ---
    const canCreate = useMemo(
        () => safeIsSuperAdmin() || safeHasPermission('CASA_CREATE'),
        [safeHasPermission, safeIsSuperAdmin]
    );
    const canUpdate = useMemo(
        () => safeIsSuperAdmin() || safeHasPermission('CASA_UPDATE'),
        [safeHasPermission, safeIsSuperAdmin]
    );
    const canDelete = useMemo(
        () => safeIsSuperAdmin() || safeHasPermission('CASA_DELETE'),
        [safeHasPermission, safeIsSuperAdmin]
    );
    const canRead = useMemo(
        () => safeIsSuperAdmin() || safeHasPermission('CASA_READ'),
        [safeHasPermission, safeIsSuperAdmin]
    );
    const canReadUsers = useMemo(
        () => safeIsSuperAdmin() || safeHasPermission('USER_READ'),
        [safeHasPermission, safeIsSuperAdmin]
    );
    const canProvision = useMemo(
        () => safeIsSuperAdmin() || safeHasPermission('CASA_CREATE'),
        [safeHasPermission, safeIsSuperAdmin]
    );

    // --- Chargement des données ---
    const loadCasas = useCallback(
        async (resetPage: boolean = false) => {
            if (!canRead) return;

            try {
                setLoading(true);
                setError('');

                const currentPage = resetPage ? 0 : page;
                const response = await tenantService.getAll(currentPage, size);

                // Normaliser et filtrer les casas (éviter les valeurs null)
                const normalizedCasas = (response.content || [])
                    .map(normalizeCasa)
                    .filter(Boolean) as Casa[];

                setCasas(normalizedCasas);
                setTotalElements(response.totalElements || 0);
                setTotalPages(response.totalPages || 0);
                setPage(currentPage);
            } catch (err) {
                const errorMessage =
                    (err as { response?: { data?: { message?: string } } }).response?.data?.message ||
                    (err as Error).message ||
                    'Impossible de charger les entreprises.';
                setError(errorMessage);
                setCasas([]);
                setTotalElements(0);
                setTotalPages(0);
            } finally {
                setLoading(false);
            }
        },
        [canRead, page, size]
    );

    const loadStats = useCallback(async () => {
        try {
            const stats = await tenantService.getStats();
            setStats(stats);
        } catch (err) {
            console.error('Erreur chargement stats:', err);
        }
    }, []);

    const loadPlans = useCallback(async () => {
        try {
            const plans = await tenantService.getPlans();
            setPlans(plans);
        } catch (err) {
            console.error('Erreur chargement plans:', err);
        }
    }, []);

    // --- Chargement initial ---
    useEffect(() => {
        if (canRead) {
            loadCasas(true);
        }
        loadStats();
        loadPlans();
    }, [canRead, loadCasas, loadStats, loadPlans]);

    // --- Filtres (recherche locale) ---
    const filtered = useMemo<Casa[]>(() => {
        if (!search.trim()) return casas;

        const searchValue = search.trim().toLowerCase();
        return casas.filter((casa) => {
            const searchableFields = [
                casa.intituleCasa,
                casa.codeCasa,
                casa.nif,
                casa.rccm,
                casa.mailCasa,
                casa.telCasa,
                casa.ville,
                casa.pays,
                casa.plan,
            ].filter(Boolean);

            return searchableFields.some((field) =>
                String(field).toLowerCase().includes(searchValue)
            );
        });
    }, [casas, search]);

    // --- Gestion de la pagination ---
    const handlePageChange = useCallback((newPage: number) => {
        setPage(newPage);
    }, []);

    const handleSizeChange = useCallback((newSize: number) => {
        setSize(newSize);
        setPage(0); // Retour à la première page
    }, []);

    // --- Gestion du formulaire ---
    const resetForm = useCallback(() => {
        setForm(DEFAULT_FORM);
        setEditing(false);
        setError('');
        setSelectedPlan(null);
    }, []);

    const openCreate = useCallback(() => {
        if (!canCreate) return;
        resetForm();
        setShowForm(true);
    }, [canCreate, resetForm]);

    const openEdit = useCallback(
        (casa: Casa) => {
            if (!canUpdate) return;
            setForm(casaToForm(casa));
            setEditing(true);
            setError('');
            setShowForm(true);

            // Charger le plan associé
            if (casa.abonnementActif?.plan?.id) {
                const plan = plans.find((p) => p.id === casa.abonnementActif?.plan?.id);
                if (plan) setSelectedPlan(plan);
            }
        },
        [canUpdate, plans]
    );

    const closeForm = useCallback(() => {
        if (saving) return;
        setShowForm(false);
        setError('');
        resetForm();
    }, [saving, resetForm]);

    const updateFormField = useCallback(
        (field: keyof Casa, value: string | number | boolean | null) => {
            setForm((previous) => ({ ...previous, [field]: value }));
        },
        []
    );

    const updateConfigField = useCallback(
        (field: keyof NonNullable<Casa['config']>, value: string | number) => {
            setForm((previous) => {
                const currentConfig = (previous.config ?? {}) as Record<string, string | number>;
                const newConfig = {
                    ...currentConfig,
                    [field]: value,
                } as unknown as Casa['config'];

                return {
                    ...previous,
                    config: newConfig,
                };
            });
        },
        []
    );

    // --- Changement de plan ---
    const handlePlanChange = useCallback(
        (event: React.ChangeEvent<HTMLSelectElement>) => {
            const planId = Number(event.target.value);
            const selected = plans.find((p) => p.id === planId);
            setSelectedPlan(selected || null);
            updateFormField('plan', selected?.typePlan || 'TRIAL');
        },
        [plans, updateFormField]
    );

    // --- Validation du formulaire ---
    const validateForm = (): string | null => {
        try {
            casaSchema.parse(form);
            return null;
        } catch (err) {
            if (err instanceof z.ZodError) {
                return err.issues[0].message;
            }
            return 'Une erreur de validation est survenue.';
        }
    };

    // --- Soumission du formulaire ---
    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        if (saving) return;

        const validationError = validateForm();
        if (validationError) {
            setError(validationError);
            return;
        }

        try {
            setSaving(true);
            setError('');

            const payload = formToPayload(form, editing);
            let savedCasa: CasaDTO;

            if (editing && form.id) {
                savedCasa = await tenantService.update(form.id, payload);
            } else {
                const typePlan = (selectedPlan?.typePlan ?? form.plan ?? 'TRIAL') as TypePlan;
                savedCasa = await tenantService.provisionByAdmin(
                    payload as TenantProvisioningRequest,
                    typePlan
                );
            }

            const normalized = normalizeCasa(savedCasa);
            if (normalized) {
                setCasas((previous) => {
                    if (editing) {
                        return previous.map((item) =>
                            item.id === normalized.id ? normalized : item
                        );
                    }
                    return [normalized, ...previous];
                });

                // Mettre à jour les stats
                if (stats) {
                    loadStats();
                }

                // Notifier le changement d'abonnement
                if (onAbonnementChange && normalized.abonnementActif) {
                    onAbonnementChange(normalized);
                }
            }

            setShowForm(false);
            resetForm();
        } catch (err) {
            const errorMessage =
                (err as { response?: { data?: { message?: string; error?: string } } }).response?.data
                    ?.message ||
                (err as { response?: { data?: { error?: string } } }).response?.data?.error ||
                (err as Error).message ||
                'Une erreur est survenue lors de l’enregistrement.';
            setError(errorMessage);
        } finally {
            setSaving(false);
        }
    };

    // --- Suppression ---
    const handleDelete = useCallback(
        (casa: Casa, force: boolean = false) => {
            if (!canDelete) return;
            setConfirm({
                open: true,
                item: casa,
                type: force ? 'force-delete' : 'delete',
            });
        },
        [canDelete]
    );

    const handleConfirmDelete = async () => {
        const casa = confirm.item;
        if (!casa?.id) return;

        try {
            setSaving(true);
            setError('');

            await tenantService.delete(casa.id);

            setCasas((previous) => previous.filter((item) => item.id !== casa.id));
            setConfirm({ open: false, item: null, type: null });

            // Mettre à jour les stats
            if (stats) {
                loadStats();
            }
        } catch (err) {
            const errorMessage =
                (err as { response?: { data?: { message?: string } } }).response?.data?.message ||
                (err as Error).message ||
                'Impossible de supprimer cette entreprise.';
            setError(errorMessage);
            setConfirm({ open: false, item: null, type: null });
        } finally {
            setSaving(false);
        }
    };

    // --- Provisioning par admin ---
    const handleProvisionByAdmin = async (request: TenantProvisioningRequest, typePlan: TypePlan) => {
        try {
            setSaving(true);
            setError('');

            const validatedRequest = tenantProvisioningSchema.parse(request);
            const casa = await tenantService.provisionByAdmin(validatedRequest, typePlan);

            const normalized = normalizeCasa(casa);
            if (normalized) {
                setCasas((previous) => [normalized, ...previous]);
                loadStats();

                // Notifier le changement d'abonnement
                if (onAbonnementChange && normalized.abonnementActif) {
                    onAbonnementChange(normalized);
                }
            }

            return casa;
        } catch (err) {
            const errorMessage =
                (err as { response?: { data?: { message?: string; error?: string } } }).response?.data
                    ?.message ||
                (err as { response?: { data?: { error?: string } } }).response?.data?.error ||
                (err as Error).message ||
                'Une erreur est survenue lors de la création.';
            setError(errorMessage);
            throw err;
        } finally {
            setSaving(false);
        }
    };

    // --- Auto-inscription ---
    const handleSelfRegistration = async (request: SelfRegistrationRequest, typePlan: TypePlan) => {
        try {
            setSaving(true);
            setError('');

            const validatedRequest = selfRegistrationSchema.parse(request);
            const casa = await tenantService.selfRegister(validatedRequest, typePlan);

            const normalized = normalizeCasa(casa);
            if (normalized) {
                setCasas((previous) => [normalized, ...previous]);
                loadStats();

                // Notifier le changement d'abonnement
                if (onAbonnementChange && normalized.abonnementActif) {
                    onAbonnementChange(normalized);
                }
            }

            return casa;
        } catch (err) {
            const errorMessage =
                (err as { response?: { data?: { message?: string; error?: string } } }).response?.data
                    ?.message ||
                (err as { response?: { data?: { error?: string } } }).response?.data?.error ||
                (err as Error).message ||
                'Une erreur est survenue lors de l’inscription.';
            setError(errorMessage);
            throw err;
        } finally {
            setSaving(false);
        }
    };

    // --- Upload de logo ---
    const handleUploadLogo = async (casaId: number, file: File) => {
        try {
            setSaving(true);
            setError('');

            await tenantService.uploadLogo(casaId, file);

            // Recharger la casa pour mettre à jour le logo
            const updatedCasa = await tenantService.getById(casaId);
            const normalized = normalizeCasa(updatedCasa);
            if (normalized) {
                setCasas((previous) =>
                    previous.map((item) => (item.id === normalized.id ? normalized : item))
                );
            }
        } catch (err) {
            const errorMessage =
                (err as { response?: { data?: { message?: string } } }).response?.data?.message ||
                (err as Error).message ||
                'Impossible de télécharger le logo.';
            setError(errorMessage);
            throw err;
        } finally {
            setSaving(false);
        }
    };

    // --- Sélection d'une casa (pour SuperAdmin) ---
    const selectCasa = useCallback(
        (casa: Casa) => {
            if (casa.id == null) return;

            setCasaId(casa.id);
            setCasa(casa);

            // Notifier le changement d'abonnement si nécessaire
            if (onAbonnementChange && casa.abonnementActif) {
                onAbonnementChange(casa);
            }
        },
        [setCasaId, setCasa, onAbonnementChange]
    );

    // --- Déconnexion de la casa actuelle ---
    const deselectCasa = useCallback(() => {
        clearCasa();
    }, [clearCasa]);

    return {
        // --- États ---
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
        setSize,
        totalElements,
        totalPages,
        stats,
        plans,
        selectedPlan,
        // --- Contexte Casa ---
        casaId,
        casa,
        hasCasa,
        // --- Permissions ---
        canCreate,
        canUpdate,
        canDelete,
        canRead,
        canReadUsers,
        canProvision,
        safeIsSuperAdmin,
        // --- Données filtrées ---
        filtered,
        // --- Fonctions ---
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
        handleProvisionByAdmin,
        handleSelfRegistration,
        handleUploadLogo,
        selectCasa,
        deselectCasa,
        // --- Helpers ---
        getPlanLabel,
        getPlanStyle,
        getStatusLabel,
        getStatusStyle,
        formatLimit,
        hasActiveAbonnement,
        getDaysRemaining,
        PLANS,
        CASA_STATUSES,
    };
};