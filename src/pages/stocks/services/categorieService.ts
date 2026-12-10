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

  // GET /categories est déjà limité à la casa courante (casa de l'utilisateur,
  // ou casa sélectionnée par le superadmin via X-Casa-ID). La route
  // /categories/casa/{id} est réservée au superadmin : ne pas l'utiliser ici.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  findByCasa: (_casaId: number): Promise<CategorieDTO[]> => {
    return apiService.getList<CategorieDTO>(CATEGORIE_ENDPOINT);
  },

  findAllCategorie: (): Promise<CategorieDTO[]> => {
    return apiService.getList<CategorieDTO>(
      `${CATEGORIE_ENDPOINT}/all-categorie`
    );
  },

  findSousCategories: (id: number): Promise<CategorieDTO[]> => {
    return apiService.getList<CategorieDTO>(
      `${CATEGORIE_ENDPOINT}/${id}/sous-categories`
    );
  },

  // Supprimer une catégorie
  delete: (id: number): Promise<void> => {
    return apiService.delete<void>(`${CATEGORIE_ENDPOINT}/${id}`);
  },
};