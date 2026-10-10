export type TypeOperationType = 'ENTREE' | 'SORTIE';

export const TYPE_OPERATION_LABELS: Record<TypeOperationType, string> = {
  ENTREE: 'Entrée',
  SORTIE: 'Sortie',
};

export const TYPE_OPERATION_OPTIONS: { value: TypeOperationType; label: string }[] =
  (Object.entries(TYPE_OPERATION_LABELS) as [TypeOperationType, string][]).map(
    ([value, label]) => ({ value, label })
  );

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

export interface CasaRef {
  id: number;
  codeCasa?: string;
}

export interface ProduitRefDTO {
  id: number;
  codeProduit?: string;
  libelle?: string;
}

export interface VenteRefDTO {
  id: number;
  codeVente?: string;
}

export interface FactureFournisseurRefDTO {
  id: number;
  numFacture?: string;
}

export interface TaxeDTO {
  id: number;
  nomTaxe?: string;
  taux?: number;
  casaDTO?: CasaRef | null;
}

export interface TaxeRequest {
  nomTaxe?: string;
  taux?: number;
}

export interface RemiseDTO {
  id: number;
  nomRemise?: string;
  pourcentage?: number;
  dateDebut?: string;
  dateFin?: string;
  produits?: ProduitRefDTO[];
  casa?: CasaRef | null;
}

export interface RemiseRequest {
  nomRemise?: string;
  pourcentage?: number;
  dateDebut?: string;
  dateFin?: string;
  produits?: { id: number }[];
}

export interface PaiementDTO {
  id: number;
  datePaiement?: string;
  montant?: number | null;
  modePaiement?: ModePaiementType;
  vente?: VenteRefDTO | null;
  casa?: CasaRef | null;
}

export interface PaiementRequest {
  datePaiement?: string;
  montant?: number;
  modePaiement?: ModePaiementType;
}

export interface PaiementCreateRequest {
  vente?: { id: number };
  datePaiement?: string;
  montant?: number;
  modePaiement?: ModePaiementType;
}

export interface PaiementFournisseurDTO {
  id: number;
  datePaiement?: string;
  montant?: number | null;
  modePaiement?: ModePaiementType;
  factureFournisseur?: FactureFournisseurRefDTO | null;
  casa?: CasaRef | null;
}

export interface PaiementFournisseurRequest {
  datePaiement?: string;
  montant?: number;
  modePaiement?: ModePaiementType;
}

export interface PaiementFournisseurCreateRequest {
  factureFournisseur?: { id: number };
  datePaiement?: string;
  montant?: number;
  modePaiement?: ModePaiementType;
}

export interface JournalTresorerieDTO {
  id: number;
  dateOperation?: string;
  montant?: number | null;
  type?: TypeOperationType;
  reference?: string;
  casa?: CasaRef | null;
}

export interface JournalTresorerieRequest {
  dateOperation?: string;
  montant?: number;
  type?: TypeOperationType;
  reference?: string;
}