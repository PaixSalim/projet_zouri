import apiService from '../../../services/apiService';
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

    findByCode: (code: string): Promise<ProduitDTO> => {
      return apiService.get<ProduitDTO>(`${PRODUIT_ENDPOINT}/code/${code}`);
    },

    findAllProduits: (): Promise<ProduitDTO[]> => {
      return apiService.get<ProduitDTO[]>(`${PRODUIT_ENDPOINT}/all-produits`);
    },

    findAll: (page: number = 0, size: number = 20, sort: string = 'libelle,asc'):
    Promise<{ content: ProduitDTO[], totalElements: number }> => {
      return apiService.get(`${PRODUIT_ENDPOINT}?page=${page}&size=${size}&sort=${sort}
      `);
    },

    search: (q?: string, categorieId?: number, typeProduit?: string, page: number = 0,
    size: number = 20): Promise<{ content: ProduitDTO[], totalElements: number }> => {
      let url = `${PRODUIT_ENDPOINT}/search?page=${page}&size=${size}`;
      if (q) url += `&q=${encodeURIComponent(q)}`;
      if (categorieId) url += `&categorieId=${categorieId}`;
      if (typeProduit) url += `&typeProduit=${typeProduit}`;
      return apiService.get(url);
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