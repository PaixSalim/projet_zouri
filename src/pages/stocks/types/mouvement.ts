import type { TypeMvstock } from './stock';

export interface MouvementStockDTO {
  id: number;
  reference?: string;
  dateMvt: string;
  qteMvt: number;
  typeMvt: TypeMvstock;
  sens: number;
  commentaire?: string | null;
  produitId: number | null;
  produitCode?: string | null;
  produitLibelle?: string | null;
  locationSourceId?: number | null;
  locationSourceNom?: string | null;
  locationDestinationId?: number | null;
  locationDestinationNom?: string | null;
}