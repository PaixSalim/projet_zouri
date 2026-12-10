export type TypePlanType = 'TRIAL' | 'STARTER' | 'STANDARD' | 'PREMIUM' | 'ENTREPRISE';

export const TYPE_PLAN_LABELS: Record<TypePlanType, string> = {
  TRIAL: 'Essai gratuit',
  STARTER: 'Starter',
  STANDARD: 'Standard',
  PREMIUM: 'Premium',
  ENTREPRISE: 'Entreprise',
};

export const TYPE_PLAN_OPTIONS: { value: TypePlanType; label: string }[] =
  (Object.entries(TYPE_PLAN_LABELS) as [TypePlanType, string][]).map(
    ([value, label]) => ({ value, label })
  );

export type CycleFacturationType =
  | 'MENSUEL'
  | 'TRIMESTRIEL'
  | 'SEMESTRIEL'
  | 'ANNUEL';

export const CYCLE_LABELS: Record<CycleFacturationType, string> = {
  MENSUEL: 'Mensuel',
  TRIMESTRIEL: 'Trimestriel',
  SEMESTRIEL: 'Semestriel',
  ANNUEL: 'Annuel',
};

export const CYCLE_OPTIONS: { value: CycleFacturationType; label: string }[] =
  (Object.entries(CYCLE_LABELS) as [CycleFacturationType, string][]).map(
    ([value, label]) => ({ value, label })
  );

export type StatutAbonnementType =
  | 'ESSAI'
  | 'ACTIF'
  | 'EN_RETARD'
  | 'SUSPENDU'
  | 'ANNULE'
  | 'EXPIRE';

export const STATUT_ABONNEMENT_LABELS: Record<StatutAbonnementType, string> = {
  ESSAI: "Période d'essai",
  ACTIF: 'Actif',
  EN_RETARD: 'Paiement en retard',
  SUSPENDU: 'Suspendu',
  ANNULE: 'Annulé',
  EXPIRE: 'Expiré',
};

export type StatutFactureType =
  | 'BROUILLON'
  | 'EMISE'
  | 'PAYEE'
  | 'PARTIELLEMENT_PAYEE'
  | 'EN_RETARD'
  | 'ANNULEE';

export const STATUT_FACTURE_LABELS: Record<StatutFactureType, string> = {
  BROUILLON: 'Brouillon',
  EMISE: 'Émise',
  PAYEE: 'Payée',
  PARTIELLEMENT_PAYEE: 'Partiellement payée',
  EN_RETARD: 'En retard',
  ANNULEE: 'Annulée',
};

export type StatutPaiementType =
  | 'EN_ATTENTE'
  | 'CONFIRME'
  | 'ECHOUE'
  | 'REMBOURSE';

export const STATUT_PAIEMENT_LABELS: Record<StatutPaiementType, string> = {
  EN_ATTENTE: 'En attente',
  CONFIRME: 'Confirmé',
  ECHOUE: 'Échoué',
  REMBOURSE: 'Remboursé',
};

export type ModePaiementType =
  | 'VIREMENT'
  | 'MOBILE_MONEY'
  | 'CARTE_BANCAIRE'
  | 'ESPECES'
  | 'CHEQUE'
  | 'STRIPE'
  | 'PAYPAL';

export const MODE_PAIEMENT_LABELS: Record<ModePaiementType, string> = {
  VIREMENT: 'Virement bancaire',
  MOBILE_MONEY: 'Mobile Money',
  CARTE_BANCAIRE: 'Carte bancaire',
  ESPECES: 'Espèces',
  CHEQUE: 'Chèque',
  STRIPE: 'Stripe',
  PAYPAL: 'PayPal',
};

export const MODE_PAIEMENT_OPTIONS: { value: ModePaiementType; label: string }[] =
  (Object.entries(MODE_PAIEMENT_LABELS) as [ModePaiementType, string][]).map(
    ([value, label]) => ({ value, label })
  );

export const MODULES_ABONNEMENT: { value: string; label: string }[] = [
  { value: 'contacts', label: 'Contacts' },
  { value: 'ventes', label: 'Ventes' },
  { value: 'achats', label: 'Achats' },
  { value: 'stock', label: 'Stock' },
  { value: 'crm', label: 'CRM' },
  { value: 'comptabilite', label: 'Comptabilité' },
  { value: 'rh', label: 'RH' },
  { value: 'projets', label: 'Projets' },
  { value: 'fabrication', label: 'Fabrication' },
  { value: 'pos', label: 'Point de Vente' },
  { value: 'ecommerce', label: 'E-commerce' },
  { value: 'helpdesk', label: 'Support' },
  { value: 'maintenance', label: 'Maintenance' },
  { value: 'qualite', label: 'Qualité' },
  { value: 'marketing', label: 'Marketing' },
];

export interface CasaRef {
  id: number;
  codeCasa?: string;
  intituleCasa?: string;
}

