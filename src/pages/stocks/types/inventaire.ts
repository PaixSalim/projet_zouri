export interface LigneInventaireDTO {
  id: number;
  quantiteSysteme: number;
  quantiteReelle: number;
  ecart: number;
  produit: { id: number; libelle?: string } | null;
}

export interface InventaireDTO {
  id: number;
  dateInventaire: string;
  lignes: LigneInventaireDTO[];
  entrepotDTO: { id: number; nomEntrepot?: string; localisation?: string } | null;
}

export interface InventaireCreateRequest {
  dateInventaire: string;
  entrepotDTO: { id: number };
  lignes: never[];
}