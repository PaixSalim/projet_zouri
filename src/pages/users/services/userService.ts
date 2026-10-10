import apiService, { listToPage } from '../../../services/apiService';
import { getTenantCasaId } from '../../../services/tenantScope';

import type {
    PermissionDTO,
    RoleDTO,
    UtilisateurDTO,
    UtilisateurCreateRequest,
    UtilisateurUpdateRequest,
    UserPage,
} from '../types/user';

const USER_ENDPOINT = '/user';
const ROLE_ENDPOINT = '/role';
const PERMISSION_ENDPOINT = '/permission';

const userService = {

    /* ========================================================
     * UTILISATEURS
     * ======================================================== */

    async create(request: UtilisateurCreateRequest): Promise<UtilisateurDTO> {
        const casaId = request.casaId ?? getTenantCasaId();
        return apiService.post<UtilisateurDTO>(
            USER_ENDPOINT,
            {
                nom: request.nom || undefined,
                username: request.username,
                email: request.email,
                tel: request.telephone || undefined,
                password: request.password,
                superAdmin: false,
                actif: true,
                casa: casaId != null
                    ? { id: casaId }
                    : undefined,
                roles: (request.roleIds ?? [])
                    .map((id) => ({ id })),
            }
        );
    },

    async update(id: number, request: UtilisateurUpdateRequest): Promise<UtilisateurDTO> {
        const casaId = request.casaId ?? getTenantCasaId();
        return apiService.patch<UtilisateurDTO>(
            `${USER_ENDPOINT}/${id}`,
            {
                nom: request.nom || undefined,
                username: request.username,
                email: request.email,
                tel: request.telephone || undefined,
                casa: casaId != null
                    ? { id: casaId }
                    : undefined,
                /*
                 * superAdmin est volontairement absent : le backend
                 * préserve la valeur existante quand le champ n'est
                 * pas fourni.
                 */
                roles: (request.roleIds ?? [])
                    .map((id) => ({ id })),
            }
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

    /*
     * Le backend renvoie une simple liste (pas de pagination).
     * On enveloppe le résultat pour conserver l'API « Page »
     * attendue par les composants.
     */
    async findAll(
        page = 0,
        size = 20,
        q?: string,
        casaId?: number | null
    ): Promise<UserPage> {
        const list = await apiService.get<UtilisateurDTO[]>(
            USER_ENDPOINT
        );

        const scoped =
            casaId != null
                ? list.filter(
                      (u) =>
                          (u.casa?.id ??
                              u.casaId ??
                              null) === casaId
                  )
                : list;

        const query = q?.trim().toLowerCase();

        const filtered = query
            ? scoped.filter((u) =>
                  [u.username, u.nom, u.email]
                      .filter(Boolean)
                      .some((value) =>
                          (value as string)
                              .toLowerCase()
                              .includes(query)
                      )
              )
            : scoped;

        return listToPage<UtilisateurDTO>(filtered, page, size);
    },

    async delete(id: number): Promise<void> {
        await apiService.delete<void>(
            `${USER_ENDPOINT}/${id}`
        );
    },

    /* ========================================================
     * MOT DE PASSE
     * ======================================================== */

    /*
     * POST /user/pwd_forget?email=... : génère un code de
     * réinitialisation (token) côté serveur.
     */
    async requestPasswordReset(email: string): Promise<void> {
        await apiService.post<void>(
            `${USER_ENDPOINT}/pwd_forget?email=${encodeURIComponent(email)}`,
            null
        );
    },

    /*
     * POST /user/reset_pwd?token=...&newPwd=... : valide le code
     * reçu (email) et met à jour le mot de passe.
     */
    async resetPassword(token: string, newPwd: string): Promise<void> {
        await apiService.post<void>(
            `${USER_ENDPOINT}/reset_pwd?token=${encodeURIComponent(token)}` +
                `&newPwd=${encodeURIComponent(newPwd)}`,
            null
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

    /*
     * Le backend rattache automatiquement les rôles à la
     * structure de l'utilisateur courant (sécurité serveur).
     */
    async findCasaRoles(): Promise<RoleDTO[]> {
        return apiService.get<RoleDTO[]>(
            ROLE_ENDPOINT
        );
    },

    async deleteRole(id: number): Promise<void> {
        await apiService.delete<void>(
            `${ROLE_ENDPOINT}/${id}`
        );
    },

    /* ========================================================
     * PERMISSIONS
     * ======================================================== */

    async findPermissions(): Promise<PermissionDTO[]> {
        return apiService.get<PermissionDTO[]>(
            PERMISSION_ENDPOINT
        );
    },

    /*
     * Pas de route « eligibles » côté backend : on renvoie
     * l'ensemble des permissions.
     */
    async findEligiblePermissions(): Promise<PermissionDTO[]> {
        return apiService.get<PermissionDTO[]>(
            PERMISSION_ENDPOINT
        );
    },

    /*
     * Pas de route « by-module » : on groupe côté client à parti
     * du préfixe du code (ex : "VENTE_CREATE" -> module "VENTE").
     */
    async findPermissionsGroupedByModule(): Promise<Record<string, PermissionDTO[]>> {
        const list = await this.findPermissions();
        return list.reduce((acc, p) => {
            const module =
                p.module ||
                p.codePermission.split('_').slice(0, -1).join('_') ||
                p.codePermission;
            if (!acc[module]) {
                acc[module] = [];
            }
            acc[module].push(p);
            return acc;
        }, {} as Record<string, PermissionDTO[]>);
    },

    async findPermissionsByModule(module: string): Promise<PermissionDTO[]> {
        const list = await this.findPermissions();
        return list.filter((p) =>
            (p.module || p.codePermission)
                .toLowerCase()
                .includes(module.toLowerCase())
        );
    },

    /*
     * Routes non disponibles côté backend (utilisées par les
     * anciennes pages). Conservées par compatibilité.
     */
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

};

export default userService;