export interface PlanDTO {
  id: number;
  typePlan?: TypePlanType;
  nom?: string;
  description?: string;
  prixMensuel?: number | null;
  prixAnnuel?: number | null;
  prixTrimestriel?: number | null;
  prixSemestriel?: number | null;
  devise?: string;
  maxUtilisateurs?: number;
  maxStockageGo?: number | null;
  maxEnregistrements?: number;
  modulesInclus?: string[];
  fonctionnalites?: Record<string, string>;
  joursEssai?: number;
  essaiDisponible?: boolean;
  ordre?: number;
  actif?: boolean;
  populaire?: boolean;
  remiseAnnuelle?: number | null;
}

export interface PlanCreateRequest {
  typePlan: TypePlanType;
  nom: string;
  description?: string;
  prixMensuel?: number;
  prixAnnuel?: number;
  maxUtilisateurs?: number;
  maxStockageGo?: number;
  maxEnregistrements?: number;
  modulesInclus?: string[];
  fonctionnalites?: Record<string, string>;
  joursEssai?: number;
  essaiDisponible?: boolean;
  ordre?: number;
  populaire?: boolean;
}

export interface PlanUpdateRequest {
  nom?: string;
  description?: string;
  prixMensuel?: number;
  prixAnnuel?: number;
  devise?: string;
  maxUtilisateurs?: number;
  maxStockageGo?: number;
  maxEnregistrements?: number;
  modulesInclus?: string[];
  fonctionnalites?: Record<string, string>;
  joursEssai?: number;
  essaiDisponible?: boolean;
  ordre?: number;
  populaire?: boolean;
}

export interface AbonnementSummaryDTO {
  id: number;
  reference?: string;
  casaCode?: string;
  casaIntitule?: string;
  planNom?: string;
  statut?: StatutAbonnementType;
  cycle?: CycleFacturationType;
  prixPeriode?: number | null;
  prochaineDateFacturation?: string;
  joursRestants?: number;
  operationnel?: boolean;
}

export interface SouscriptionRequest {
  casaId: number;
  planId: number;
  cycle: CycleFacturationType;
  demarrerEssai?: boolean;
  modePaiement?: ModePaiementType;
  referenceExterne?: string;
}

export interface ChangePlanRequest {
  nouveauPlanId: number;
  nouveauCycle?: CycleFacturationType;
  appliquerImmediatement?: boolean;
}

export interface LigneFactureAbonnementDTO {
  id?: number;
  description?: string;
  quantite?: number;
  prixUnitaire?: number | null;
  sequence?: number;
}

export interface PaiementAbonnementDTO {
  id: number;
  reference?: string;
  montant?: number | null;
  devise?: string;
  modePaiement?: ModePaiementType;
  statut?: StatutPaiementType;
  datePaiement?: string;
  referenceExterne?: string;
  passerelle?: string;
  notes?: string;
  facture?: number | FactureAbonnementDTO | null;
  casa?: CasaRef | null;
}

export interface PaiementAbonnementRequest {
  factureId: number;
  montant: number;
  modePaiement: ModePaiementType;
  datePaiement?: string;
  referenceExterne?: string;
  notes?: string;
}

export interface FactureAbonnementDTO {
  id: number;
  numero?: string;
  statut?: StatutFactureType;
  montantHT?: number | null;
  montantTVA?: number | null;
  montantTTC?: number | null;
  montantPaye?: number | null;
  montantRestant?: number | null;
  devise?: string;
  dateEmission?: string;
  dateEcheance?: string;
  datePaiement?: string;
  periodeDebut?: string;
  periodeFin?: string;
  enRetard?: boolean;
  lignes?: LigneFactureAbonnementDTO[];
  paiements?: PaiementAbonnementDTO[];
  abonnemen?: {
    id: number;
    reference?: string;
  } | null;
  casa?: CasaRef | null;
}

export interface AbonnementDTO {
  id: number;
  reference?: string;
  cycle?: CycleFacturationType;
  statut?: StatutAbonnementType;
  statutLabel?: string;
  prixPeriode?: number | null;
  devise?: string;
  dateDebut?: string;
  dateFin?: string;
  dateFinEssai?: string;
  prochaineDateFacturation?: string;
  dateAnnulation?: string;
  utilisateursMax?: number;
  stockageMaxGo?: number | null;
  maxEnregistrements?: number;
  modulesInclus?: string[];
  operationnel?: boolean;
  essaiExpire?: boolean;
  joursRestants?: number;
  renouvellementAuto?: boolean;
  tentativesRelance?: number;
  maxTentativesRelance?: number;
  totalFacture?: number | null;
  totalPaye?: number | null;
  soldeRestant?: number | null;
  nombreFactures?: number;
  factures?: FactureAbonnementDTO[];
  historiques?: {
    id: number;
    dateChangement?: string;
    typeChangement?: string;
    ancienPlan?: string;
    nouveauPlan?: string;
    ancienStatut?: string;
    nouveauStatut?: string;
    ancienPrix?: number | null;
    nouveauPrix?: number | null;
    commentaire?: string;
  }[];
  plan?: PlanDTO | null;
  casa?: CasaRef | null;
}