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

export type EtatFactureType = 'BROUILLON' | 'EMISE' | 'PAYEE' | 'ANNULEE';

export const ETAT_FACTURE_LABELS: Record<EtatFactureType, string> = {
  BROUILLON: 'Brouillon',
  EMISE: 'Émise',
  PAYEE: 'Payée',
  ANNULEE: 'Annulée',
};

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
  client?: ClientDTO | null;
  ligneVentes?: LigneVenteDTO[];
  casa?: CasaRef | null;
}

export interface VenteCreateRequest {
  client: { id: number };
  dateVente?: string;
  detailVente?: string;
  casa?: { id: number };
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
  vente?: VenteDTO | null;
  casa?: CasaRef | null;
}

export interface FactureCreateRequest {
  vente: { id: number };
  dateFacture?: string;
  montantTTC?: number;
}

export interface FactureUpdateRequest {
  dateFacture?: string;
  montantTTC?: number;
}

export interface LigneDevisDTO {
  id: number;
  quantite?: number;
  prixUnitaire?: number;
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

export interface DevisCreateRequest {
  clientDTO: { id: number };
  dateCreation?: string;
  dateExpiration?: string;
}

export interface DevisUpdateRequest {
  dateExpiration?: string;
}

export interface AvoirDTO {
  id: number;
  numeroAvoir?: string;
  dateAvoir?: string;
  montant?: number | null;
  vente?: VenteDTO | null;
  casaDTO?: CasaRef | null;
}

export interface AvoirCreateRequest {
  vente: { id: number };
  dateAvoir?: string;
  montant?: number;
}

export interface AvoirUpdateRequest {
  dateAvoir?: string;
  numeroAvoir?: string;
  montant?: number;
}