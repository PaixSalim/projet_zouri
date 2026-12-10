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
  produitId: number;
  produitCode: string | null;
  produitLibelle: string | null;
  produitUniteMesure: string | null;
  locationId: number | null;
  locationNom: string | null;
  locationCode: string | null;
  locationTypeLocation: string | null;
  entrepotId: number | null;
  entrepotNom: string | null;
  entrepotCode: string | null;
  lotId: number | null;
  lotNumero: string | null;
  lotDateExpiration: string | null;
  lotExpire: boolean;
  quantite: number;
  quantiteReservee: number;
  quantiteDisponible: number;
  valeurUnitaire: number | null;
  valeurTotale: number | null;
  devise: string | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: string | null;
}

export interface StockOperationRequest {
  produitId: number;
  quantite: number;
  typeMvstock: TypeMvstock;
}