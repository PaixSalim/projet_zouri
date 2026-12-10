import type { CategorieDTO } from './categorie';

export interface TaxeRefDTO {
  id: number;
  nomTaxe?: string;
  taux?: number;
}

export interface ProduitDTO {
  id: number;
  codeProduit: string;
  libelle: string;
  prixHt: number;
  prixTtc: number;
  tauxTva: number;
  prixAchat?: number | null;
  photo?: number | null;
  categorieDTO: CategorieDTO | null;
  // Champs à plat renvoyés par le backend
  categorieId?: number | null;
  categorieDesignation?: string | null;
  ligneVentes?: unknown[];
  ligneCommandeFournisseurDTOS?: unknown[];
  mvstocks?: unknown[];
  taxeDTO: TaxeRefDTO | null;
  casaDTO?: { id: number; codeCasa?: string } | null;
}

export interface ProduitCreateRequest {
  codeProduit?: string;
  libelle: string;
  prixHt: number;
  prixTtc?: number;
  tauxTva: number;
  prixAchat?: number | null;
  // Le backend (ProduitDTO) attend des identifiants à plat.
  categorieId: number;
  taxeId?: number | null;
  uniteMesureId?: number | null;
}

export interface ProduitUpdateRequest {
  codeProduit?: string;
  libelle?: string;
  prixHt?: number;
  prixTtc?: number;
  tauxTva?: number;
}

export interface ProduitFormData {
  id?: number;
  codeProduit?: string;
  libelle?: string;
  prixHt?: number;
  tauxTva?: number;
  categorieId?: number;
  taxeId?: number;
}