// services/categorieService.ts
import apiService from '../../../services/apiService';
import {
  CategorieDTO,
  CategorieCreateRequest,
  CategorieUpdateRequest,
} from '../types/categorie';

const CATEGORIE_ENDPOINT = '/categories';
const CATEGORIE_ALL_ENDPOINT = '/categories/all-categorie';

export const categorieService = {
  // Créer une catégorie
  create: (request: CategorieCreateRequest): Promise<CategorieDTO> => {
    return apiService.post<CategorieDTO>(CATEGORIE_ENDPOINT, request);
  },

  // Mettre à jour une catégorie
  update: (id: number, request: CategorieUpdateRequest): Promise<CategorieDTO> => {
    return apiService.patch<CategorieDTO>(`${CATEGORIE_ENDPOINT}/${id}`, request);
  },

  // Obtenir une catégorie par ID
  findById: (id: number): Promise<CategorieDTO> => {
    return apiService.get<CategorieDTO>(`${CATEGORIE_ENDPOINT}/${id}`);
  },

  // Obtenir une catégorie par code
  findByCode: (code: string): Promise<CategorieDTO> => {
    return apiService.get<CategorieDTO>(`${CATEGORIE_ENDPOINT}/code/${code}`);
  },

  // Lister toutes les catégories (racines)
  findAll: (): Promise<CategorieDTO[]> => {
    return apiService.get<CategorieDTO[]>(CATEGORIE_ENDPOINT);
  },

  // Lister les catégories d'une casa donnée
  findByCasa: (casaId: number): Promise<CategorieDTO[]> => {
    return apiService.get<CategorieDTO[]>(`${CATEGORIE_ENDPOINT}/casa/${casaId}`);
  },

  // Lister toutes les catégories pour superadmin
  findAllCategorie: (): Promise<CategorieDTO[]> => {
    return apiService.get<CategorieDTO[]>(CATEGORIE_ALL_ENDPOINT);
  },

  // Lister les sous-catégories d'une catégorie
  findSousCategories: (id: number): Promise<CategorieDTO[]> => {
    return apiService.get<CategorieDTO[]>(`${CATEGORIE_ENDPOINT}/${id}/sous-categories`);
  },

  // Supprimer une catégorie
  delete: (id: number): Promise<void> => {
    return apiService.delete<void>(`${CATEGORIE_ENDPOINT}/${id}`);
  },
};