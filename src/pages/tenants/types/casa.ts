
import { Abonnement, TypePlan } from './abonnement';

// --- Configuration d'une Casa ---
export interface CasaConfig {
    id?: number;
    devise: string;
    langue: string;
    fuseauHoraire: string;
    couleurPrincipale: string;
    couleurSecondaire: string;
    formatDate: string;
    exerciceDebutMois: number;
    separateurDecimal: string;
    separateurMillier: string;
    logo?: string; // Base64 ou URL
    logoContentType?: string;
    utilisateursMax?: number;
    stockageMaxOctets?: number;
}

// --- Casa DTO (pour les requêtes API) ---
export interface CasaDTO {
    id?: number;
    codeCasa?: string;
    intituleCasa: string;
    telCasa?: string;
    adresseCasa?: string;
    mailCasa?: string;
    steWeb?: string;
    ville?: string;
    pays?: string;
    description?: string;
    status?: string;
    nif?: string;
    rccm?: string;
    idNat?: string;
    plan?: TypePlan;
    /** Statut du dernier abonnement (ESSAI, ACTIF, SUSPENDU…), fourni au superadmin. */
    statutAbonnement?: string;
    config?: CasaConfig;
    abonnementActif?: Abonnement;
    lastActiviteAt?: string;
    deleted?: boolean;
    deletedAt?: string;
    createdDate?: string;
    lastModifiedDate?: string;
}

// --- Casa (pour le frontend) ---
export interface Casa extends CasaDTO {
    utilisateurs?: number; // Nombre d'utilisateurs (pour les stats)
}

// --- Requests ---
export interface TenantProvisioningRequest {
    intituleCasa: string;
    adminNom: string;
    adminUsername: string;
    adminEmail: string;
    mailCasa?: string;
    telCasa?: string;
    adresseCasa?: string;
}

export interface SelfRegistrationRequest {
    intituleCasa: string;
    adminNom: string;
    adminUsername: string;
    adminEmail: string;
    adminPassword: string;
    telCasa?: string;
    adresseCasa?: string;
}

// --- Stats ---
export interface CasaStats {
    total: number;
    supprimées: number;
    activesDerniers30Jours: number;
    avecSiteWeb: number;
    avecEmail: number;
    avecTelephone: number;
}


export interface CasaManagementProps {
    hasPermission: (permission: string) => boolean;
    isSuperAdmin: () => boolean;
    handleGererUsers: () => void;
}