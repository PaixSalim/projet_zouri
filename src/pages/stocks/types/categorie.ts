// types/categorie.ts
export interface CategorieDTO {
  id?: number;
  codeCategorie: string;
  designation: string;
  description?: string;
  parentId?: number | null;
  parentDesignation?: string;
  sousCategories?: CategorieDTO[];
  nombreProduits?: number;
  createdBy?: string;
  createdDate?: string;
}

export interface CategorieCreateRequest {
  codeCategorie?: string;
  designation: string;
  description?: string;
  parentId?: number | null;
}

export interface CategorieUpdateRequest {
  designation?: string;
  description?: string;
  parentId?: number | null;
}

// Pour l'arborescence (frontend)
export interface CategorieTreeNode extends CategorieDTO {
  children?: CategorieTreeNode[];
  level?: number;
}

// Pour le formulaire
export interface CategorieFormData extends CategorieCreateRequest {
  id?: number;
}