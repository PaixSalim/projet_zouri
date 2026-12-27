// Champs renvoyés par le backend (LigneInventaireDTO.java)
export interface LigneInventaireDTO {
  id: number;
  produitId?: number;
  produitCode?: string;
  produitLibelle?: string;
  locationId?: number | null;
  locationNom?: string | null;
  lotId?: number | null;
  lotNumero?: string | null;
  quantiteSysteme?: number;
  quantiteReelle?: number | null;
  ecart?: number | null;
}

export type StatutInventaireType = 'BROUILLON' | 'EN_COURS' | 'VALIDE' | 'ANNULE';

// Champs renvoyés par le backend (InventaireDTO.java, champs à plat)
export interface InventaireDTO {
  id: number;
  reference?: string;
  dateInventaire?: string;
  statut?: StatutInventaireType;
  statutLabel?: string;
  observations?: string;
  entrepotId?: number | null;
  entrepotNom?: string | null;
  lignes?: LigneInventaireDTO[];
  nombreLignes?: number;
}

// Forme attendue par le backend (LigneInventaireSaisieRequest.java)
export interface LigneInventaireSaisieRequest {
  produitId?: number;
  locationId?: number | null;
  lotId?: number | null;
  quantiteReelle: number;
}

// Forme attendue par le backend (InventaireCreateRequest.java)
export interface InventaireCreateRequest {
  entrepotId: number;
  locationId?: number;
  observations?: string;
  inclureStocksZero?: boolean;
}
