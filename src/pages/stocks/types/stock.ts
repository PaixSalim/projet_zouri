import type { ProduitDTO } from './produit';

export type TypeMvstock =
  | 'RECEPTION'
  | 'VENTE'
  | 'TRANSFERT'
  | 'RETOUR_CLIENT'
  | 'RETOUR_FOURNISSEUR'
  | 'INVENTAIRE_PLUS'
  | 'INVENTAIRE_MOINS'
  | 'CONSOMMATION'
  | 'PRODUCTION'
  | 'SORTIE_GLOBALE';

export const TYPE_MVSTOCK_LABELS: Record<TypeMvstock, string> = {
  RECEPTION: 'Réception fournisseur',
  VENTE: 'Vente client',
  TRANSFERT: 'Transfert interne',
  RETOUR_CLIENT: 'Retour client',
  RETOUR_FOURNISSEUR: 'Retour fournisseur',
  INVENTAIRE_PLUS: 'Ajustement positif',
  INVENTAIRE_MOINS: 'Ajustement négatif',
  CONSOMMATION: 'Consommation interne',
  PRODUCTION: 'Production',
  SORTIE_GLOBALE: 'Sortie globale',
};

export const TYPE_MVSTOCK_ENTREE: TypeMvstock[] = [
  'RECEPTION',
  'RETOUR_CLIENT',
  'PRODUCTION',
  'INVENTAIRE_PLUS',
];

export const TYPE_MVSTOCK_SORTIE: TypeMvstock[] = [
  'VENTE',
  'RETOUR_FOURNISSEUR',
  'CONSOMMATION',
  'INVENTAIRE_MOINS',
  'SORTIE_GLOBALE',
];

export interface StockDTO {
  id: number;
  quantite: number;
  produit: ProduitDTO | null;
  locationStock: { id: number; nom: string } | null;
}

export interface StockOperationRequest {
  produitId: number;
  quantite: number;
  typeMvstock: TypeMvstock;
}