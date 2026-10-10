import type { TypeMvstock } from './stock';

export interface MouvementStockDTO {
  id: number;
  dateMvt: string;
  qteMvt: number;
  typeMvt: TypeMvstock;
  sens: number;
  commentaire?: string | null;
  produitDTO: { id: number; codeProduit?: string; libelle?: string } | null;
  locationSource: { id: number; nom?: string } | null;
  locationDestination: { id: number; nom?: string } | null;
}