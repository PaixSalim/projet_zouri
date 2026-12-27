export type StatutVenteType = 'EN_COURS' | 'PAYEE' | 'ANNULEE';

export const STATUT_VENTE_LABELS: Record<StatutVenteType, string> = {
  EN_COURS: 'En cours',
  PAYEE: 'Payée',
  ANNULEE: 'Annulée',
};

export const STATUT_VENTE_OPTIONS: { value: StatutVenteType; label: string }[] =
  (Object.entries(STATUT_VENTE_LABELS) as [StatutVenteType, string][]).map(
    ([value, label]) => ({ value, label })
  );

export type StatutClientType = 'ACTIF' | 'INACTIF' | 'SUSPENDU';

export const STATUT_CLIENT_LABELS: Record<StatutClientType, string> = {
  ACTIF: 'Actif',
  INACTIF: 'Inactif',
  SUSPENDU: 'Suspendu',
};

export const STATUT_CLIENT_OPTIONS: { value: StatutClientType; label: string }[] =
  (Object.entries(STATUT_CLIENT_LABELS) as [StatutClientType, string][]).map(
    ([value, label]) => ({ value, label })
  );

export type EtatFactureType =
  | 'BROUILLON'
  | 'EMISE'
  | 'PARTIELLEMENT_PAYEE'
  | 'PAYEE'
  | 'EN_RETARD'
  | 'ANNULEE';

export const ETAT_FACTURE_LABELS: Record<EtatFactureType, string> = {
  BROUILLON: 'Brouillon',
  EMISE: 'Émise',
  PARTIELLEMENT_PAYEE: 'Partiellement payée',
  PAYEE: 'Payée',
  EN_RETARD: 'En retard',
  ANNULEE: 'Annulée',
};

/** États qu'on peut choisir à la main (les autres sont calculés par le backend). */
export const ETAT_FACTURE_MANUELS: EtatFactureType[] = ['EMISE', 'PAYEE', 'ANNULEE'];

export const ETAT_FACTURE_OPTIONS: { value: EtatFactureType; label: string }[] =
  (Object.entries(ETAT_FACTURE_LABELS) as [EtatFactureType, string][]).map(
    ([value, label]) => ({ value, label })
  );

export type StatutDevisType =
  | 'BROUILLON'
  | 'ENVOYE'
  | 'ACCEPTE'
  | 'REFUSE'
  | 'CONVERTI'
  | 'EXPIRE';

export const STATUT_DEVIS_LABELS: Record<StatutDevisType, string> = {
  BROUILLON: 'Brouillon',
  ENVOYE: 'Envoyé',
  ACCEPTE: 'Accepté',
  REFUSE: 'Refusé',
  CONVERTI: 'Converti',
  EXPIRE: 'Expiré',
};

export interface CasaRef {
  id: number;
  codeCasa?: string;
}

export interface ProduitRefDTO {
  id: number;
  codeProduit?: string;
  libelle?: string;
}

export interface ClientDTO {
  id: number;
  nomClient?: string;
  emailClient?: string;
  phoneClient?: string;
  adresseClient?: string;
  photoClient?: number | null;
  statut?: StatutClientType;
  venteDTOS?: VenteDTO[];
  casaDTO?: CasaRef | null;
}

export interface ClientRequest {
  nomClient?: string;
  emailClient?: string;
  phoneClient?: string;
  adresseClient?: string;
  statut?: StatutClientType;
  casaDTO?: { id: number };
}

export interface LigneVenteDTO {
  id: number;
  quantite?: number;
  prixUnitVente?: number;
  total?: number;
  produit?: ProduitRefDTO | null;
  vente?: VenteDTO | null;
}

export interface VenteDTO {
  id: number;
  codeVente?: string;
  dateVente?: string;
  detailVente?: string;
  montantTotal?: number | null;
  statutVente?: StatutVenteType;
  clientId?: number | null;
  nomClient?: string | null;
  client?: ClientDTO | null;
  ligneVentes?: LigneVenteDTO[];
  casa?: CasaRef | null;
}

