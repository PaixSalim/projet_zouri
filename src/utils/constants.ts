

// Default Config
export const DEFAULT_CONFIG = {
    devise: 'XOF',
    langue: 'fr',
    fuseauHoraire: 'Africa/Ouagadougou',
    couleurPrincipale: '#1C3FAA',
    couleurSecondaire: '#172E7C',
    formatDate: 'dd/MM/yyyy',
    exerciceDebutMois: 1,
    separateurDecimal: ',',
    separateurMillier: ' ',
};

// Plans (pour l'UI)
export const PLANS: Record<string, PlanDetails> = {
    TRIAL: {
        label: 'Essai',
        description: '14 jours gratuits',
        utilisateursMax: 5,
        stockageMaxGo: 1,
        maxEnregistrements: 1000,
        couleur: 'bg-blue-100 text-blue-700',
        cycleDefault: 'MENSUEL',
    },
    STARTER: {
        label: 'Starter',
        description: 'Pour les petites structures',
        utilisateursMax: 3,
        stockageMaxGo: 5,
        maxEnregistrements: 5000,
        couleur: 'bg-gray-100 text-gray-700',
        cycleDefault: 'MENSUEL',
    },
    STANDARD: {
        label: 'Standard',
        description: 'Pour les entreprises en croissance',
        utilisateursMax: 10,
        stockageMaxGo: 20,
        maxEnregistrements: 50000,
        couleur: 'bg-indigo-100 text-indigo-700',
        cycleDefault: 'MENSUEL',
    },
    PREMIUM: {
        label: 'Premium',
        description: 'Pour les entreprises importantes',
        utilisateursMax: 50,
        stockageMaxGo: 100,
        maxEnregistrements: 500000,
        couleur: 'bg-purple-100 text-purple-700',
        cycleDefault: 'MENSUEL',
    },
    ENTREPRISE: {
        label: 'Entreprise',
        description: 'Capacité personnalisée',
        utilisateursMax: null,
        stockageMaxGo: null,
        maxEnregistrements: null,
        couleur: 'bg-green-100 text-green-700',
        cycleDefault: 'MENSUEL',
    },
};

// Statuts
export const CASA_STATUSES = {
    ACTIVE: { label: 'Actif', color: 'bg-green-100 text-green-700' },
    ESSAI: { label: 'En essai', color: 'bg-blue-100 text-blue-700' },
    SUSPENDU: { label: 'Suspendu', color: 'bg-yellow-100 text-yellow-700' },
    EXPIRE: { label: 'Expiré', color: 'bg-orange-100 text-orange-700' },
    RESILIE: { label: 'Résilié', color: 'bg-red-100 text-red-700' },
    INACTIF: { label: 'Inactif', color: 'bg-gray-100 text-gray-600' },
};

// Cycles de facturation
export const CYCLE_FACTURATION = {
    MENSUEL: 'Mensuel',
    TRIMESTRIEL: 'Trimestriel',
    SEMESTRIEL: 'Semestriel',
    ANNUEL: 'Annuel',
};

// Pays et villes (exemples pour l'Afrique de l'Ouest)
export const PAYS = [
    { code: 'BF', nom: 'Burkina Faso' },
    { code: 'CI', nom: "Côte d'Ivoire" },
    { code: 'SN', nom: 'Sénégal' },
    { code: 'ML', nom: 'Mali' },
    { code: 'GN', nom: 'Guinée' },
];

export type PlanDetails = {
    label: string;
    description: string;
    utilisateursMax: number | null;
    stockageMaxGo: number | null;
    maxEnregistrements: number | null;
    couleur: string;
    cycleDefault: string;
};