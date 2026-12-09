import { useCallback, useEffect, useState } from 'react';
import roleService from '../services/userService';
import { useAuth } from '../../../contexts/AuthContext.tsx';
import type { RoleDTO, PermissionDTO, RoleFormData
} from '../types/user';

export const useRoles = () => {
    const { isSuperAdmin } = useAuth();
    const [roles, setRoles] = useState<RoleDTO[]>([]);
    const [permissions, setPermissions] = useState<PermissionDTO[]>([]);
    const [loading, setLoading] = useState(false);
    const [loadingPermissions, setLoadingPermissions] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [editingRole, setEditingRole] = useState<RoleDTO | null>(null);

    /**
     * Charger les rôles de la Casa courante
     */
    const loadRoles = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const data = isSuperAdmin()
                ? await roleService.findAllRole()
                : await roleService.findCasaRoles();
            setRoles(data);
        } catch (err) {
            console.error('Erreur lors du chargement des rôles :', err);
            setError('Impossible de charger les rôles.');
        } finally {
            setLoading(false);
        }
    }, [isSuperAdmin]);

    /**
     * Charger toutes les permissions disponibles
     */
    const loadPermissions = useCallback(async () => {
        setLoadingPermissions(true);

        try {
            const data = await roleService.findEligiblePermissions();
            setPermissions(data);
        } catch (err) {
            console.error(
                'Erreur lors du chargement des permissions :',
                err
            );
            setError('Impossible de charger les permissions.');
        } finally {
            setLoadingPermissions(false);
        }
    }, []);

    /**
     * Chargement initial
     */
    useEffect(() => {
        void loadRoles();
        void loadPermissions();
    }, [loadRoles, loadPermissions]);

    /**
     * Convertit les IDs sélectionnés dans le formulaire
     * en objets PermissionDTO attendus par le backend.
     */
    const buildPermissions = useCallback(
        (permissionIds: number[]): PermissionDTO[] => {
            if (!permissionIds.length) {
                return [];
            }

            return permissions.filter(
                (permission) =>
                    permission.id != null &&
                    permissionIds.includes(permission.id)
            );
        },
        [permissions]
    );

    /**
     * Créer un rôle
     */
    const createRole = useCallback(
        async (formData: RoleFormData): Promise<RoleDTO> => {
            setError(null);

            try {
                const roleDTO: RoleDTO = {
                    id: null,
                    libelleRole: formData.libelleRole.trim(),
                    permissions: buildPermissions(
                        formData.permissionIds
                    ),
                    casaId: null,
                };

                const createdRole =
                    await roleService.createRole(roleDTO);

                setRoles((currentRoles) => [
                    ...currentRoles,
                    createdRole,
                ]);

                return createdRole;
            } catch (err) {
                console.error(
                    'Erreur lors de la création du rôle :',
                    err
                );

                setError('Impossible de créer le rôle.');
                throw err;
            }
        },
        [buildPermissions]
    );

    /**
     * Modifier un rôle
     */
    const updateRole = useCallback(
        async (
            roleId: number,
            formData: RoleFormData
        ): Promise<RoleDTO> => {
            setError(null);

            try {
                /**
                 * On récupère le rôle afin de conserver
                 * les informations qui ne sont pas modifiées
                 * par le formulaire, notamment casaId.
                 */
                const currentRole =
                    await roleService.findRoleById(roleId);

                const roleDTO: RoleDTO = {
                    id: roleId,
                    libelleRole: formData.libelleRole.trim(),
                    permissions: buildPermissions(
                        formData.permissionIds
                    ),
                    casaId: currentRole.casaId ?? null,
                };

                const updatedRole =
                    await roleService.updateRole(
                        roleId,
                        roleDTO
                    );

                setRoles((currentRoles) =>
                    currentRoles.map((role) =>
                        role.id === roleId
                            ? updatedRole
                            : role
                    )
                );

                return updatedRole;
            } catch (err) {
                console.error(
                    'Erreur lors de la modification du rôle :',
                    err
                );

                setError('Impossible de modifier le rôle.');
                throw err;
            }
        },
        [buildPermissions]
    );

    /**
     * Supprimer un rôle
     */
    const deleteRole = useCallback(
        async (roleId: number): Promise<void> => {
            setError(null);

            try {
                await roleService.deleteRole(roleId);

                setRoles((currentRoles) =>
                    currentRoles.filter(
                        (role) => role.id !== roleId
                    )
                );
            } catch (err) {
                console.error(
                    'Erreur lors de la suppression du rôle :',
                    err
                );

                setError('Impossible de supprimer le rôle.');
                throw err;
            }
        },
        []
    );

    /**
     * Récupérer un rôle par son ID
     */
    const getRole = useCallback(
        async (roleId: number): Promise<RoleDTO> => {
            return roleService.findRoleById(roleId);
        },
        []
    );

    /**
     * Démarrer la modification d'un rôle.
     */
    const startEditing = useCallback(
        (role: RoleDTO) => {

            setEditingRole(role);

            setError(null);
        },
        []
    );

     /**
     * Arrêter la modification.
     *
     * Permet également de revenir en mode création.
     */
    const stopEditing = useCallback(() => {

        setEditingRole(null);

        setError(null);

    }, []);


    const getInitialFormData = useCallback(
        (
            role: RoleDTO | null
        ): RoleFormData => {

            if (!role) {
                return {
                    libelleRole: '',
                    permissionIds: [],
                };
            }

            return {
                libelleRole:
                    role.libelleRole,

                permissionIds:
                    (role.permissions ?? [])
                        .map(
                            (permission) =>
                                permission.id
                        )
                        .filter(
                            (
                                id
                            ): id is number =>
                                id != null
                        ),
            };
        },
        []
    );


    /**
     * Transformer un RoleDTO en données utilisables
     * par le formulaire.
     */
    const getRoleFormData = useCallback(
        (role: RoleDTO): RoleFormData => {
            return {
                libelleRole: role.libelleRole,
                permissionIds: (role.permissions ?? [])
                    .map((permission) => permission.id)
                    .filter(
                        (id): id is number => id != null
                    ),
            };
        },
        []
    );

    /**
     * Effacer l'erreur courante
     */
    const clearError = useCallback(() => {
        setError(null);
    }, []);

    return {
        // Données
        roles,
        permissions,

        // États
        loading,
        loadingPermissions,
        error,
        editingRole,

        // Chargement
        loadRoles,
        loadPermissions,

        // CRUD
        createRole,
        updateRole,
        deleteRole,
        getRole,

        getInitialFormData,
        startEditing,
        stopEditing,
        

        // Formulaire
        getRoleFormData,

        // Utilitaire
        clearError,
    };
};

export default useRoles;