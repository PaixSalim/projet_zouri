export type EtatCommandeType =
  | 'BROUILLON'
  | 'ENVOYEE'
  | 'RECEPTION_PARTIELLE'
  | 'RECEPTIONNEE'
  | 'ANNULEE'
  | 'CLOTUREE';

export const ETAT_COMMANDE_LABELS: Record<EtatCommandeType, string> = {
  BROUILLON: 'Brouillon',
  ENVOYEE: 'Envoyée',
  RECEPTION_PARTIELLE: 'Réception partielle',
  RECEPTIONNEE: 'Réceptionnée',
  ANNULEE: 'Annulée',
  CLOTUREE: 'Clôturée',
};

export const ETAT_COMMANDE_OPTIONS: { value: EtatCommandeType; label: string }[] =
  (Object.entries(ETAT_COMMANDE_LABELS) as [EtatCommandeType, string][]).map(
    ([value, label]) => ({ value, label })
  );

export interface CasaRef {
  id: number;
  codeCasa?: string;
}

export interface FournisseurDTO {
  id: number;
  nomFournisseur?: string;
  phoneFournisseur?: string;
  adresseFournisseur?: string;
  emailFournisseur?: string;
  photoFournisseur?: number | null;
  commandeFournisseurs?: CommandeFournisseurDTO[];
  casaDTO?: CasaRef | null;
}

export interface FournisseurRequest {
  nomFournisseur?: string;
  phoneFournisseur?: string;
  adresseFournisseur?: string;
  emailFournisseur?: string;
}

export interface LigneCommandeFournisseurDTO {
  id: number;
  quantiteFournie?: number;
  quantiteRecue?: number;
  prixUniFrn?: number;
  produit?: ProduitRefDTO | null;
  commandeFournisseur?: CommandeFournisseurDTO | null;
  casa?: CasaRef | null;
}

export interface CommandeFournisseurDTO {
  id: number;
  numCommande?: string;
  dateCommandeFournisseur?: string;
  montantTotalCommande?: number | null;
  etatCom?: EtatCommandeType;
  detailsCommande?: string;
  fournisseur?: FournisseurDTO | null;
  ligneCommandes?: LigneCommandeFournisseurDTO[];
  casa?: CasaRef | null;
}

export interface CommandeFournisseurCreateRequest {
  fournisseur: { id: number };
  dateCommandeFournisseur?: string;
  detailsCommande?: string;
}

export interface CommandeFournisseurUpdateRequest {
  dateCommandeFournisseur?: string;
  detailsCommande?: string;
}

export interface FactureFournisseurDTO {
  id: number;
  numeroFacture?: string;
  dateFacture?: string;
  montantTTC?: number | null;
  commandeFournisseurDTO?: CommandeFournisseurDTO | null;
  casaDTO?: CasaRef | null;
}

export interface FactureFournisseurRequest {
  numeroFacture?: string;
  dateFacture?: string;
  montantTTC?: number;
  commandeFournisseurDTO?: { id: number };
}

export interface LigneReceptionDTO {
  id: number;
  quantiteRecu?: number;
  produit?: ProduitRefDTO | null;
  locationStock?: LocationRefDTO | null;
  reception?: ReceptionDTO | null;
  casaDTO?: CasaRef | null;
}

export interface ReceptionDTO {
  id: number;
  dateReception?: string;
  commande?: CommandeFournisseurDTO | null;
  lignes?: LigneReceptionDTO[];
  casa?: CasaRef | null;
}

export interface ReceptionCreateRequest {
  commande: { id: number };
  dateReception?: string;
  lignes?: [];
}

export interface ReceptionUpdateRequest {
  dateReception?: string;
  lignes?: [];
}

export interface RetourFournisseurDTO {
  id: number;
  dateRetour?: string;
  quantite?: number;
  fournisseur?: FournisseurDTO | null;
  produit?: ProduitRefDTO | null;
  casa?: CasaRef | null;
}

export interface RetourFournisseurCreateRequest {
  dateRetour?: string;
  quantite?: number;
  fournisseur: { id: number };
  produit: { id: number };
  casa: { id: number };
}

export interface RetourFournisseurUpdateRequest {
  dateRetour?: string;
  quantite?: number;
}

export interface ProduitRefDTO {
  id: number;
  codeProduit?: string;
  libelle?: string;
}

export interface LocationRefDTO {
  id: number;
  nom?: string;
  code?: string;
}