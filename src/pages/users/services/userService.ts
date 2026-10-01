import apiService from '../../../services/apiService';

import type {
    PermissionDTO,
    RoleDTO,
    UtilisateurDTO,
    UtilisateurCreateRequest,
    UtilisateurUpdateRequest,
    UserPage,
} from '../types/user';

const USER_ENDPOINT = '/users';
const ROLE_ENDPOINT = '/roles';
const PERMISSION_ENDPOINT = '/permissions';

const userService = {

    /* ========================================================
     * UTILISATEURS
     * ======================================================== */

    async create(request: UtilisateurCreateRequest): Promise<UtilisateurDTO> {
        return apiService.post<UtilisateurDTO>(
            USER_ENDPOINT,
            request
        );
    },

    async update(id: number, request: UtilisateurUpdateRequest): Promise<UtilisateurDTO> {
        return apiService.patch<UtilisateurDTO>(
            `${USER_ENDPOINT}/${id}`,
            request
        );
    },

    async findById(id: number): Promise<UtilisateurDTO> {
        return apiService.get<UtilisateurDTO>(
            `${USER_ENDPOINT}/${id}`
        );
    },

    async getMe(): Promise<UtilisateurDTO> {
        return apiService.get<UtilisateurDTO>(
            `${USER_ENDPOINT}/me`
        );
    },

    async findAll( page = 0, size = 20, q?: string): Promise<UserPage> {
        return apiService.getPaginated<UtilisateurDTO>(
            `${USER_ENDPOINT}/all`,
            {
                page,
                size,
                ...(q ? { q } : {}),
            }
        );
    },

    async delete(id: number): Promise<void> {
        await apiService.delete<void>(
            `${USER_ENDPOINT}/${id}`
        );
    },

    /* ========================================================
     * ROLES
     * ======================================================== */

    async createRole(role: RoleDTO): Promise<RoleDTO> {
        return apiService.post<RoleDTO>(
            ROLE_ENDPOINT,
            role
        );
    },

    async updateRole(id: number, role: RoleDTO): Promise<RoleDTO> {
        return apiService.patch<RoleDTO>(
            `${ROLE_ENDPOINT}/${id}`,
            role
        );
    },

    async findRoleById(id: number): Promise<RoleDTO> {
        return apiService.get<RoleDTO>(
            `${ROLE_ENDPOINT}/${id}`
        );
    },

    async findAllRole(): Promise<RoleDTO[]> {
        return apiService.get<RoleDTO[]>(
            ROLE_ENDPOINT
        );
    },

    async findCasaRoles(): Promise<RoleDTO[]> {
        return apiService.get<RoleDTO[]>(
            `${ROLE_ENDPOINT}/casa`
        );
    },

    async deleteRole(id: number): Promise<void> {
        await apiService.delete<void>(
            `${ROLE_ENDPOINT}/${id}`
        );
    },

    async findPermissions(): Promise<PermissionDTO[]> {
        return apiService.get<PermissionDTO[]>(
            PERMISSION_ENDPOINT
        );
    },

    async addPermission(
        roleId: number,
        permissionId: number
    ): Promise<RoleDTO> {
        return apiService.post<RoleDTO>(
            `${ROLE_ENDPOINT}/${roleId}/permissions`,
            { permissionId }
        );
    },

    async removePermission(
        roleId: number,
        permissionId: number
    ): Promise<void> {
        await apiService.delete<void>(
            `${ROLE_ENDPOINT}/${roleId}/permissions/${permissionId}`
        );
    },

    /**
     * Récupère toutes les permissions indexées/groupées par module
     * Exemple de retour : { "Ventes": [PermissionDTO, ...], "Stocks": [...] }
     */
    async findPermissionsGroupedByModule(): Promise<Record<string, PermissionDTO[]>> {
        return apiService.get<Record<string, PermissionDTO[]>>(
            `${PERMISSION_ENDPOINT}/by-module`
        );
    },

    /**
     * Récupère les permissions pour un module spécifique
     */
    async findPermissionsByModule(module: string): Promise<PermissionDTO[]> {
        return apiService.get<PermissionDTO[]>(
            `${PERMISSION_ENDPOINT}/module/${module}`
        );
    },

    /**
     * Récupère uniquement les permissions autorisées par le plan d'abonnement actif du workspace courant
     */
    async findEligiblePermissions(): Promise<PermissionDTO[]> {
        return apiService.get<PermissionDTO[]>(
            `${PERMISSION_ENDPOINT}/eligibles`
        );
    }

};

export default userService;