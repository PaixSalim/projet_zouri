// Aligné sur l'enum backend TypeOperation.java
export type TypeOperationType =
  | 'ENCAISSEMENT'
  | 'DECAISSEMENT'
  | 'VIREMENT_INTERNE'
  | 'FRAIS_BANCAIRE'
  | 'INTERET';

export const TYPE_OPERATION_LABELS: Record<TypeOperationType, string> = {
  ENCAISSEMENT: 'Encaissement (entrée)',
  DECAISSEMENT: 'Décaissement (sortie)',
  VIREMENT_INTERNE: 'Virement interne',
  FRAIS_BANCAIRE: 'Frais bancaire',
  INTERET: 'Intérêt',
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

// Aligné sur l'enum backend TypeTaxe.java
export type TypeTaxeType = 'TVA' | 'IS' | 'IBPS' | 'DROIT_DOUANE' | 'AUTRE';

export const TYPE_TAXE_OPTIONS: { label: string; value: TypeTaxeType }[] = [
  { label: 'TVA', value: 'TVA' },
  { label: 'Impôt sur les sociétés', value: 'IS' },
  { label: 'Impôt sur les bénéfices', value: 'IBPS' },
  { label: 'Droit de douane', value: 'DROIT_DOUANE' },
  { label: 'Autre taxe', value: 'AUTRE' },
];

export interface TaxeDTO {
  id: number;
  nomTaxe?: string;
  typeTaxe?: TypeTaxeType;
  typeTaxeLabel?: string;
  description?: string | null;
  taux?: number;
  casaDTO?: CasaRef | null;
}

export interface TaxeRequest {
  nomTaxe?: string;
  typeTaxe?: TypeTaxeType;
  description?: string;
  taux?: number;
}

export type TypeRemiseType = 'POURCENTAGE' | 'MONTANT_FIXE';

// Champs renvoyés par le backend (RemiseDTO.java)
export interface RemiseDTO {
  id: number;
  nomRemise?: string;
  description?: string;
  typeRemise?: TypeRemiseType;
  typeRemiseLabel?: string;
  valeur?: number;
  plafondMontant?: number | null;
  dateDebut?: string;
  dateFin?: string | null;
  actif?: boolean;
  active?: boolean;
  produitIds?: number[];
  nombreProduits?: number;
}

// Forme attendue par le backend (RemiseCreateRequest.java)
export interface RemiseRequest {
  nomRemise: string;
  description?: string;
  typeRemise: TypeRemiseType;
  valeur: number;
  plafondMontant?: number;
  dateDebut: string;
  dateFin?: string;
  produitIds?: number[];
}

export interface PaiementDTO {
  id: number;
  reference?: string;
  datePaiement?: string;
  montant?: number | null;
  modePaiement?: ModePaiementType;
  statut?: 'EN_ATTENTE' | 'VALIDE' | 'REJETE' | 'REMBOURSE';
  statutLabel?: string;
  // Champs à plat renvoyés par le backend
  factureId?: number | null;
  numFacture?: string | null;
  nomClient?: string | null;
  vente?: VenteRefDTO | null;
  casa?: CasaRef | null;
}

export interface PaiementRequest {
  datePaiement?: string;
  montant?: number;
  modePaiement?: ModePaiementType;
}

// Forme attendue par le backend (PaiementCreateRequest.java) : un paiement
// règle une FACTURE émise, pas une vente.
export interface PaiementCreateRequest {
  factureId: number;
  montant: number;
  modePaiement?: ModePaiementType;
  referenceBancaire?: string;
  notes?: string;
}

// Champs renvoyés par le backend (PaiementFournisseurDTO.java, champs à plat)
export interface PaiementFournisseurDTO {
  id: number;
  reference?: string;
  datePaiement?: string;
  montant?: number | null;
  modePaiement?: ModePaiementType;
  statut?: 'EN_ATTENTE' | 'VALIDE' | 'REJETE' | 'ANNULE';
  statutLabel?: string;
  referenceBancaire?: string;
  notes?: string;
  factureFournisseurId?: number;
  numFactureFournisseur?: string;
  nomFournisseur?: string;
  montantRestantFacture?: number | null;
}

// Forme attendue par le backend (PaiementFournisseurCreateRequest.java), création et modification
export interface PaiementFournisseurCreateRequest {
  factureFournisseurId: number;
  montant: number;
  modePaiement: ModePaiementType;
  referenceBancaire?: string;
  notes?: string;
}

export type PaiementFournisseurRequest = PaiementFournisseurCreateRequest;

// Champs renvoyés par le backend (JournalTresorerieDTO.java)
export interface JournalTresorerieDTO {
  id: number;
  reference?: string;
  dateOperation?: string;
  montant?: number | null;
  typeOperation?: TypeOperationType;
  typeOperationLabel?: string;
  modePaiement?: ModePaiementType;
  libelle?: string;
  notes?: string;
  documentSource?: string;
  /** « MANUEL » pour une saisie à la main ; sinon écriture générée par un paiement. */
  typeDocument?: string;
}

// Forme attendue par le backend (JournalTresorerieRequest.java)
export interface JournalTresorerieRequest {
  montant: number;
  typeOperation: TypeOperationType;
  modePaiement?: ModePaiementType;
  dateOperation?: string;
  libelle?: string;
  notes?: string;
}