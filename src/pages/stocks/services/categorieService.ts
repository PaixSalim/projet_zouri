// services/categorieService.ts
import apiService from '../../../services/apiService';
import {
  CategorieDTO,
  CategorieCreateRequest,
  CategorieUpdateRequest,
} from '../types/categorie';

const CATEGORIE_ENDPOINT = '/categories';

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

  // Pas de route « /code/{code} » : filtrage local.
  findByCode: async (code: string): Promise<CategorieDTO> => {
    const list = await apiService.getList<CategorieDTO>(CATEGORIE_ENDPOINT);
    const found = list.find((c) => c.codeCategorie === code);
    if (!found) {
      throw new Error('Catégorie introuvable');
    }
    return found;
  },

  // Lister toutes les catégories
  findAll: (): Promise<CategorieDTO[]> => {
    return apiService.getList<CategorieDTO>(CATEGORIE_ENDPOINT);
  },

  // Pas de route « /casa/{id} » : le backend filtre par structure
  findByCasa: (_casaId: number): Promise<CategorieDTO[]> => {
    return apiService.getList<CategorieDTO>(CATEGORIE_ENDPOINT);
  },

  // Lister toutes les catégories pour superadmin
  findAllCategorie: (): Promise<CategorieDTO[]> => {
    return apiService.getList<CategorieDTO>(CATEGORIE_ENDPOINT);
  },

  // Pas de route « sous-catégories » : on renvoie la liste complète
  findSousCategories: (): Promise<CategorieDTO[]> => {
    return apiService.getList<CategorieDTO>(CATEGORIE_ENDPOINT);
  },

  // Supprimer une catégorie
  delete: (id: number): Promise<void> => {
    return apiService.delete<void>(`${CATEGORIE_ENDPOINT}/${id}`);
  },
};