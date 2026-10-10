export interface SeuilAlerteDTO {
  id: number;
  seuilMinimum: number;
  seuilCritique: number;
  notificationEmail: boolean;
  produitDTO: { id: number; codeProduit?: string; libelle?: string } | null;
  entrepotDTO: { id: number; nomEntrepot?: string } | null;
}

export interface SeuilAlerteCreateRequest {
  seuilMinimum: number;
  seuilCritique: number;
  notificationEmail?: boolean;
  produitDTO: { id: number };
}

export interface SeuilAlerteUpdateRequest {
  seuilMinimum?: number;
  seuilCritique?: number;
  notificationEmail?: boolean;
}