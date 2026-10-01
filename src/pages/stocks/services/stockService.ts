import apiService from '../../../services/apiService';

import type {
  EntrepotDTO,
  EntrepotCreateRequest,
  EntrepotUpdateRequest,
  LocationStockDTO,
  LocationStockCreateRequest,
  LocationStockUpdateRequest,
} from '../types/entrepot';


import type { Page } from '../../tenants/types/api';

const ENTREPOT_ENDPOINT = '/entrepots';
const LOCATION_ENDPOINT = '/locations';

const stockService = {
  // ============================================================
  // ENTREPÔTS
  // ============================================================

  async getEntrepots(
    page: number = 0,
    size: number = 20,
    sort: string = 'nomEntrepot,asc'
  ): Promise<Page<EntrepotDTO>> {
    return apiService.get<Page<EntrepotDTO>>(
      ENTREPOT_ENDPOINT,
      {
        page,
        size,
        sort,
      }
    );
  },

  async getEntrepotById(
    id: number
  ): Promise<EntrepotDTO> {
    return apiService.get<EntrepotDTO>(
      `${ENTREPOT_ENDPOINT}/${id}`
    );
  },

  async getEntrepotsByCasa(
    casaId: number
  ): Promise<EntrepotDTO[]> {
    return apiService.get<EntrepotDTO[]>(
      `${ENTREPOT_ENDPOINT}/casa/${casaId}`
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
  // LOCATIONS D'UN ENTREPÔT
  // ============================================================

  async getLocationsByEntrepot(
    entrepotId: number
  ): Promise<LocationStockDTO[]> {
    return apiService.get<LocationStockDTO[]>(
      `${ENTREPOT_ENDPOINT}/${entrepotId}/locations`
    );
  },

  // ============================================================
  // LOCATIONS STOCK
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
    return apiService.get<LocationStockDTO[]>(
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
};

export default stockService;