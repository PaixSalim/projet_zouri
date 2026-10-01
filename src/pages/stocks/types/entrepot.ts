
export interface EntrepotDTO {
  id: number;
  codeEntrepot: string;
  nomEntrepot: string;
  localisation: string;
  description: string;
  responsable: string;
  telephone: string;
  actif: boolean;
  nombreLocations: number;
  locations: LocationStockDTO[];
  createdBy: string;
  createdDate: string;
}

export interface EntrepotCreateRequest {
  codeEntrepot?: string;
  nomEntrepot: string;
  localisation?: string;
  description?: string;
  responsable?: string;
  telephone?: string;
}

export interface EntrepotUpdateRequest {
  codeEntrepot?: string;
  nomEntrepot?: string;
  localisation?: string;
  description?: string;
  responsable?: string;
  telephone?: string;
  actif?: boolean;
}

//Location Stock
export enum TypeLocation {
  RAYONNAGE = 'RAYONNAGE',
  ZONE = 'ZONE',
  QUAI_RECEPTION = 'QUAI_RECEPTION',
  QUAI_EXPEDITION = 'QUAI_EXPEDITION',
  CHAMBRE_FROIDE = 'CHAMBRE_FROIDE',
  ZONE_QUARANTAINE = 'ZONE_QUARANTAINE',
  VIRTUEL = 'VIRTUEL',
}

export const TYPE_LOCATION_LABELS: Record<TypeLocation, string> = {
  [TypeLocation.RAYONNAGE]: 'Rayonnage',
  [TypeLocation.ZONE]: 'Zone',
  [TypeLocation.QUAI_RECEPTION]: 'Quai de réception',
  [TypeLocation.QUAI_EXPEDITION]: "Quai d'expédition",
  [TypeLocation.CHAMBRE_FROIDE]: 'Chambre froide',
  [TypeLocation.ZONE_QUARANTAINE]: 'Zone de quarantaine',
  [TypeLocation.VIRTUEL]: 'Virtuel',
};

export interface LocationStockDTO {
  id: number;
  code: string;
  nom: string;
  description: string;
  typeLocation: TypeLocation;
  typeLocationLabel: string;
  capaciteMax: number;
  actif: boolean;
  entrepotId: number;
  entrepotNom: string;
  parentId: number | null;
  parentNom: string | null;
}

export interface LocationStockCreateRequest {
  nom: string;
  code?: string;
  description?: string;
  entrepotId?: number;
  typeLocation?: TypeLocation;
  capaciteMax?: number;
  parentId?: number;
}

export interface LocationStockUpdateRequest {
  nom?: string;
  code?: string;
  description?: string;
  typeLocation?: TypeLocation;
  capaciteMax?: number;
  parentId?: number;
  actif?: boolean;
}