// Forme attendue par le backend (VenteCreateRequest.java).
export interface LigneVenteCreateRequest {
  produitId: number;
  quantite: number;
  prixUnitVente?: number;
  tauxTva?: number;
  remise?: number;
}

export interface VenteCreateRequest {
  clientId: number;
  detailVente?: string;
  lignes: LigneVenteCreateRequest[];
}

export interface VenteUpdateRequest {
  dateVente?: string;
  detailVente?: string;
}

export interface FactureDTO {
  id: number;
  numFacture?: string;
  dateFacture?: string;
  montantTTC?: number | null;
  etat?: EtatFactureType;
  casaId?: number | null;
  vente?: VenteDTO | null;
  casa?: CasaRef | null;
}

/** Corps attendu par POST /factures (FactureCreateRequest backend). */
export interface FactureCreateRequest {
  venteId: number;
  dateEcheance?: string;
  notes?: string;
  /** Si absent, le backend reprend les montants de la vente. */
  montantTTC?: number;
}

/** Corps attendu par PATCH /factures/{id} (facture en brouillon uniquement). */
export interface FactureUpdateRequest {
  dateEcheance?: string;
  notes?: string;
  montantTTC?: number;
}

export interface LigneDevisDTO {
  id: number;
  quantite?: number;
  prixUnitaire?: number;
  remise?: number | null;
  tauxTva?: number | null;
  description?: string | null;
  total?: number;
  produit?: ProduitRefDTO | null;
  devis?: DevisDTO | null;
}

export interface DevisDTO {
  id: number;
  numeroDevis?: string;
  dateCreation?: string;
  dateExpiration?: string;
  montantTotal?: number | null;
  statut?: StatutDevisType;
  clientDTO?: ClientDTO | null;
  ligneDevisDTOS?: LigneDevisDTO[];
  casaDTO?: CasaRef | null;
}

// Le backend exige le client et au moins une ligne (création et modification).
export interface DevisCreateRequest {
  clientId: number;
  dateExpiration?: string;
  lignes: {
    produitId: number;
    quantite: number;
    prixUnitaire: number;
    tauxTva?: number;
    remise?: number;
    description?: string;
  }[];
}

export type DevisUpdateRequest = DevisCreateRequest;

// Aligné sur l'enum backend MotifAvoir.java
export type MotifAvoirType =
  | 'RETOUR_PRODUIT'
  | 'PRODUIT_DEFECTUEUX'
  | 'ERREUR_FACTURATION'
  | 'REMISE_COMMERCIALE'
  | 'AUTRE';

export const MOTIF_AVOIR_LABELS: Record<MotifAvoirType, string> = {
  RETOUR_PRODUIT: 'Retour produit',
  PRODUIT_DEFECTUEUX: 'Produit défectueux',
  ERREUR_FACTURATION: 'Erreur de facturation',
  REMISE_COMMERCIALE: 'Remise commerciale',
  AUTRE: 'Autre',
};

// Champs renvoyés par le backend (AvoirDTO.java)
export interface AvoirDTO {
  id: number;
  numeroAvoir?: string;
  dateAvoir?: string;
  montant?: number | null;
  statut?: 'BROUILLON' | 'EMIS' | 'REMBOURSE' | 'ANNULE';
  statutLabel?: string;
  motif?: MotifAvoirType;
  motifLabel?: string;
  motifDetail?: string;
  notes?: string;
  factureId?: number;
  numFacture?: string;
  nomClient?: string;
}

// Forme attendue par le backend (AvoirCreateRequest.java), création et modification
export interface AvoirCreateRequest {
  factureId: number;
  motif: MotifAvoirType;
  motifDetail?: string;
  montant: number;
  notes?: string;
}

export type AvoirUpdateRequest = AvoirCreateRequest;