export interface CategorieDTO {
  id: number;
  codeCategorie: string;
  designation: string;
  produitDTOS?: unknown[];
  sousCategories?: CategorieDTO[];
  nombreProduits?: number;
  casaDTO?: { id: number; codeCasa?: string } | null;
}

export interface CategorieCreateRequest {
  codeCategorie: string;
  designation: string;
}

export interface CategorieUpdateRequest {
  codeCategorie?: string;
  designation?: string;
}

export interface CategorieTreeNode extends CategorieDTO {
  children?: CategorieTreeNode[];
  level?: number;
}

export interface CategorieFormData extends CategorieCreateRequest {
  id?: number;
}