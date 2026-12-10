// Aligné sur l'enum backend EtatCommande.java.
export type EtatCommandeType =
  | 'BROUILLON'
  | 'CONFIRME'
  | 'ENVOYE'
  | 'PARTIELLEMENT_RECU'
  | 'RECU'
  | 'FACTURE'
  | 'ANNULE';

export const ETAT_COMMANDE_LABELS: Record<EtatCommandeType, string> = {
  BROUILLON: 'Brouillon',
  CONFIRME: 'Confirmée',
  ENVOYE: 'Envoyée',
  PARTIELLEMENT_RECU: 'Partiellement reçue',
  RECU: 'Reçue',
  FACTURE: 'Facturée',
  ANNULE: 'Annulée',
};

// États qu'on peut choisir à la main : le backend n'offre que « confirmer »
// et « annuler » ; les autres découlent des réceptions et factures.
export const ETAT_COMMANDE_MANUELS: EtatCommandeType[] = ['CONFIRME', 'ANNULE'];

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
  produitId?: number;
  produitLibelle?: string;
  tauxTva?: number;
  quantiteFournie?: number;
  quantiteRecue?: number;
  prixUniFrn?: number;
  produit?: ProduitRefDTO | null;
  commandeFournisseur?: CommandeFournisseurDTO | null;
  casa?: CasaRef | null;
}

export interface CommandeFournisseurDTO {
  id: number;
  // Champs à plat renvoyés par le backend (CommandeFournisseurDTO.java)
  fournisseurId?: number | null;
  nomFournisseur?: string | null;
  nombreLignes?: number;
  lignes?: {
    id: number;
    produitId?: number;
    libelleProduit?: string;
    quantiteFournie?: number;
    quantiteRecue?: number;
    prixUniFrn?: number;
  }[];
  numCommande?: string;
  dateCommandeFournisseur?: string;
  montantTotalCommande?: number | null;
  etatCom?: EtatCommandeType;
  detailsCommande?: string;
  fournisseur?: FournisseurDTO | null;
  ligneCommandes?: LigneCommandeFournisseurDTO[];
  casa?: CasaRef | null;
}

// Forme attendue par le backend (CommandeFournisseurCreateRequest.java).
export interface CommandeFournisseurCreateRequest {
  fournisseurId: number;
  detailsCommande?: string;
  lignes: {
    produitId: number;
    quantiteFournie: number;
    prixUniFrn: number;
    tauxTva?: number;
  }[];
}

// Modification d'une commande en brouillon : même forme que la création.
export type CommandeFournisseurUpdateRequest = CommandeFournisseurCreateRequest;

export interface FactureFournisseurDTO {
  id: number;
  // Champs à plat renvoyés par le backend (FactureFournisseurDTO.java)
  statut?: 'BROUILLON' | 'RECUE' | 'APPROUVEE' | 'PAYEE' | 'PARTIELLEMENT_PAYEE' | 'EN_RETARD' | 'ANNULEE';
  statutLabel?: string;
  montantPaye?: number | null;
  montantRestant?: number | null;
  commandeId?: number | null;
  numCommande?: string | null;
  nomFournisseur?: string | null;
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
  // Le backend attend l'identifiant à plat (FactureFournisseurCreateRequest.java).
  commandeId?: number;
}

export interface LigneReceptionDTO {
  id: number;
  ligneCommandeId?: number;
  produitId?: number;
  produitLibelle?: string;
  quantiteRecu?: number;
  produit?: ProduitRefDTO | null;
  locationStock?: LocationRefDTO | null;
  reception?: ReceptionDTO | null;
  casaDTO?: CasaRef | null;
}

export interface ReceptionDTO {
  id: number;
  // Champs à plat renvoyés par le backend (ReceptionDTO.java)
  reference?: string;
  statut?: 'BROUILLON' | 'VALIDEE' | 'ANNULEE';
  statutLabel?: string;
  commandeId?: number;
  numCommande?: string;
  nomFournisseur?: string;
  nombreLignes?: number;
  totalRecu?: number;
  dateReception?: string;
  commande?: CommandeFournisseurDTO | null;
  lignes?: LigneReceptionDTO[];
  casa?: CasaRef | null;
}

// Forme attendue par le backend (ReceptionCreateRequest.java).
export interface ReceptionCreateRequest {
  commandeId: number;
  observations?: string;
  lignes: { ligneCommandeId: number; produitId?: number; quantiteRecu: number }[];
}

// Modification d'une réception en brouillon : même forme que la création.
export type ReceptionUpdateRequest = ReceptionCreateRequest;

// Aligné sur les enums backend MotifRetour.java / StatutRetour.java
export type MotifRetourType =
  | 'PRODUIT_DEFECTUEUX'
  | 'MAUVAISE_LIVRAISON'
  | 'PRODUIT_EXPIRE'
  | 'QUANTITE_INCORRECTE'
  | 'QUALITE_NON_CONFORME'
  | 'AUTRE';

export const MOTIF_RETOUR_LABELS: Record<MotifRetourType, string> = {
  PRODUIT_DEFECTUEUX: 'Produit défectueux',
  MAUVAISE_LIVRAISON: 'Mauvaise livraison',
  PRODUIT_EXPIRE: 'Produit expiré',
  QUANTITE_INCORRECTE: 'Quantité incorrecte',
  QUALITE_NON_CONFORME: 'Qualité non conforme',
  AUTRE: 'Autre',
};

export type StatutRetourType = 'BROUILLON' | 'CONFIRME' | 'EXPEDIE' | 'ACCEPTE' | 'REMBOURSE' | 'REJETE';

// Champs renvoyés par le backend (RetourFournisseurDTO.java, champs à plat)
export interface RetourFournisseurDTO {
  id: number;
  reference?: string;
  dateRetour?: string;
  statut?: StatutRetourType;
  statutLabel?: string;
  motif?: MotifRetourType;
  motifDetail?: string;
  quantite?: number;
  prixUnitaire?: number | null;
  montantTotal?: number | null;
  fournisseurId?: number;
  nomFournisseur?: string;
  produitId?: number;
  produitLibelle?: string;
  numCommandeOrigine?: string | null;
}

// Forme attendue par le backend (RetourFournisseurCreateRequest.java), création et modification
export interface RetourFournisseurCreateRequest {
  fournisseurId: number;
  produitId: number;
  quantite: number;
  motif?: MotifRetourType;
  motifDetail?: string;
  prixUnitaire?: number;
}

export type RetourFournisseurUpdateRequest = RetourFournisseurCreateRequest;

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