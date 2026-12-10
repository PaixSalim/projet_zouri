// Champs renvoyés par le backend (SeuilAlerteDTO.java, champs à plat)
export interface SeuilAlerteDTO {
  id: number;
  seuilMinimum: number;
  seuilCritique: number;
  notificationEmail?: boolean;
  produitId?: number;
  produitCode?: string;
  produitLibelle?: string;
  entrepotId?: number | null;
  entrepotNom?: string | null;
  quantiteActuelle?: number | null;
  enDessousSeuil?: boolean;
  enDessousCritique?: boolean;
}

// Forme attendue par le backend (SeuilAlerteRequest.java), création et modification
export interface SeuilAlerteCreateRequest {
  produitId: number;
  entrepotId?: number;
  seuilMinimum: number;
  seuilCritique: number;
  notificationEmail?: boolean;
}

export type SeuilAlerteUpdateRequest = SeuilAlerteCreateRequest;
