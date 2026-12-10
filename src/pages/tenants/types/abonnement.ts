
export type CycleFacturation = 'MENSUEL' | 'TRIMESTRIEL' | 'SEMESTRIEL' | 'ANNUEL';
export type StatutAbonnement = 'ESSAI' | 'ACTIF' | 'EN_RETARD' | 'SUSPENDU' | 'ANNULE' | 'EXPIRE';
// Identique à l'enum backend com.yo.dev.casa.modules.abonnement...TypePlan
export type TypePlan = 'TRIAL' | 'STARTER' | 'STANDARD' | 'PREMIUM' | 'ENTREPRISE';

export interface Plan {
    id: number;
    nom: string;
    label: string;
    description: string;
    typePlan: TypePlan;
    prixMensuel: number;
    prixAnnuel: number;
    devise: string;
    maxUsers: number;
    maxStockageGo: number;
    maxEnregistrements: number;
    modulesInclus: string[];
    fonctionnalites: Record<string, string>;
    joursEssai: number;
    essaiDisponible: boolean;
    ordre: number;
    actif: boolean;
    populaire: boolean;
}

export interface Abonnement {
    id: number;
    reference: string;
    cycle: CycleFacturation;
    statut: StatutAbonnement;
    dateDebutEssai?: string;
    dateFinEssai?: string;
    dateDebut?: string;
    dateFin?: string;
    prochaineDateFacturation?: string;
    prixPeriode: number;
    utilisateursMax: number;
    stockageMaxGo: number;
    maxEnregistrements: number;
    modulesInclus: string[];
    renouvellementAuto: boolean;
    plan: Plan;
    casaId: number;
}