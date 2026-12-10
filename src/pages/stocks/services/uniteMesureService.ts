
import apiService from '../../../services/apiService';

export interface UniteMesureDTO {
  id: number;
  code: string;
  libelle: string;
  symbole?: string | null;
  deleted: boolean;
}

export interface UniteMesureCreateRequest {
  code: string;
  libelle: string;
  symbole?: string;
}

export interface UniteMesureUpdateRequest {
  code: string;
  libelle: string;
  symbole?: string;
}

export const uniteMesureService = {

  async findAll(): Promise<UniteMesureDTO[]> {
    return await apiService.getList<UniteMesureDTO>(
      '/unites-mesure'
    );
  },

  async findById(id: number): Promise<UniteMesureDTO> {
    return await apiService.get<UniteMesureDTO>(
      `/unites-mesure/${id}`
    );
  },

  async create(
    request: UniteMesureCreateRequest
  ): Promise<UniteMesureDTO> {
    return await apiService.post<UniteMesureDTO>(
      '/unites-mesure',
      request
    );
  },

  async update(
    id: number,
    request: UniteMesureUpdateRequest
  ): Promise<UniteMesureDTO> {
    return await apiService.put<UniteMesureDTO>( // backend : PUT
      `/unites-mesure/${id}`,
      request
    );
  },

  async delete(id: number): Promise<void> {
    await apiService.delete<void>(
      `/unites-mesure/${id}`
    );
  },
};

export default uniteMesureService;