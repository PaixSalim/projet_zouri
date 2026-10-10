import {
    useCallback,
    useEffect,
    useState,
} from 'react';

import { z } from 'zod';

import userService from '../services/userService';

import { useCasa } from '../../../contexts/CasaContext';

import {
    utilisateurCreateSchema,
    utilisateurUpdateSchema,
} from '../schemas/userSchema';

import type {
    RoleDTO,
    UtilisateurDTO,
    UtilisateurCreateRequest,
    UtilisateurUpdateRequest,
    UserFormData,
    UserPage,
} from '../types/user';

interface UseUsersOptions {
    pageSize?: number;
}

export const useUsers = (
    options: UseUsersOptions = {}
) => {

    const pageSize = options.pageSize ?? 20;

    const { casaId } = useCasa();

    /* ========================================================
     * STATE
     * ======================================================== */

    const [users, setUsers] = useState<UtilisateurDTO[]>([]);

    const [roles, setRoles] = useState<RoleDTO[]>([]);

    const [loading, setLoading] = useState(false);

    const [rolesLoading, setRolesLoading] =
        useState(false);

    const [error, setError] = useState<string | null>(
        null
    );

    const [currentUser, setCurrentUser] =
        useState<UtilisateurDTO | null>(null);

    const [editingUser, setEditingUser] =
        useState<UtilisateurDTO | null>(null);

    const [page, setPage] = useState(0);

    const [totalPages, setTotalPages] =
        useState(0);

    const [totalElements, setTotalElements] =
        useState(0);

    const [search, setSearch] = useState('');

    /* ========================================================
     * LOAD USERS
     * ======================================================== */

    const loadUsers = useCallback(
        async (
            targetPage = page,
            searchValue = search
        ) => {

            try {
                setLoading(true);
                setError(null);

                const result: UserPage =
                    await userService.findAll(
                        targetPage,
                        pageSize,
                        searchValue.trim() || undefined,
                        casaId
                    );

                setUsers(result.content ?? []);

                setPage(result.number ?? targetPage);

                setTotalPages(
                    result.totalPages ?? 0
                );

                setTotalElements(
                    result.totalElements ?? 0
                );

            } catch (err) {
                console.error(
                    'Erreur chargement utilisateurs:',
                    err
                );

                setError(
                    'Impossible de charger les utilisateurs.'
                );
            } finally {
                setLoading(false);
            }
        },
        [
            page,
            pageSize,
            search,
            casaId,
        ]
    );

    /* ========================================================
     * LOAD ROLES
     * ======================================================== */

    const loadRoles = useCallback(
        async () => {

            try {
                setRolesLoading(true);

                const result =
                    await userService.findCasaRoles();

                setRoles(result ?? []);
            } catch (err) {
                console.error(
                    'Erreur chargement rôles:',
                    err
                );

                /*
                 * Fallback sur /roles si /roles/casa
                 * n'est pas disponible.
                 */
                try {
                    const result =
                        await userService.findAllRole();

                    setRoles(result ?? []);
                } catch (fallbackError) {
                    console.error(
                        'Erreur chargement rôles fallback:',
                        fallbackError
                    );

                    setRoles([]);
                }
            } finally {
                setRolesLoading(false);
            }
        },
        []
    );

    /* ========================================================
     * CURRENT USER
     * ======================================================== */

    const loadCurrentUser = useCallback(
        async () => {

            try {
                const user =
                    await userService.getMe();

                setCurrentUser(user);

                return user;
            } catch (err) {
                console.error(
                    'Erreur chargement profil:',
                    err
                );

                throw err;
            }
        },
        []
    );

    /* ========================================================
     * CREATE
     * ======================================================== */

    const createUser = useCallback(
        async (
            formData: UserFormData
        ): Promise<UtilisateurDTO> => {

            const validated =
                utilisateurCreateSchema.parse(
                    formData
                );

            const request: UtilisateurCreateRequest = {
                nom: validated.nom || undefined,

                username:
                    validated.username,

                email:
                    validated.email,

                password:
                    validated.password,

                telephone:
                    validated.tel || undefined,

                poste:
                    validated.poste || undefined,

                roleIds:
                    validated.roleIds,

                casaId:
                    validated.casaId ?? null,
            } as UtilisateurCreateRequest;

            const created =
                await userService.create(request);

            await loadUsers();

            return created;
        },
        [loadUsers]
    );

    /* ========================================================
     * UPDATE
     * ======================================================== */

    const updateUser = useCallback(
        async (
            id: number,
            formData: UserFormData
        ): Promise<UtilisateurDTO> => {

            const validated =
                utilisateurUpdateSchema.parse(
                    formData
                );

            const request: UtilisateurUpdateRequest = {
                nom: validated.nom || undefined,

                username:
                    validated.username,

                email:
                    validated.email,

                telephone:
                    validated.tel || undefined,

                poste:
                    validated.poste || undefined,

                roleIds:
                    validated.roleIds,

                casaId:
                    validated.casaId ?? null,
            } as UtilisateurUpdateRequest;

            const updated =
                await userService.update(
                    id,
                    request
                );

            await loadUsers();

            return updated;
        },
        [loadUsers]
    );

    /* ========================================================
     * DELETE
     * ======================================================== */

    const deleteUser = useCallback(
        async (id: number) => {

            await userService.delete(id);

            /*
             * Si la dernière ligne d'une page est supprimée,
             * on revient à la page précédente.
             */
            if (
                users.length === 1 &&
                page > 0
            ) {
                await loadUsers(page - 1);
            } else {
                await loadUsers(page);
            }
        },
        [
            users.length,
            page,
            loadUsers,
        ]
    );

    /* ========================================================
     * FORM
     * ======================================================== */

    const getInitialFormData = useCallback(
        (
            user?: UtilisateurDTO | null,
            defaultCasaId?: number | null
        ): UserFormData => {

            if (!user) {
                return {
                    nom: '',
                    username: '',
                    email: '',
                    password: '',
                    telephone: '',
                    poste: '',
                    roleIds: [],
                    casaId: defaultCasaId ?? null,
                };
            }

            return {
                nom: user.nom ?? '',
                username: user.username ?? '',
                email: user.email ?? '',
                password: '',
                telephone: user.tel ?? '',
                poste: user.poste ?? '',

                casaId:
                    user.casa?.id ?? null,

                roleIds:
                    user.roles?.map(
                        (role) => role.id
                    ).filter(
                        (roleId): roleId is number =>
                            roleId != null
                    ) ?? [],
            };
        },
        []
    );

    /* ========================================================
     * EDIT
     * ======================================================== */

    const startEditing = useCallback(
        (user: UtilisateurDTO) => {
            setEditingUser(user);
        },
        []
    );

    const stopEditing = useCallback(() => {
        setEditingUser(null);
    }, []);

    /* ========================================================
     * PAGINATION
     * ======================================================== */

    const goToPage = useCallback(
        async (targetPage: number) => {

            if (
                targetPage < 0 ||
                targetPage >= totalPages
            ) {
                return;
            }

            await loadUsers(
                targetPage,
                search
            );
        },
        [
            loadUsers,
            search,
            totalPages,
        ]
    );

    /* ========================================================
     * SEARCH
     * ======================================================== */

    const searchUsers = useCallback(
        async (value: string) => {

            setSearch(value);

            await loadUsers(
                0,
                value
            );
        },
        [loadUsers]
    );

    /* ========================================================
     * INITIAL LOAD
     * ======================================================== */

    useEffect(() => {
        loadUsers(0, '');
        loadRoles();
    }, [loadUsers, loadRoles]);

    /* ========================================================
     * RETURN
     * ======================================================== */

    return {
        users,
        roles,

        loading,
        rolesLoading,

        error,

        currentUser,

        editingUser,

        page,
        totalPages,
        totalElements,
        pageSize,

        search,

        loadUsers,
        loadRoles,
        loadCurrentUser,

        createUser,
        updateUser,
        deleteUser,

        getInitialFormData,

        startEditing,
        stopEditing,

        goToPage,
        searchUsers,

        setEditingUser,
    };
};

export default useUsers;