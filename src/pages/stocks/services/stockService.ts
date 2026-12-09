import apiService, { listToPage } from '../../../services/apiService';

import type {
  EntrepotDTO,
  EntrepotCreateRequest,
  EntrepotUpdateRequest,
  LocationStockDTO,
  LocationStockCreateRequest,
  LocationStockUpdateRequest,
} from '../types/entrepot';


import type { Page } from '../../tenants/types/api';

import type { StockDTO, TypeMvstock } from '../types/stock';

const ENTREPOT_ENDPOINT = '/entrepots';
const LOCATION_ENDPOINT = '/locations';
const STOCK_ENDPOINT = '/stocks';

const stockService = {
  // ============================================================
  // ENTREPÔTS
  // ============================================================

  // Le backend renvoie une liste : on enveloppe en pseudo-Page.
  async getEntrepots(
    page: number = 0,
    size: number = 20
  ): Promise<Page<EntrepotDTO>> {
    const list = await apiService.getList<EntrepotDTO>(
      ENTREPOT_ENDPOINT
    );
    return listToPage<EntrepotDTO>(list, page, size);
  },

  async getEntrepotById(
    id: number
  ): Promise<EntrepotDTO> {
    return apiService.get<EntrepotDTO>(
      `${ENTREPOT_ENDPOINT}/${id}`
    );
  },

  // Pas de route « /casa/{id} » : le backend filtre par structure
  async getEntrepotsByCasa(
    _casaId: number
  ): Promise<EntrepotDTO[]> {
    return apiService.getList<EntrepotDTO>(
      ENTREPOT_ENDPOINT
    );
  },

  async createEntrepot(
    data: EntrepotCreateRequest
  ): Promise<EntrepotDTO> {
    return apiService.post<EntrepotDTO>(
      ENTREPOT_ENDPOINT,
      data
    );
  },

  async updateEntrepot(
    id: number,
    data: EntrepotUpdateRequest
  ): Promise<EntrepotDTO> {
    return apiService.patch<EntrepotDTO>(
      `${ENTREPOT_ENDPOINT}/${id}`,
      data
    );
  },

  async deleteEntrepot(
    id: number
  ): Promise<void> {
    await apiService.delete<void>(
      `${ENTREPOT_ENDPOINT}/${id}`
    );
  },

  // ============================================================
  // LOCATIONS D'UN ENTREPÔT (non exposées par le backend actuel)
  // ============================================================

  async getLocationsByEntrepot(
    entrepotId: number
  ): Promise<LocationStockDTO[]> {
    return apiService.getList<LocationStockDTO>(
      `${ENTREPOT_ENDPOINT}/${entrepotId}/locations`
    );
  },

  // ============================================================
  // LOCATIONS STOCK (non exposées par le backend actuel)
  // ============================================================

  async getLocationById(
    id: number
  ): Promise<LocationStockDTO> {
    return apiService.get<LocationStockDTO>(
      `${LOCATION_ENDPOINT}/${id}`
    );
  },

  async getLocationsByEntrepotDirect(
    entrepotId: number
  ): Promise<LocationStockDTO[]> {
    return apiService.getList<LocationStockDTO>(
      `${LOCATION_ENDPOINT}/entrepot/${entrepotId}`
    );
  },

  async createLocation(
    data: LocationStockCreateRequest
  ): Promise<LocationStockDTO> {
    return apiService.post<LocationStockDTO>(
      LOCATION_ENDPOINT,
      data
    );
  },

  async updateLocation(
    id: number,
    data: LocationStockUpdateRequest
  ): Promise<LocationStockDTO> {
    return apiService.patch<LocationStockDTO>(
      `${LOCATION_ENDPOINT}/${id}`,
      data
    );
  },

  async deleteLocation(
    id: number
  ): Promise<void> {
    await apiService.delete<void>(
      `${LOCATION_ENDPOINT}/${id}`
    );
  },

  // ============================================================
  // NIVEAUX DE STOCK
  // ============================================================

  async getStocks(
    page: number = 0,
    size: number = 20
  ): Promise<Page<StockDTO>> {
    const list = await apiService.getList<StockDTO>(
      STOCK_ENDPOINT
    );
    return listToPage<StockDTO>(list, page, size);
  },

  async getStockById(
    id: number
  ): Promise<StockDTO> {
    return apiService.get<StockDTO>(
      `${STOCK_ENDPOINT}/${id}`
    );
  },

  async entreeStock(
    produitId: number,
    quantite: number,
    typeMvstock: TypeMvstock,
    locationId?: number
  ): Promise<StockDTO> {
    const params = new URLSearchParams({
      produitId: String(produitId),
      quantite: String(quantite),
      typeMvstock,
    });
    if (locationId != null) {
      params.set('locationId', String(locationId));
    }
    return apiService.post<StockDTO>(
      `${STOCK_ENDPOINT}/entree?${params.toString()}`,
      null
    );
  },

  async sortieStock(
    produitId: number,
    quantite: number,
    typeMvstock: TypeMvstock,
    locationId?: number
  ): Promise<StockDTO> {
    const params = new URLSearchParams({
      produitId: String(produitId),
      quantite: String(quantite),
      typeMvstock,
    });
    if (locationId != null) {
      params.set('locationId', String(locationId));
    }
    return apiService.post<StockDTO>(
      `${STOCK_ENDPOINT}/sortie?${params.toString()}`,
      null
    );
  },
};

export default stockService;