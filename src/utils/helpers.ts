
import { DEFAULT_CONFIG, PLANS, CASA_STATUSES } from './constants';
import {Abonnement, TypePlan} from "../pages/tenants/types/abonnement";
import {Casa, CasaConfig, CasaDTO} from "../pages/tenants/types/casa";

// Normaliser un texte (pour éviter null/undefined)
export const normalizeText = (value: unknown): string => {
    if (value === null || value === undefined) {
        return '';
    }
    return String(value).trim();
};

// Normaliser un nombre
export const normalizeNumber = (value: unknown, defaultValue: number = 1): number => {
    if (value === null || value === undefined || value === '') {
        return defaultValue;
    }
    const number = Number(value);
    return Number.isFinite(number) ? number : defaultValue;
};

// Formater une limite (ex: "Illimité" ou "1 000")
export const formatLimit = (value: number | null | undefined, suffix = ''): string => {
    if (value === null || value === undefined) {
        return 'Illimité';
    }
    return `${value.toLocaleString('fr-FR')}${suffix}`;
};

// Obtenir le libellé d'un plan
export const getPlanLabel = (plan?: TypePlan | string): string => {
    if (!plan) return 'Essai gratuit';
    return PLANS[plan]?.label || plan;
};

// Obtenir le style d'un plan
export const getPlanStyle = (plan?: TypePlan | string): string => {
    if (!plan) return PLANS.TRIAL.couleur;
    return PLANS[plan]?.couleur || PLANS.TRIAL.couleur;
};

// Obtenir le libellé d'un statut
export const getStatusLabel = (status?: string): string => {
    if (!status) return '—';
    return CASA_STATUSES[status as keyof typeof CASA_STATUSES]?.label || status;
};

// Obtenir le style d'un statut
export const getStatusStyle = (status?: string): string => {
    if (!status) return CASA_STATUSES.INACTIF.color;
    return CASA_STATUSES[status as keyof typeof CASA_STATUSES]?.color || CASA_STATUSES.INACTIF.color;
};

// Normaliser une Casa (pour le frontend)
export const normalizeCasa = (casa: unknown): Casa | null => {
    if (!casa || typeof casa !== 'object') {
        return null;
    }

    const c = casa as Record<string, unknown>;

    return {
        id: c.id ? Number(c.id) : undefined,
        codeCasa: normalizeText(c.codeCasa),
        intituleCasa: normalizeText(c.intituleCasa),
        telCasa: normalizeText(c.telCasa),
        adresseCasa: normalizeText(c.adresseCasa),
        mailCasa: normalizeText(c.mailCasa),
        steWeb: normalizeText(c.steWeb),
        ville: normalizeText(c.ville),
        pays: normalizeText(c.pays),
        description: normalizeText(c.description),
        nif: normalizeText(c.nif),
        rccm: normalizeText(c.rccm),
        idNat: normalizeText(c.idNat),
        plan: c.plan as TypePlan,
        status: normalizeText(c.status),
        config: {
            ...DEFAULT_CONFIG,
            ...(c.config as Partial<CasaConfig> || {}),
            exerciceDebutMois: normalizeNumber(
                (c.config as CasaConfig)?.exerciceDebutMois,
                DEFAULT_CONFIG.exerciceDebutMois
            ),
        },
        abonnementActif: c.abonnementActif as unknown as Abonnement,
        lastActiviteAt: c.lastActiviteAt as string,
        deleted: c.deleted as boolean,
        deletedAt: c.deletedAt as string,
        createdDate: c.createdDate as string,
        lastModifiedDate: c.lastModifiedDate as string,
    };
};

// Convertir une Casa en formulaire
export const casaToForm = (casa: Casa): Casa => {
    const normalized = normalizeCasa(casa);
    if (!normalized) {
        return {
            ...DEFAULT_FORM,
            config: { ...DEFAULT_CONFIG },
        };
    }

    return {
        ...normalized,
        config: {
            ...DEFAULT_CONFIG,
            ...normalized.config,
        },
    };
};

// Convertir le formulaire en payload pour l'API
export const formToPayload = (form: Partial<Casa>, editing: boolean): Partial<CasaDTO> => {
    const payload: Partial<CasaDTO> = {
        intituleCasa: form.intituleCasa?.trim(),
        telCasa: form.telCasa?.trim() || undefined,
        adresseCasa: form.adresseCasa?.trim() || undefined,
        mailCasa: form.mailCasa?.trim() || undefined,
        steWeb: form.steWeb?.trim() || undefined,
        ville: form.ville?.trim() || undefined,
        pays: form.pays?.trim() || undefined,
        description: form.description?.trim() || undefined,
        nif: form.nif?.trim() || undefined,
        rccm: form.rccm?.trim() || undefined,
        idNat: form.idNat?.trim() || undefined,
        // Le plan FREE n'est pas envoyé : le backend démarre alors une
        // période d'essai (statut ESSAI, plan STARTER).
        plan: form.plan && form.plan !== 'TRIAL' ? form.plan : undefined,
        config: {
            ...DEFAULT_CONFIG,
            ...form.config,
            exerciceDebutMois: normalizeNumber(form.config?.exerciceDebutMois, 1),
        },
    };

    // Le codeCasa n'est pas envoyé lors de la création (généré par le backend)
    if (editing && form.codeCasa) {
        payload.codeCasa = form.codeCasa;
    }

    return payload;
};

// Formulaire par défaut
export const DEFAULT_FORM: Casa = {
    id: undefined,
    intituleCasa: '',
    codeCasa: '',
    telCasa: '',
    adresseCasa: '',
    mailCasa: '',
    steWeb: '',
    ville: '',
    pays: '',
    description: '',
    nif: '',
    rccm: '',
    idNat: '',
    plan: 'TRIAL',
    config: { ...DEFAULT_CONFIG },
};

// Vérifier si une Casa a un abonnement actif
export const hasActiveAbonnement = (casa: Casa): boolean => {
    if (!casa.abonnementActif) return false;
    const statut = casa.abonnementActif.statut;
    const dateFinEssai = casa.abonnementActif.dateFinEssai;
    const dateFin = casa.abonnementActif.dateFin;

    if (statut === 'ESSAI') {
        return dateFinEssai ? new Date(dateFinEssai) > new Date() : false;
    }

    if (statut === 'ACTIF' || statut === 'EN_RETARD') {
        return dateFin ? new Date(dateFin) > new Date() : false;
    }

    return false;
};

// Obtenir le nombre de jours restants pour une Casa
export const getDaysRemaining = (casa: Casa): number => {
    if (!casa.abonnementActif) return 0;

    const { statut, dateFinEssai, dateFin } = casa.abonnementActif;
    let endDate: Date | null = null;

    if (statut === 'ESSAI') {
        endDate = dateFinEssai ? new Date(dateFinEssai) : null;
    } else if (statut === 'ACTIF' || statut === 'EN_RETARD') {
        endDate = dateFin ? new Date(dateFin) : null;
    }

    if (!endDate) return 0;

    const diffTime = endDate.getTime() - new Date().getTime();
    return Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
};