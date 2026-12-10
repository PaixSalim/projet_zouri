import apiService, { listToPage } from '../../../services/apiService';
import { ProduitDTO, ProduitCreateRequest, ProduitUpdateRequest } from '../types/produit';

  const PRODUIT_ENDPOINT = '/produits';

  export const produitService = {
    create: (request: ProduitCreateRequest): Promise<ProduitDTO> => {
      return apiService.post<ProduitDTO>(PRODUIT_ENDPOINT, request);
    },

    update: (id: number, request: ProduitUpdateRequest): Promise<ProduitDTO> => {
      return apiService.patch<ProduitDTO>(`${PRODUIT_ENDPOINT}/${id}`, request);
    },

    findById: (id: number): Promise<ProduitDTO> => {
      return apiService.get<ProduitDTO>(`${PRODUIT_ENDPOINT}/${id}`);
    },

    // Pas de route « /code/{code} » : filtrage local.
    findByCode: async (code: string): Promise<ProduitDTO> => {
      const list = await apiService.getList<ProduitDTO>(PRODUIT_ENDPOINT);
      const found = list.find((p) => p.codeProduit === code);
      if (!found) {
        throw new Error('Produit introuvable');
      }
      return found;
    },

    findAllProduits: (): Promise<ProduitDTO[]> => {
      return apiService.getList<ProduitDTO>(PRODUIT_ENDPOINT);
    },

    // Le backend renvoie une liste : on enveloppe en pseudo-Page.
    findAll: async (page: number = 0, size: number = 20):
    Promise<{ content: ProduitDTO[], totalElements: number }> => {
      const list = await apiService.getList<ProduitDTO>(PRODUIT_ENDPOINT);
      return listToPage<ProduitDTO>(list, page, size);
    },

    // Pas de route « /search » : filtrage local.
    search: async (q?: string, categorieId?: number, _typeProduit?: string, page: number = 0,
    size: number = 20): Promise<{ content: ProduitDTO[], totalElements: number }> => {
      const list = await apiService.getList<ProduitDTO>(PRODUIT_ENDPOINT);

      let filtered = list;
      const query = q?.trim().toLowerCase();
      if (query) {
        filtered = filtered.filter((p) =>
          (p.libelle ?? '').toLowerCase().includes(query) ||
          (p.codeProduit ?? '').toLowerCase().includes(query)
        );
      }
      if (categorieId) {
        filtered = filtered.filter((p) => (p.categorieId ?? p.categorieDTO?.id) === categorieId);
      }

      return listToPage<ProduitDTO>(filtered, page, size);
    },

    delete: (id: number): Promise<void> => {
      return apiService.delete<void>(`${PRODUIT_ENDPOINT}/${id}`);
    },

    uploadPhoto: async (id: number, file: File): Promise<{ message: string; url: string }> => {
      const response = await apiService.uploadFile(
        `${PRODUIT_ENDPOINT}/${id}/photo`,
        file
      );

      return response as { message: string; url: string };
    }
  };