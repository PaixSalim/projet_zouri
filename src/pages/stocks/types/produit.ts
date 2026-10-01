 export enum TypeProduit {
    STOCKABLE = 'STOCKABLE',
    SERVICE = 'SERVICE',
    CONSOMMABLE = 'CONSOMMABLE'
  }

  export interface ProduitDTO {
    id: number;
    codeProduit: string;
    codeBarres: string;
    libelle: string;
    description: string;
    descriptionVente: string;
    descriptionAchat: string;
    prixHt: number;
    prixTtc: number;
    tauxTva: number;
    prixAchat: number;
    prixMoyenPondere: number;
    devise: string;
    typeProduit: TypeProduit;
    typeProduitLabel: string;
    uniteMesureId: number;
    uniteMesureCode: string;
    uniteMesureLibelle: string;
    uniteMesureSymbole: string;
    uniteMesureAchatId: number;
    uniteMesureAchatCode: string;
    categorieId: number;
    categorieCode: string;
    categorieDesignation: string;
    taxeId: number;
    taxeLibelle: string;
    taxeTaux: number;
    stockTotal: number;
    stockDisponible: number;
    stockReserve: number;
    valeurStock: number;
    enRupture: boolean;
    enDessousSeuil: boolean;
    poids: number;
    volume: number;
    gestionParLot: boolean;
    gestionParSerialNumber: boolean;
    actif: boolean;
    peutEtreVendu: boolean;
    peutEtreAchete: boolean;
    photoUrl: string;
    photoContentType: string;
  }

  export interface ProduitCreateRequest {
    codeProduit?: string;
    codeBarres?: string;
    libelle: string;
    description?: string;
    descriptionVente?: string;
    descriptionAchat?: string;
    prixHt: number;
    tauxTva?: number;
    prixAchat: number;
    typeProduit?: TypeProduit;
    uniteMesureId?: number;
    uniteMesureAchatId?: number;
    categorieId?: number;
    taxeId?: number;
    gestionParLot?: boolean;
    gestionParSerialNumber?: boolean;
    peutEtreVendu?: boolean;
    peutEtreAchete?: boolean;
    poids?: number;
    volume?: number;
  }

  export interface ProduitUpdateRequest {
    codeBarres?: string;
    libelle?: string;
    description?: string;
    descriptionVente?: string;
    descriptionAchat?: string;
    prixHt?: number;
    tauxTva?: number;
    prixAchat?: number;
    typeProduit?: TypeProduit;
    uniteMesureId?: number;
    uniteMesureAchatId?: number;
    categorieId?: number;
    taxeId?: number;
    gestionParLot?: boolean;
    gestionParSerialNumber?: boolean;
    actif?: boolean;
    peutEtreVendu?: boolean;
    peutEtreAchete?: boolean;
    poids?: number;
    volume?: number;
  }

  export interface ProduitFormData extends Partial<ProduitCreateRequest> {
    id?: number;
  }